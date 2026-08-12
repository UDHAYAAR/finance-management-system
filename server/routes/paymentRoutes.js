const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { createRazorpayOrder, verifyRazorpayPayment } = require('../services/paymentService');
const Loan = require('../models/Loan');
const PaymentSchedule = require('../models/PaymentSchedule');
const Transaction = require('../models/Transaction');
const Notification = require('../models/Notification');
const Customer = require('../models/Customer');
const User = require('../models/User');

router.post('/create-order', protect, authorize('CUSTOMER'), async (req, res) => {
  try {
    const { customerId, loanId, amount } = req.body;
    const order = await createRazorpayOrder({ amount, receipt: `receipt_${loanId || customerId}_${Date.now()}` });
    return res.json({ order });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to create payment order.' });
  }
});

router.post('/verify', protect, authorize('CUSTOMER'), async (req, res) => {
  try {
    const { customerId, loanId, amount, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const isValid = verifyRazorpayPayment({ razorpay_order_id, razorpay_payment_id, razorpay_signature });
    if (!isValid) {
      return res.status(400).json({ message: 'Payment verification failed.' });
    }

    const loan = await Loan.findById(loanId);
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found.' });
    }

    const paymentAmount = Number(amount || loan.monthlyPayment || 0);
    loan.amountPaid = Number(loan.amountPaid || 0) + paymentAmount;
    loan.remainingBalance = Math.max(0, Number(loan.totalPayable || 0) - loan.amountPaid);
    if (loan.remainingBalance <= 0) {
      loan.status = 'COMPLETED';
    }
    loan.nextPaymentDate = new Date(new Date(loan.nextPaymentDate).setMonth(new Date(loan.nextPaymentDate).getMonth() + 1));
    await loan.save();

    const transaction = await Transaction.create({
      transactionId: `TXN-${Date.now()}`,
      customerId,
      loanId,
      type: 'LOAN_PAYMENT',
      amount: paymentAmount,
      paymentMethod: 'RAZORPAY',
      paymentGatewayId: razorpay_payment_id || 'demo_payment',
      status: 'SUCCESS',
      description: 'Customer loan payment received.',
      transactionDate: new Date(),
    });

    const schedule = await PaymentSchedule.findOne({ loanId, status: { $ne: 'PAID' } }).sort({ installmentNumber: 1 });
    if (schedule) {
      schedule.paidAmount = Number(schedule.paidAmount || 0) + paymentAmount;
      schedule.status = schedule.paidAmount >= schedule.expectedAmount ? 'PAID' : 'PARTIAL';
      schedule.paymentDate = new Date();
      schedule.transactionId = transaction._id;
      await schedule.save();
    }

    const user = await User.findOne({ customerId });
    if (user) {
      await Notification.create({
        userId: user._id,
        customerId,
        title: 'Payment Received',
        message: `Payment of ₹${paymentAmount.toLocaleString('en-IN')} received successfully.`,
        type: 'SUCCESS',
      });
    }

    return res.json({ message: 'Payment verified and recorded successfully.', loan, transaction });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Payment verification failed.' });
  }
});

router.get('/customer/:customerId', protect, authorize('ADMIN', 'CUSTOMER'), async (req, res) => {
  try {
    const { customerId } = req.params;
    const transactions = await Transaction.find({ customerId }).sort({ transactionDate: -1 });
    return res.json(transactions);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch payment information.' });
  }
});

module.exports = router;
