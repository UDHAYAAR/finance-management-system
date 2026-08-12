const mongoose = require('mongoose');

const monthlyFinanceSchema = new mongoose.Schema(
  {
    month: { type: String, required: true, unique: true },
    income: { type: Number, default: 0 },
    outgoing: { type: Number, default: 0 },
    net: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('MonthlyFinance', monthlyFinanceSchema);
