import { useEffect, useMemo, useState } from 'react';
import Navbar from '../components/Navbar/Navbar';
import Sidebar from '../components/Sidebar/Sidebar';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function CustomerPayment() {
  const { user } = useAuth();
  const [loans, setLoans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomerPaymentData = async () => {
      if (!user?.customerId) {
        setLoading(false);
        return;
      }

      try {
        const [loansRes, transactionsRes] = await Promise.all([
          api.get(`/customers/${user.customerId}/loans`),
          api.get(`/transactions/customer/${user.customerId}`),
        ]);

        const loanList = loansRes.data || [];
        const paymentTransactions = (transactionsRes.data || []).filter(
          (tx) => String(tx.type || '').toUpperCase() === 'LOAN_PAYMENT'
        );

        setLoans(loanList);
        setPayments(paymentTransactions);
      } catch (error) {
        console.error('Customer payment fetch failed', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerPaymentData();
  }, [user]);

  const activeLoan = useMemo(() => {
    return loans.find((loan) => loan.status === 'ACTIVE') || loans[0] || {};
  }, [loans]);

  const totals = useMemo(() => {
    const totalPaid = payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const totalOutstanding = Number(activeLoan.remainingBalance || 0);
    return {
      totalPaid,
      totalOutstanding,
      totalLoan: Number(activeLoan.principalAmount || 0),
      paymentCount: payments.length,
    };
  }, [payments, activeLoan]);

  return (
    <div className="app-shell">
      <Sidebar role="CUSTOMER" />
      <main className="content-area">
        <Navbar role="CUSTOMER" title="Payment Details" />

        {loading ? (
          <div className="panel"><p>Loading payment details...</p></div>
        ) : (
          <>
            <div className="panel mb-3">
              <div className="panel-grid">
                <div className="panel-card">
                  <p className="eyebrow">Loan Amount</p>
                  <h2>₹{totals.totalLoan.toLocaleString('en-IN')}</h2>
                </div>
                <div className="panel-card">
                  <p className="eyebrow">Total Paid</p>
                  <h2>₹{totals.totalPaid.toLocaleString('en-IN')}</h2>
                </div>
                <div className="panel-card">
                  <p className="eyebrow">Outstanding</p>
                  <h2>₹{totals.totalOutstanding.toLocaleString('en-IN')}</h2>
                </div>
                <div className="panel-card">
                  <p className="eyebrow">Payments</p>
                  <h2>{totals.paymentCount}</h2>
                </div>
              </div>
            </div>

            <div className="panel">
              <h3 style={{ marginBottom: '1rem' }}>My Payment History</h3>

              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Transaction ID</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', padding: '1.5rem' }}>
                        No payment history found yet.
                      </td>
                    </tr>
                  ) : (
                    payments.map((payment) => (
                      <tr key={payment._id}>
                        <td>{new Date(payment.transactionDate).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                        <td>{payment.transactionId || 'N/A'}</td>
                        <td>₹{Number(payment.amount || 0).toLocaleString('en-IN')}</td>
                        <td>{payment.paymentMethod || 'CASH'}</td>
                        <td>
                          <span className={`badge ${payment.status === 'SUCCESS' ? 'badge-success' : payment.status === 'PENDING' ? 'badge-warning' : 'badge-danger'}`}>
                            {payment.status || 'SUCCESS'}
                          </span>
                        </td>
                        <td>{payment.description || 'Loan payment'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default CustomerPayment;
