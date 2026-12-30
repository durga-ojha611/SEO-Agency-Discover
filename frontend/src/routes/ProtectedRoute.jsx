import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuth } from '../admin/context/AuthContext';
import { LoadingState } from '../components/common/LoadingState';

export function ProtectedAdminRoute() {
  const { admin, loading } = useAdminAuth();
  if (loading) return <LoadingState label="Verifying admin session..." />;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return <Outlet />;
}
