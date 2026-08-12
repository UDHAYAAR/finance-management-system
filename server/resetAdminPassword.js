const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const path = require('path');
const User = require('./models/User');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const username = process.argv[2] || 'admin';
const newPassword = process.argv[3] || 'Admin@123';

if (!newPassword) {
  console.error('Usage: node resetAdminPassword.js <username> <newPassword>');
  process.exit(1);
}

const resetPassword = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is missing in server/.env');
    }

    await mongoose.connect(mongoUri);

    const user = await User.findOne({ username });
    if (!user) {
      console.error(`User not found: ${username}`);
      process.exit(1);
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    console.log(`Password reset complete for user '${username}'.`);
    console.log('New password:', newPassword);
  } catch (error) {
    console.error('Password reset failed:', error.message);
    process.exit(1);
  } finally {
    process.exit(0);
  }
};

resetPassword();
