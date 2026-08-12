const Loan = require('../models/Loan');
const Customer = require('../models/Customer');
const Vehicle = require('../models/Vehicle');
const Land = require('../models/Land');
const PaymentSchedule = require('../models/PaymentSchedule');
const Notification = require('../models/Notification');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const { calculateLoanMetrics, generatePaymentSchedule } = require('../utils/finance');

const createLoanId = () => `LN-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

const listLoans = async (req, res) => {
  try {
    const loans = await Loan.find({}).populate('customerId').sort({ createdAt: -1 });
    return res.json(loans);
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch loans.' });
  }
};

const getLoanById = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id).populate('customerId');
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found.' });
    }
    return res.json(loan);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch loan.' });
  }
};

const createLoan = async (req, res) => {
  try {
    const {
      customerId,
      loanType,
      principalAmount,
      interestRate = 1.5,
      durationMonths,
      startDate,
      vehicleName,
      vehicleNumber,
      vehicleYear,
      location,
      surveyNumber,
      area,
    } = req.body;

    if (!customerId || !loanType || !principalAmount || !durationMonths || !startDate) {
      return res.status(400).json({ message: 'Customer, loan type, amount, duration, and start date are required.' });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    const { totalInterest, totalPayable, monthlyPayment } = calculateLoanMetrics({ principalAmount, interestRate, durationMonths });
    const requestedLoanId = req.body.loanId?.trim();
    const loanId = requestedLoanId || createLoanId();
    if (requestedLoanId) {
      const existingLoan = await Loan.findOne({ loanId: requestedLoanId });
      if (existingLoan) {
        return res.status(409).json({ message: 'Loan ID already exists. Please choose a different one.' });
      }
    }
    const loanStartDate = new Date(startDate);
    const nextPaymentDate = new Date(loanStartDate);
    nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);

    const loan = await Loan.create({
      loanId,
      customerId,
      loanType,
      principalAmount: Number(principalAmount),
      interestRate: Number(interestRate),
      durationMonths: Number(durationMonths),
      totalInterest,
      totalPayable,
      monthlyPayment,
      amountPaid: 0,
      remainingBalance: totalPayable,
      startDate: loanStartDate,
      nextPaymentDate,
      status: 'ACTIVE',
      vehicleDetails: loanType === 'VEHICLE LOAN' ? { vehicleName, vehicleNumber, vehicleYear } : null,
      landDetails: loanType === 'LAND LOAN' ? { location, surveyNumber, area } : null,
    });

    // Create a transaction record for the loan disbursement (principal amount)
    try {
      await Transaction.create({
        transactionId: `TXN-${Date.now()}`,
        customerId: customer._id,
        loanId: loan._id,
        type: 'LOAN_DISBURSEMENT',
        amount: Number(principalAmount),
        paymentMethod: 'BANK_TRANSFER',
        status: 'SUCCESS',
        description: 'Loan disbursed to customer.',
        transactionDate: new Date(),
      });
    } catch (txErr) {
      // Log and continue; loan creation succeeded even if transaction logging fails
      console.error('Failed to create disbursement transaction:', txErr.message || txErr);
    }

    if (loanType === 'VEHICLE LOAN') {
      await Vehicle.create({
        loanId: loan._id,
        vehicleName,
        vehicleNumber,
        vehicleYear,
      });
    }

    if (loanType === 'LAND LOAN') {
      await Land.create({
        loanId: loan._id,
        location,
        surveyNumber,
        area,
      });
    }

    const schedule = generatePaymentSchedule({
      loanId: loan._id,
      customerId,
      startDate: loanStartDate,
      principalAmount,
      durationMonths,
      monthlyPayment,
    });

    await PaymentSchedule.insertMany(schedule);

    const user = await User.findOne({ customerId: customer._id });
    if (user) {
      await Notification.create({
        userId: user._id,
        customerId: customer._id,
        title: 'Loan Disbursed',
        message: `Your ${loanType} of ₹${Number(totalPayable).toLocaleString('en-IN')} has been approved.`,
        type: 'INFO',
      });
    }

    return res.status(201).json({ message: 'Loan created successfully.', loan });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Loan creation failed.' });
  }
};

const updateLoan = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id);
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found.' });
    }

    Object.assign(loan, req.body);
    await loan.save();
    return res.json({ message: 'Loan updated successfully.', loan });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to update loan.' });
  }
};

const getLoansByStatus = async (req, res) => {
  try {
    const loans = await Loan.find({ status: req.params.status }).populate('customerId');
    return res.json(loans);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch loans.' });
  }
};

module.exports = { listLoans, getLoanById, createLoan, updateLoan, getLoansByStatus };
