import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import PublicHome from './pages/PublicHome';
import UserPortal from './pages/UserPortal';
import Login from './pages/Login';
import Register from './pages/Register';

import AdminDashboard from './pages/AdminDashboard';
import AdminCustomers from './pages/AdminCustomers';
import AdminPayments from './pages/AdminPayments';
import AdminNotifications from './pages/AdminNotifications';
import Reports from './pages/Reports';
import TransactionHistory from './pages/TransactionHistory';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerPayment from './pages/CustomerPayment';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return role === 'ADMIN' ? <Navigate to="/login" replace /> : <Navigate to="/user/login" replace />;
  }

  if (role && user.role !== role) {
    if (user.role === 'ADMIN') {
      return <Navigate to="/admin-dashboard" replace />;
    }

    return <Navigate to="/customer-dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <Routes>

        {/* Public Home */}
        <Route
          path="/"
          element={<PublicHome />}
        />

        {/* User Portal */}
        <Route
          path="/user"
          element={<UserPortal />}
        />

        {/* Admin Login */}
        <Route
          path="/login"
          element={<Login mode="ADMIN" />}
        />

        {/* User Login */}
        <Route
          path="/user/login"
          element={<Login mode="USER" />}
        />

        {/* User Registration */}
        <Route
          path="/register"
          element={<Register />}
        />

        {/* User Registration - alternative URL */}
        <Route
          path="/user/register"
          element={<Register />}
        />

        {/* Customer Dashboard */}
        <Route
          path="/customer-dashboard"
          element={
            <ProtectedRoute role="CUSTOMER">
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />

        {/* Admin Dashboard */}
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/customers"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminCustomers />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/payments"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminPayments />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/transactions"
          element={
            <ProtectedRoute role="ADMIN">
              <TransactionHistory />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/notifications"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminNotifications />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute role="ADMIN">
              <Reports />
            </ProtectedRoute>
          }
        />

        {/* Customer Payment */}
        <Route
          path="/customer/payment"
          element={
            <ProtectedRoute role="CUSTOMER">
              <CustomerPayment />
            </ProtectedRoute>
          }
        />

        {/* Unknown URL */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </AuthProvider>
  );
}

export default App;