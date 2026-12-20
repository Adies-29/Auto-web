import { Navigate, Outlet } from 'react-router-dom';

export default function ProtectedRoute() {
  // sementara cek token dari localStorage (nanti: dari authStore Zustand)
  const token = localStorage.getItem('accessToken');

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}