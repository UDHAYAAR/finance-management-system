const Transaction = require('../models/Transaction');

const createTransactionId = () => `TXN-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({}).populate('customerId').populate('loanId').sort({ transactionDate: -1 });
    return res.json(transactions);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch transactions.' });
  }
};

const getCustomerTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ customerId: req.params.customerId }).populate('loanId').sort({ transactionDate: -1 });
    return res.json(transactions);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch customer transactions.' });
  }
};

const createTransaction = async (req, res) => {
  try {
    const { customerId, loanId, type, amount, paymentMethod = 'CASH', paymentGatewayId = '', status = 'SUCCESS', description = '' } = req.body;

    if (!customerId || !type || !amount) {
      return res.status(400).json({ message: 'Customer, type, and amount are required.' });
    }

    const transaction = await Transaction.create({
      transactionId: createTransactionId(),
      customerId,
      loanId,
      type,
      amount,
      paymentMethod,
      paymentGatewayId,
      status,
      description,
      transactionDate: new Date(),
    });

    return res.status(201).json({ message: 'Transaction recorded successfully.', transaction });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Transaction could not be created.' });
  }
};

module.exports = { getTransactions, getCustomerTransactions, createTransaction };
