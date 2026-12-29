import { Navigate, Outlet } from 'react-router-dom';
import { getAccessToken } from '@/admin/services/tokenStorage';

export default function ProtectedRoute() {
  const token = getAccessToken();

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}