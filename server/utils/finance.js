const generateId = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

const calculateLoanMetrics = ({ principalAmount, interestRate, durationMonths }) => {
  const parsedPrincipal = Number(principalAmount);
  const parsedInterest = Number(interestRate || 1.5);
  const parsedDuration = Number(durationMonths);

  if (!parsedPrincipal || parsedPrincipal <= 0) {
    throw new Error('Loan amount must be greater than zero.');
  }

  if (!parsedDuration || parsedDuration <= 0) {
    throw new Error('Loan duration must be greater than zero.');
  }

  const monthlyInterest = (parsedPrincipal * parsedInterest) / 100;
  const totalInterest = monthlyInterest * parsedDuration;
  const totalPayable = parsedPrincipal + totalInterest;
  const monthlyPayment = totalPayable / parsedDuration;

  return {
    monthlyInterest,
    totalInterest,
    totalPayable,
    monthlyPayment,
  };
};

const generateNextPaymentDate = (dateString, monthOffset = 1) => {
  const current = new Date(dateString);
  const next = new Date(current);
  next.setMonth(next.getMonth() + monthOffset);
  return next;
};

const generatePaymentSchedule = ({ loanId, customerId, startDate, principalAmount, durationMonths, monthlyPayment }) => {
  const schedule = [];
  const start = new Date(startDate);

  for (let index = 1; index <= Number(durationMonths); index += 1) {
    const dueDate = new Date(start);
    dueDate.setMonth(start.getMonth() + index);

    schedule.push({
      loanId,
      customerId,
      installmentNumber: index,
      dueDate,
      expectedAmount: Number(monthlyPayment),
      paidAmount: 0,
      status: 'PENDING',
      paymentDate: null,
      transactionId: null,
    });
  }

  return schedule;
};

module.exports = { generateId, calculateLoanMetrics, generateNextPaymentDate, generatePaymentSchedule };
