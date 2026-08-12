const Loan = require('../models/Loan');
const Transaction = require('../models/Transaction');

const getDashboardData = async () => {
  const totalCustomers = await require('../models/Customer').countDocuments({});
  const activeCustomers = await require('../models/Customer').countDocuments({ status: 'ACTIVE' });
  const deactivatedCustomers = await require('../models/Customer').countDocuments({ status: 'DEACTIVATED' });
  const loans = await Loan.find({});
  const transactions = await Transaction.find({ status: 'SUCCESS' });

  const loanOutstanding = (loan) => {
    const outstanding = loan.remainingBalance != null
      ? loan.remainingBalance
      : (loan.totalPayable || 0) - (loan.amountPaid || 0);
    return Math.max(0, outstanding);
  };

  const totals = {
    totalCustomers,
    activeCustomers,
    deactivatedCustomers,
    activeLoans: loans.filter((loan) => loan.status === 'ACTIVE' && loanOutstanding(loan) > 0).length,
    completedLoans: loans.filter((loan) => loanOutstanding(loan) === 0 || loan.status === 'COMPLETED').length,
    overdueLoans: loans.filter((loan) => loan.status === 'OVERDUE' && loanOutstanding(loan) > 0).length,
    totalLoanAmount: loans.reduce((sum, loan) => sum + (loan.principalAmount || 0), 0),
    totalCollected: transactions.filter((tx) => tx.type === 'LOAN_PAYMENT').reduce((sum, tx) => sum + (tx.amount || 0), 0),
    totalOutstanding: loans.reduce((sum, loan) => sum + loanOutstanding(loan), 0),
    monthlyIncome: transactions.filter((tx) => tx.type === 'LOAN_PAYMENT').reduce((sum, tx) => sum + (tx.amount || 0), 0),
    monthlyOutgoing: transactions.filter((tx) => tx.type === 'LOAN_DISBURSEMENT' || tx.type === 'EXPENSE').reduce((sum, tx) => sum + (tx.amount || 0), 0),
  };

  return totals;
};

module.exports = { getDashboardData };
