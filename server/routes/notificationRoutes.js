const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const Loan = require('../models/Loan');
const PaymentSchedule = require('../models/PaymentSchedule');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/authMiddleware');

const createDueReminder = async ({ loan, schedule, user }) => {
  if (!user || !loan || !schedule) {
    return;
  }

  const dueDate = new Date(schedule.dueDate);
  const dueDays = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  const amountDue = Number(schedule.expectedAmount || loan.monthlyPayment || 0);

  if (dueDays > 7 && dueDays < 0) {
    return;
  }

  const title = dueDays < 0 ? 'Loan due date reached' : 'Loan due date is near';
  const message = dueDays < 0
    ? `Your loan due date was reached on ${dueDate.toDateString()}. Please pay ₹${amountDue.toLocaleString('en-IN')} for this month.`
    : `Your loan payment is due soon. Please pay ₹${amountDue.toLocaleString('en-IN')} before ${dueDate.toDateString()}.`;

  const existingNotification = await Notification.findOne({
    userId: user._id,
    customerId: loan.customerId,
    title,
    message,
  });

  if (!existingNotification) {
    await Notification.create({
      userId: user._id,
      customerId: loan.customerId,
      title,
      message,
      type: dueDays < 0 ? 'OVERDUE' : 'PAYMENT',
      isRead: false,
    });
  }
};

const syncDueLoanStatus = async () => {
  const loans = await Loan.find({ status: { $in: ['ACTIVE', 'OVERDUE'] } });

  for (const loan of loans) {
    const nextSchedule = await PaymentSchedule.findOne({ loanId: loan._id, status: { $ne: 'PAID' } }).sort({ dueDate: 1 });
    if (!nextSchedule) continue;

    const dueDate = new Date(nextSchedule.dueDate);
    const daysLeft = Math.ceil((dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));

    if (daysLeft < 0 && nextSchedule.status !== 'OVERDUE') {
      nextSchedule.status = 'OVERDUE';
      await nextSchedule.save();
    }

    if (daysLeft <= 7 || daysLeft < 0) {
      const user = await User.findOne({ customerId: loan.customerId });
      if (user) {
        await createDueReminder({ loan, schedule: nextSchedule, user });
      }
    }

    if (daysLeft < 0 && loan.status !== 'OVERDUE') {
      loan.status = 'OVERDUE';
      await loan.save();
    }
  }
};

router.get('/', protect, authorize('ADMIN', 'CUSTOMER'), async (req, res) => {
  try {
    await syncDueLoanStatus();
    const query = req.user.role === 'ADMIN' ? {} : { customerId: req.user.customerId };
    const notifications = await Notification.find(query).sort({ createdAt: -1 });
    return res.json(notifications);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to fetch notifications.' });
  }
});

router.put('/:id/read', protect, authorize('ADMIN', 'CUSTOMER'), async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    notification.isRead = true;
    await notification.save();
    return res.json({ message: 'Notification marked as read.', notification });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Unable to update notification.' });
  }
});

module.exports = router;
