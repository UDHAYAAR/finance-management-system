const mongoose = require('mongoose');

const landSchema = new mongoose.Schema(
  {
    loanId: { type: mongoose.Schema.Types.ObjectId, ref: 'Loan', required: true, unique: true },
    location: { type: String, required: true, trim: true },
    surveyNumber: { type: String, required: true, trim: true },
    area: { type: Number, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Land', landSchema);
