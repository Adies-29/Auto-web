import { BrowserRouter, Navigate, Routes, Route, Outlet } from 'react-router-dom';
import LoginPage from './admin/pages/LoginPage';
import OverviewPage from './admin/pages/OverviewPage';
import AnalyticsPage from './admin/pages/AnalyticsPage';
import ReviewsPage from './admin/pages/ReviewsPage';
import UsersPage from './admin/pages/UsersPage';
import KnowledgePage from './admin/pages/KnowledgePage';
import SettingsPage from './admin/pages/SettingsPage';
import VehicleCatalogPage from './admin/pages/VehicleCatalogPage';
import AdminLayout from './admin/layout/AdminLayout';
import ProtectedRoute from './router/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import { canManageVehicleCatalog, useCurrentAdmin } from './admin/services/authService';

// false = proteksi aktif (wajib login); true = bypass saat development.
const DISABLE_AUTH = false;

function VehicleCatalogGuard() {
  const { data: currentAdmin } = useCurrentAdmin();
  const allowed = canManageVehicleCatalog
  log(
    currentAdmin ?? null,
    DISABLE_AUTH && import.meta.env.DEV,
  );
  if (!allowed) {
    return <Navigate to="/admin" replace />;
  }
  return <VehicleCatalogPage />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* Public routes */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Bypass hanya tersedia di development; production selalu memakai proteksi. */}
        <Route
          element={
            DISABLE_AUTH && import.meta.env.DEV ? (
              <Outlet />
            ) : (
              <ProtectedRoute />
            )
          }
        >
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="knowledge" element={<KnowledgePage />} />
            <Route path="vehicle-catalog" element={<VehicleCatalogGuard />} />
            {/*<Route path="models" element={<ModelsPage />} />*/}
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
