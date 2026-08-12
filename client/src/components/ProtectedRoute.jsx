import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="page-loading">Loading...</div>;
  }

  if (!user) {
    // Redirect to appropriate login page depending on requiredRole
    if (requiredRole === 'ADMIN') return <Navigate to="/login" replace />;
    return <Navigate to="/user/login" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin-dashboard' : '/customer-dashboard'} replace />;
  }

  return children;
};

export default ProtectedRoute;
