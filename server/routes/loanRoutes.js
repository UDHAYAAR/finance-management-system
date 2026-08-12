const express = require('express');
const router = express.Router();
const { listLoans, getLoanById, createLoan, updateLoan, getLoansByStatus } = require('../controllers/loanController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('ADMIN', 'CUSTOMER'), listLoans);
router.get('/:id', protect, authorize('ADMIN', 'CUSTOMER'), getLoanById);
router.get('/status/:status', protect, authorize('ADMIN'), getLoansByStatus);
router.post('/', protect, authorize('ADMIN'), createLoan);
router.put('/:id', protect, authorize('ADMIN'), updateLoan);

module.exports = router;
