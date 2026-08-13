const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');

router.get('/', async (req, res) => {
  try {
    const registrations = await Registration.find({}).sort({ createdAt: -1 }).lean();
    return res.json(registrations);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch registrations.' });
  }
});

module.exports = router;
