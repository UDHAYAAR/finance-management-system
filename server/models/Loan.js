const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema(
  {
    loanId: { type: String, required: true, unique: true, trim: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
    loanType: { type: String, enum: ['VEHICLE LOAN', 'LAND LOAN'], required: true },
    principalAmount: { type: Number, required: true, min: 1 },
    interestRate: { type: Number, required: true, min: 0 },
    durationMonths: { type: Number, required: true, min: 1 },
    totalInterest: { type: Number, required: true },
    totalPayable: { type: Number, required: true },
    monthlyPayment: { type: Number, required: true },
    amountPaid: { type: Number, default: 0 },
    remainingBalance: { type: Number, required: true },
    startDate: { type: Date, required: true },
    nextPaymentDate: { type: Date, required: true },
    status: { type: String, enum: ['ACTIVE', 'COMPLETED', 'OVERDUE', 'CANCELLED'], default: 'ACTIVE' },
    vehicleDetails: { type: mongoose.Schema.Types.Mixed, default: null },
    landDetails: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Loan', loanSchema);
