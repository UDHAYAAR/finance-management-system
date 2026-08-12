const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { dashboardReport, monthlyReport, yearlyReport } = require('../controllers/reportController');

router.get('/dashboard', protect, authorize('ADMIN'), dashboardReport);
router.get('/monthly', protect, authorize('ADMIN'), monthlyReport);
router.get('/yearly', protect, authorize('ADMIN'), yearlyReport);

module.exports = router;
