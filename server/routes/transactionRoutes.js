const express = require('express');
const router = express.Router();
const { getTransactions, getCustomerTransactions, createTransaction } = require('../controllers/transactionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('ADMIN'), getTransactions);
router.get('/customer/:customerId', protect, authorize('ADMIN', 'CUSTOMER'), getCustomerTransactions);
router.post('/', protect, authorize('ADMIN', 'CUSTOMER'), createTransaction);

module.exports = router;
