import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import PublicHome from './pages/PublicHome';
import UserPortal from './pages/UserPortal';
import Login from './pages/Login';
import Register from './pages/Register';

import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/user/login" replace />;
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