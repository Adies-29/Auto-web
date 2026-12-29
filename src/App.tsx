import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import ProtectedRoute from './router/ProtectedRoute';
import PermissionGuard from './admin/components/PermissionGuard';
import { ALLOW_DEV_AUTH_BYPASS } from './admin/config/navigation';
import AdminLayout from './admin/layout/AdminLayout';
import AnalyticsPage from './admin/pages/AnalyticsPage';
import KnowledgePage from './admin/pages/KnowledgePage';
import LoginPage from './admin/pages/LoginPage';
import OverviewPage from './admin/pages/OverviewPage';
import ReviewsPage from './admin/pages/ReviewsPage';
import RolesPage from './admin/pages/RolesPage';
import SettingsPage from './admin/pages/SettingsPage';
import UsersPage from './admin/pages/UsersPage';
import VehicleCatalogPage from './admin/pages/VehicleCatalogPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* Public routes */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Bypass hanya tersedia di development bila DISABLE_AUTH=true di navigation.ts */}
        <Route
          element={ALLOW_DEV_AUTH_BYPASS ? <Outlet /> : <ProtectedRoute />}
        >
          <Route
            path="/admin"
            element={
              <PermissionGuard>
                <AdminLayout />
              </PermissionGuard>
            }
          >
            <Route
              index
              element={
                <PermissionGuard requireAny={['admin.view']} redirectOnIndex>
                  <OverviewPage />
                </PermissionGuard>
              }
            />
            <Route
              path="analytics"
              element={
                <PermissionGuard requireAny={['admin.view']}>
                  <AnalyticsPage />
                </PermissionGuard>
              }
            />
            <Route
              path="reviews"
              element={
                <PermissionGuard requireAny={['admin.view']}>
                  <ReviewsPage />
                </PermissionGuard>
              }
            />
            <Route
              path="users"
              element={
                <PermissionGuard requireAny={['user.view']}>
                  <UsersPage />
                </PermissionGuard>
              }
            />
            <Route
              path="roles"
              element={
                <PermissionGuard requireAny={['role.view']}>
                  <RolesPage />
                </PermissionGuard>
              }
            />
            <Route
              path="knowledge"
              element={
                <PermissionGuard requireAny={['knowledge.view']}>
                  <KnowledgePage />
                </PermissionGuard>
              }
            />
            <Route
              path="vehicle-catalog"
              element={
                <PermissionGuard
                  requireAny={['vehicle_catalog.view', 'vehicle_catalog.manage']}
                >
                  <VehicleCatalogPage />
                </PermissionGuard>
              }
            />
            {/*<Route path="models" element={<ModelsPage />} />*/}
            <Route
              path="settings"
              element={
                <PermissionGuard>
                  <SettingsPage />
                </PermissionGuard>
              }
            />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
