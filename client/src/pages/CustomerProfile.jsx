import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar/Navbar';
import Sidebar from '../components/Sidebar/Sidebar';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function CustomerProfile() {
  const { user } = useAuth();
  const [customer, setCustomer] = useState(null);

  useEffect(() => {
    const fetchCustomer = async () => {
      if (!user?.customerId) return;
      try {
        const response = await api.get(`/customers/${user.customerId}`);
        setCustomer(response.data);
      } catch (error) {
        console.error('Failed to load customer profile', error);
      }
    };

    fetchCustomer();
  }, [user]);

  return (
    <div className="app-shell">
      <Sidebar role="CUSTOMER" />
      <main className="content-area">
        <Navbar role="CUSTOMER" title="Customer Profile" />
        <div className="panel">
          <h2>Profile Details</h2>
          <div className="profile-grid">
            <div className="profile-card">
              <strong>Name</strong>
              <p>{customer?.name || user?.username}</p>
            </div>
            <div className="profile-card">
              <strong>Email</strong>
              <p>{customer?.email || user?.email}</p>
            </div>
            <div className="profile-card">
              <strong>Phone</strong>
              <p>{customer?.phone || 'Not available'}</p>
            </div>
            <div className="profile-card">
              <strong>Address</strong>
              <p>{customer?.address || 'Not available'}</p>
            </div>
            <div className="profile-card">
              <strong>Customer ID</strong>
              <p>{customer?.customerId || 'N/A'}</p>
            </div>
            <div className="profile-card">
              <strong>Status</strong>
              <p>{customer?.status || 'N/A'}</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default CustomerProfile;
