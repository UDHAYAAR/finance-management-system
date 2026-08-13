const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['ADMIN', 'CUSTOMER'], default: 'CUSTOMER' },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'registrations' }
);

module.exports = mongoose.model('Registration', registrationSchema);
