const Customer = require('../models/Customer');
const Loan = require('../models/Loan');
const Transaction = require('../models/Transaction');
const PaymentSchedule = require('../models/PaymentSchedule');

const syncLoanStatuses = async () => {
  const now = new Date();
  const loans = await Loan.find({ status: { $in: ['ACTIVE', 'OVERDUE'] } });

  const calculateOutstanding = (loan) => {
    const outstanding = loan.remainingBalance != null
      ? loan.remainingBalance
      : (loan.totalPayable || 0) - (loan.amountPaid || 0);
    return Math.max(0, outstanding);
  };

  for (const loan of loans) {
    const outstanding = calculateOutstanding(loan);
    if (outstanding <= 0 && loan.status !== 'COMPLETED') {
      loan.status = 'COMPLETED';
      await loan.save();
      continue;
    }

    if (loan.status === 'ACTIVE' && loan.nextPaymentDate < now) {
      const pendingSchedule = await PaymentSchedule.findOne({ loanId: loan._id, status: { $ne: 'PAID' } }).sort({ dueDate: 1 });
      if (pendingSchedule && pendingSchedule.status !== 'OVERDUE') {
        pendingSchedule.status = 'OVERDUE';
        await pendingSchedule.save();
      }
      loan.status = 'OVERDUE';
      await loan.save();
    }
  }
};

const buildDashboardReport = async () => {
  const [totalCustomers, activeCustomers, deactivatedCustomers] = await Promise.all([
    Customer.countDocuments({}),
    Customer.countDocuments({ status: 'ACTIVE' }),
    Customer.countDocuments({ status: 'DEACTIVATED' }),
  ]);

  const [loans, transactions] = await Promise.all([
    Loan.find({}),
    Transaction.find({ status: 'SUCCESS' }),
  ]);

  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const successfulPayments = transactions.filter((tx) => tx.type === 'LOAN_PAYMENT');
  const successfulOutgoings = transactions.filter((tx) => ['LOAN_DISBURSEMENT', 'EXPENSE'].includes(tx.type));

  const loanOutstanding = (loan) => {
    const outstanding = loan.remainingBalance != null
      ? loan.remainingBalance
      : (loan.totalPayable || 0) - (loan.amountPaid || 0);
    return Math.max(0, outstanding);
  };

  const monthlyIncome = successfulPayments
    .filter((tx) => tx.transactionDate >= currentMonthStart && tx.transactionDate < nextMonthStart)
    .reduce((sum, tx) => sum + (tx.amount || 0), 0);

  const monthlyOutgoing = successfulOutgoings
    .filter((tx) => tx.transactionDate >= currentMonthStart && tx.transactionDate < nextMonthStart)
    .reduce((sum, tx) => sum + (tx.amount || 0), 0);

  const totalCollected = successfulPayments.reduce((sum, tx) => sum + (tx.amount || 0), 0);
  const totalOutgoing = successfulOutgoings.reduce((sum, tx) => sum + (tx.amount || 0), 0);

  const totalDisbursed = loans
    .filter((loan) => loan.status !== 'CANCELLED')
    .reduce((sum, loan) => sum + (loan.principalAmount || 0), 0);

  const totalOutstanding = loans
    .filter((loan) => loan.status !== 'CANCELLED')
    .reduce((sum, loan) => sum + loanOutstanding(loan), 0);

  const activeLoans = loans.filter((loan) => loan.status === 'ACTIVE' && loanOutstanding(loan) > 0).length;
  const completedLoans = loans.filter(
    (loan) => loanOutstanding(loan) === 0 || loan.status === 'COMPLETED'
  ).length;
  const overdueLoans = loans.filter((loan) => loan.status === 'OVERDUE' && loanOutstanding(loan) > 0).length;

  return {
    totalCustomers,
    activeCustomers,
    deactivatedCustomers,
    activeLoans,
    completedLoans,
    overdueLoans,
    totalDisbursed,
    totalLoanAmount: totalDisbursed,
    totalCollected,
    totalOutstanding,
    monthlyIncome,
    monthlyOutgoing,
    net: monthlyIncome - monthlyOutgoing,
    totalIncome: totalCollected,
    totalOutgoing,
    currentMonth: new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(now),
    debugCounts: {
      totalLoans: loans.length,
      totalSuccessfulPayments: successfulPayments.length,
      totalSuccessfulOutgoings: successfulOutgoings.length,
    },
  };
};

const dashboardReport = async (req, res) => {
  try {
    await syncLoanStatuses();
    const report = await buildDashboardReport();
    return res.json(report);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to generate financial dashboard report.' });
  }
};

const monthlyReport = async (req, res) => {
  try {
    const { year, month } = req.query;
    const now = new Date();
    const reportYear = Number(year) || now.getFullYear();
    const reportMonth = Number(month) >= 0 ? Number(month) : now.getMonth();
    const monthStart = new Date(reportYear, reportMonth, 1);
    const nextMonthStart = new Date(reportYear, reportMonth + 1, 1);

    const transactions = await Transaction.find({
      transactionDate: { $gte: monthStart, $lt: nextMonthStart },
      status: 'SUCCESS',
    });

    const income = transactions.filter((tx) => tx.type === 'LOAN_PAYMENT').reduce((sum, tx) => sum + (tx.amount || 0), 0);
    const outgoing = transactions.filter((tx) => ['LOAN_DISBURSEMENT', 'EXPENSE'].includes(tx.type)).reduce((sum, tx) => sum + (tx.amount || 0), 0);

    return res.json({
      period: new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(monthStart),
      income,
      outgoing,
      net: income - outgoing,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to generate monthly financial report.' });
  }
};

const yearlyReport = async (req, res) => {
  try {
    const { year } = req.query;
    const now = new Date();
    const reportYear = Number(year) || now.getFullYear();
    const yearStart = new Date(reportYear, 0, 1);
    const nextYearStart = new Date(reportYear + 1, 0, 1);

    const transactions = await Transaction.find({
      transactionDate: { $gte: yearStart, $lt: nextYearStart },
      status: 'SUCCESS',
    });

    const income = transactions.filter((tx) => tx.type === 'LOAN_PAYMENT').reduce((sum, tx) => sum + (tx.amount || 0), 0);
    const outgoing = transactions.filter((tx) => ['LOAN_DISBURSEMENT', 'EXPENSE'].includes(tx.type)).reduce((sum, tx) => sum + (tx.amount || 0), 0);

    return res.json({
      period: `${reportYear}`,
      income,
      outgoing,
      net: income - outgoing,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to generate yearly financial report.' });
  }
};

module.exports = { dashboardReport, monthlyReport, yearlyReport };
