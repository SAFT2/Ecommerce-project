import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from './ui/LoadingSpinner';

function AdminRoute() {
  const { user, isAdmin, isAuthReady } = useAuth();

  if (!isAuthReady) {
    return (
      <div className="card-surface flex items-center justify-center gap-3 p-8 text-secondary-600">
        <LoadingSpinner />
        <span>Checking your admin access...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default AdminRoute;
