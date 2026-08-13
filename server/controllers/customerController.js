const bcrypt = require('bcryptjs');
const Customer = require('../models/Customer');
const User = require('../models/User');
const Loan = require('../models/Loan');

const generateCustomerId = () => `CUST-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

const getCustomers = async (req, res) => {
  try {
    const customers = await Customer.find({}).populate('userId', 'username role').sort({ createdAt: -1 }).lean();
    const customerIds = customers.map((customer) => customer._id);
    const loans = await Loan.find({ customerId: { $in: customerIds }, loanType: 'VEHICLE LOAN' })
      .sort({ createdAt: -1 })
      .lean();

    const latestLoanByCustomer = loans.reduce((acc, loan) => {
      const id = String(loan.customerId);
      if (!acc[id]) {
        acc[id] = loan;
      }
      return acc;
    }, {});

    const customersWithLoan = customers.map((customer) => ({
      ...customer,
      currentLoan: latestLoanByCustomer[String(customer._id)] || null,
    }));

    return res.json(customersWithLoan);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch customers.' });
  }
};

const getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id).populate('userId', 'username role');
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found.' });
    }
    return res.json(customer);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch customer.' });
  }
};

const addCustomer = async (req, res) => {
  try {
    const { name, address, phone, email, username, password, status = 'ACTIVE' } = req.body;
    const normalizedUsername = String(username || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();

    if (!name || !address || !phone || !normalizedEmail || !normalizedUsername || !password) {
      return res.status(400).json({ message: 'Please fill in all required fields.' });
    }

    if (await User.findOne({ username: normalizedUsername.toLowerCase() })) {
      return res.status(409).json({ message: 'Username already exists.' });
    }

    if (await Customer.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ message: 'Email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const customerUser = await User.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'CUSTOMER',
    });

    const customerId = generateCustomerId();
    const customer = await Customer.create({
      customerId,
      name,
      address,
      phone,
      email,
      username,
      userId: customerUser._id,
      status,
    });

    customerUser.customerId = customer._id;
    await customerUser.save();

    return res.status(201).json({ message: 'Customer created successfully.', customer });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Customer could not be created.' });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const { name, address, phone, email, username, status } = req.body;
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    if (name) customer.name = name;
    if (address) customer.address = address;
    if (phone) customer.phone = phone;
    if (email) {
      customer.email = email;
      if (customer.userId) {
        await User.findByIdAndUpdate(customer.userId, { email }, { new: true });
      }
    }
    if (username) customer.username = username;
    if (status) customer.status = status;

    await customer.save();
    return res.json({ message: 'Customer updated successfully.', customer });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Customer update failed.' });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found.' });
    }

    customer.status = 'DEACTIVATED';
    await customer.save();
    return res.json({ message: 'Customer deactivated successfully.' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to deactivate customer.' });
  }
};

const getCustomerLoans = async (req, res) => {
  try {
    const loans = await Loan.find({ customerId: req.params.id })
      .populate('customerId')
      .sort({ createdAt: -1 });
    return res.json(loans);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch customer loans.' });
  }
};

module.exports = { getCustomers, getCustomerById, addCustomer, updateCustomer, deleteCustomer, getCustomerLoans };
