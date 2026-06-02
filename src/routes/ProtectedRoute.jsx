// import { Navigate } from 'react-router-dom';
// import { useAuth } from '../context/AuthContext';

// export const ProtectedRoute = ({ children, adminOnly = false }) => {
//   const { user, loading } = useAuth();
//   if (loading) return <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh'}}><div className="spinner"/></div>;
//   if (!user) return <Navigate to="/login" replace />;
//   if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
//   return children;
// };

// export const PublicRoute = ({ children }) => {
//   const { user } = useAuth();
//   if (user) return <Navigate to="/dashboard" replace />;
//   return children;
// };
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Centered loading spinner component for consistent UX
const RouteLoader = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
    <div className="spinner" />
  </div>
);

export const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  // 1. Wait for localStorage check to complete
  if (loading) {
    return <RouteLoader />;
  }

  // 2. If not authenticated, force redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // 3. If authenticated but lacks admin privileges, redirect to user dashboard
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  // 4. Grant access to protected route contents
  return children;
};

export const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // FIX: Added loading guard to prevent flashing or improper evaluations on refresh
  if (loading) {
    return <RouteLoader />;
  }

  // If user is already authenticated, don't let them see the login page; send to dashboard
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};
