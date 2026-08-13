require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Customer = require('../models/Customer');
const Registration = require('../models/Registration');

const signToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is missing. Add it to server/.env');
  }

  return jwt.sign(
    { id: user._id, username: user.username, role: user.role, customerId: user.customerId || null },
    secret,
    { expiresIn: '7d' }
  );
};

const register = async (req, res) => {
  try {
    const { username, password, email } = req.body;
    const normalizedUsername = String(username || '').trim();
    const normalizedEmail = email ? String(email).trim().toLowerCase() : null;
    const role = 'CUSTOMER'; // Force role to CUSTOMER for public registration

    if (!normalizedUsername || !password) {
      return res.status(400).json({ message: 'Username and password are required.' });
    }

    if (await User.findOne({ username: normalizedUsername.toLowerCase() })) {
      return res.status(409).json({ message: 'Username already exists.' });
    }

    if (normalizedEmail && (await User.findOne({ email: normalizedEmail }))) {
      return res.status(409).json({ message: 'Email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      role,
    });

    await Registration.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password,
      role,
    });

    return res.status(201).json({
      message: 'User registered successfully.',
      user: { id: newUser._id, username: newUser.username, email: newUser.email, role: newUser.role },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to register user.' });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const identity = username?.trim();

    if (!identity || !password) {
      return res.status(400).json({ message: 'Email/username and password are required.' });
    }

    const user = await User.findOne({ $or: [{ username: identity }, { email: identity }] });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email/username or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid username or password.' });
    }

    const customerProfile = user.customerId ? await Customer.findById(user.customerId) : null;
    const token = signToken(user);

    return res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email || customerProfile?.email || null,
        role: user.role,
        customerId: user.customerId || customerProfile?._id || null,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to log in.' });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const customer = user.customerId ? await Customer.findById(user.customerId) : null;
    return res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email || customer?.email || null,
        role: user.role,
        customerId: customer?._id || null,
      },
      customer,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch user profile.' });
  }
};

module.exports = { register, login, getCurrentUser };
