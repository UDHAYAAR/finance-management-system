const express = require('express');
const router = express.Router();
const { getCustomers, getCustomerById, addCustomer, updateCustomer, deleteCustomer, getCustomerLoans } = require('../controllers/customerController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('ADMIN'), getCustomers);
router.get('/:id', protect, authorize('ADMIN', 'CUSTOMER'), getCustomerById);
router.get('/:id/loans', protect, authorize('ADMIN', 'CUSTOMER'), getCustomerLoans);
router.post('/', protect, authorize('ADMIN'), addCustomer);
router.put('/:id', protect, authorize('ADMIN'), updateCustomer);
router.delete('/:id', protect, authorize('ADMIN'), deleteCustomer);

module.exports = router;
