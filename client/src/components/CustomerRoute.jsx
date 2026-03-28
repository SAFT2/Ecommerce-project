import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '../context/AuthContext.jsx';
import LoadingSpinner from './ui/LoadingSpinner';

function CustomerRoute() {
  const { isAdmin, isAuthReady } = useAuth();

  if (!isAuthReady) {
    return (
      <div className="card-surface flex items-center justify-center gap-3 p-8 text-secondary-600">
        <LoadingSpinner />
        <span>Checking your access...</span>
      </div>
    );
  }

  if (isAdmin) {
    return <Navigate to="/admin/orders" replace />;
  }

  return <Outlet />;
}

export default CustomerRoute;
