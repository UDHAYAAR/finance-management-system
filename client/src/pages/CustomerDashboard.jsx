import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar/Navbar';
import Sidebar from '../components/Sidebar/Sidebar';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function CustomerDashboard() {
  const { user } = useAuth();
  const [customer, setCustomer] = useState(null);
  const [loans, setLoans] = useState([]);

  useEffect(() => {
    const fetchCustomerData = async () => {
      if (!user?.customerId) return;
      try {
        const [customerRes, loansRes] = await Promise.all([
          api.get(`/customers/${user.customerId}`),
          api.get(`/customers/${user.customerId}/loans`),
        ]);
        setCustomer(customerRes.data);
        setLoans(loansRes.data);
      } catch (error) {
        console.error('Customer dashboard fetch failed', error);
      }
    };

    fetchCustomerData();
  }, [user]);

  const loan = loans[0] || {};

  return (
    <div className="app-shell">
      <Sidebar role="CUSTOMER" />
      <main className="content-area">
        <Navbar role="CUSTOMER" title="Customer Dashboard" />
        <div className="welcome-card panel">
          <h2>Welcome, {customer?.name || user?.username}</h2>
          <p>{customer?.email || user?.email}</p>
          <p>Your portfolio overview is ready.</p>
        </div>
        <div className="card-grid">
          <div className="card"><span>Loan Amount</span><h3>₹{Number(loan.principalAmount || 0).toLocaleString('en-IN')}</h3></div>
          <div className="card"><span>Total Payable</span><h3>₹{Number(loan.totalPayable || 0).toLocaleString('en-IN')}</h3></div>
          <div className="card"><span>Amount Paid</span><h3>₹{Number(loan.amountPaid || 0).toLocaleString('en-IN')}</h3></div>
          <div className="card"><span>Remaining Balance</span><h3>₹{Number(loan.remainingBalance || 0).toLocaleString('en-IN')}</h3></div>
        </div>
      </main>
    </div>
  );
}

export default CustomerDashboard;
