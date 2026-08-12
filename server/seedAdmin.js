const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/finance_management');

    const exists = await User.findOne({ username: 'admin' });
    if (exists) {
      console.log('Admin account already exists.');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('Admin@123', 10);
    await User.create({
      username: 'admin',
      password: hashedPassword,
      role: 'ADMIN',
    });

    console.log('Seed admin created. Username: admin | Password: Admin@123');
    console.log('This is a development password. Change it before production use.');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  }
};

seedAdmin();
