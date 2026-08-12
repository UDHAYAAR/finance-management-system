import { useEffect, useState } from 'react';
import DashboardCards from '../components/DashboardCards/DashboardCards';
import Navbar from '../components/Navbar/Navbar';
import Sidebar from '../components/Sidebar/Sidebar';
import CustomerDetails from './CustomerDetails';
import api from '../services/api';

function AdminDashboard() {
  const [summary, setSummary] = useState({});
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerLoans, setCustomerLoans] = useState([]);
  const [loadingCustomerDetails, setLoadingCustomerDetails] = useState(false);
  const [customerDetailError, setCustomerDetailError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reportRes, customerRes] = await Promise.all([
          api.get('/reports/dashboard'),
          api.get('/customers'),
        ]);
        setSummary(reportRes.data);
        setCustomers(customerRes.data);
      } catch (error) {
        console.error('Error fetching admin dashboard data', error);
      }
    };

    fetchData();
  }, []);

  const handleSelectCustomer = async (customerId) => {
    setCustomerDetailError('');
    setLoadingCustomerDetails(true);

    try {
      const [customerResponse, loansResponse] = await Promise.all([
        api.get(`/customers/${customerId}`),
        api.get(`/customers/${customerId}/loans`),
      ]);

      setSelectedCustomer(customerResponse.data);
      setCustomerLoans(loansResponse.data || []);
    } catch (error) {
      console.error('Error fetching customer details', error);
      setSelectedCustomer(null);
      setCustomerLoans([]);
      setCustomerDetailError('Unable to load details for this customer.');
    } finally {
      setLoadingCustomerDetails(false);
    }
  };

  const cards = [
    { title: 'Total Customers', value: summary.totalCustomers || 0, subtitle: 'Active profiles' },
    { title: 'Active Loans', value: summary.activeLoans || 0, subtitle: 'Current borrowers', className: 'status-active' },
    { title: 'Completed Loans', value: summary.completedLoans || 0, subtitle: 'Closed accounts', className: 'status-completed' },
    { title: 'Overdue Loans', value: summary.overdueLoans || 0, subtitle: 'Recovery needed', className: 'status-overdue' },
    { title: 'Total Loan Amount', value: `₹${Number(summary.totalLoanAmount || 0).toLocaleString('en-IN')}`, subtitle: 'Disbursed', className: 'status-total' },
    { title: 'Total Outstanding', value: `₹${Number(summary.totalOutstanding || 0).toLocaleString('en-IN')}`, subtitle: 'Pending', className: 'status-outstanding' },
  ];

  return (
    <div className="app-shell">
      <Sidebar role="ADMIN" />
      <main className="content-area">
        <Navbar role="ADMIN" title="Admin Dashboard" />
        <DashboardCards cards={cards} />
        <div className="panel mt-3">
          <h3>Recent Customers</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {customers.slice(0, 5).map((customer) => (
                <tr
                  key={customer._id}
                  onClick={() => handleSelectCustomer(customer._id)}
                  style={{ cursor: 'pointer' }}
                >
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td><span className="badge badge-success">{customer.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {customerDetailError && <div className="alert alert-danger">{customerDetailError}</div>}

        {selectedCustomer && (
          <div className="panel mt-3">
            <div className="page-header-row">
              <div>
                <p className="eyebrow">Customer Detail</p>
                <h3>{selectedCustomer.name}</h3>
              </div>
              <button className="btn btn-secondary" onClick={() => { setSelectedCustomer(null); setCustomerLoans([]); }}>
                Close
              </button>
            </div>

            {loadingCustomerDetails ? (
              <p>Loading customer details...</p>
            ) : (
              <CustomerDetails customer={selectedCustomer} loans={customerLoans} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
