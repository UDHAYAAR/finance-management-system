const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    transactionId: { type: String, required: true, unique: true, trim: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    loanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Loan', default: null },
    type: { type: String, enum: ['LOAN_DISBURSEMENT', 'LOAN_PAYMENT', 'REFUND', 'EXPENSE'], required: true },
    amount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, default: 'CASH' },
    paymentGatewayId: { type: String, default: '' },
    status: { type: String, enum: ['SUCCESS', 'PENDING', 'FAILED'], default: 'SUCCESS' },
    description: { type: String, default: '' },
    transactionDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transaction', transactionSchema);
