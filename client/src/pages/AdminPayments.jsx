import { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar/Navbar';
import Sidebar from '../components/Sidebar/Sidebar';
import api from '../services/api';

// Admin Payments: show real payments from transactions and allow recording payments

function AdminPayments() {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await api.get('/transactions');
        const paymentTransactions = (res.data || []).filter((tx) => tx.type === 'LOAN_PAYMENT');
        setPayments(paymentTransactions);
      } catch (error) {
        console.error('Payments fetch failed', error);
      }
    };

    fetchPayments();
  }, []);

  const totals = useMemo(() => {
    const totalAmount = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
    const uniqueCustomers = new Set(payments.map((payment) => payment.customerId?._id || payment.customerId)).size;
    return {
      totalAmount,
      totalPayments: payments.length,
      uniqueCustomers,
    };
  }, [payments]);

  // For recording payments
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [customerLoans, setCustomerLoans] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const res = await api.get('/customers');
        setCustomers(res.data || []);
      } catch (err) {
        console.error('Failed to load customers', err);
      }
    };
    loadCustomers();
  }, []);

  useEffect(() => {
    const loadLoans = async () => {
      setCustomerLoans([]);
      setSelectedLoan('');
      if (!selectedCustomer) return;
      try {
        const res = await api.get(`/customers/${selectedCustomer}/loans`);
        setCustomerLoans(res.data || []);
      } catch (err) {
        console.error('Failed to load customer loans', err);
      }
    };
    loadLoans();
  }, [selectedCustomer]);

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!selectedCustomer || !selectedLoan || !paymentAmount) return alert('Please select customer, loan and amount.');
    const amt = Number(paymentAmount);
    if (isNaN(amt) || amt <= 0) return alert('Payment amount must be greater than 0.');
    setLoading(true);
    try {
      const res = await api.post('/transactions', {
        customerId: selectedCustomer,
        loanId: selectedLoan,
        type: 'LOAN_PAYMENT',
        amount: amt,
        paymentMethod,
        status: 'SUCCESS',
        description: 'Manual payment recorded by admin',
      });
      // refresh
      const list = await api.get('/transactions');
      setPayments((list.data || []).filter((tx) => tx.type === 'LOAN_PAYMENT'));
      setPaymentAmount('');
      setSelectedCustomer('');
      setSelectedLoan('');
      alert(res.data?.message || 'Payment recorded');
    } catch (err) {
      console.error('Record payment failed', err);
      alert(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar role="ADMIN" />
      <main className="content-area">
        <Navbar role="ADMIN" title="Customer Payments" />

        <div className="panel mb-3">
          <div className="panel-grid">
            <div className="panel-card">
              <p className="eyebrow">Payments Recorded</p>
              <h2>{totals.totalPayments}</h2>
            </div>
            <div className="panel-card">
              <p className="eyebrow">Amount Received</p>
              <h2>₹{totals.totalAmount.toLocaleString('en-IN')}</h2>
            </div>
            <div className="panel-card">
              <p className="eyebrow">Customers Who Paid</p>
              <h2>{totals.uniqueCustomers}</h2>
            </div>
          </div>
        </div>

        <div className="panel">
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ margin: 0 }}>Record Payment</h3>
            <form onSubmit={handleRecordPayment} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
              <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)}>
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>{c.name} · {c.customerId}</option>
                ))}
              </select>

              <select value={selectedLoan} onChange={(e) => setSelectedLoan(e.target.value)}>
                <option value="">Select loan</option>
                {customerLoans.map((l) => (
                  <option key={l._id} value={l._id}>{l.loanId} · ₹{Number(l.principalAmount || 0).toLocaleString('en-IN')}</option>
                ))}
              </select>

              <input placeholder="Amount" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} />

              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
                <option value="CASH">CASH</option>
                <option value="BANK_TRANSFER">BANK_TRANSFER</option>
                <option value="RAZORPAY">RAZORPAY</option>
              </select>

              <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Record Payment'}</button>
            </form>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Customer</th>
                <th>Customer Address</th>
                <th>Loan ID</th>
                <th>Original Loan</th>
                <th>Paid Amount</th>
                <th>Total Paid</th>
                <th>Outstanding</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={12} style={{ textAlign: 'center', padding: '1.5rem' }}>
                    No customer payments found.
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr key={payment._id}>
                    <td>{payment.transactionId}</td>
                    <td>{payment.customerId?.name || 'N/A'}</td>
                    <td style={{ maxWidth: 220 }}>{payment.customerId?.address || '—'}</td>
                    <td>{payment.loanId?.loanId || '—'}</td>
                    <td>₹{Number(payment.loanId?.principalAmount || 0).toLocaleString('en-IN')}</td>
                    <td>₹{Number(payment.amount || 0).toLocaleString('en-IN')}</td>
                    <td>₹{Number(payment.loanId?.amountPaid || 0).toLocaleString('en-IN')}</td>
                    <td>₹{Number(payment.loanId?.remainingBalance || Math.max(0, (payment.loanId?.totalPayable || payment.loanId?.principalAmount || 0) - (payment.loanId?.amountPaid || 0))).toLocaleString('en-IN')}</td>
                    <td>{payment.paymentMethod || 'N/A'}</td>
                    <td>
                      <span className={`badge ${payment.status === 'SUCCESS' ? 'badge-success' : payment.status === 'PENDING' ? 'badge-warning' : 'badge-danger'}`}>
                        {payment.status}
                      </span>
                    </td>
                    <td>{new Date(payment.transactionDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                    <td>
                      <button className="btn btn-secondary" onClick={() => window.location.href = `/admin/customers`}>View Account</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export default AdminPayments;
