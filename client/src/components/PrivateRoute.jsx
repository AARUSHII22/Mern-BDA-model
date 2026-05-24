import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protects a route from unauthenticated access.
 * Optionally restricts to admin-only users.
 *
 * @param {ReactNode} children   - The protected page/component
 * @param {boolean}  adminOnly   - If true, non-admins are redirected to /dashboard
 */
const PrivateRoute = ({ children, adminOnly = false }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default PrivateRoute;
