import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './admin/pages/LoginPage';
import OverviewPage from './admin/pages/OverviewPage';
import AnalyticsPage from './admin/pages/AnalyticsPage';
import ReviewsPage from './admin/pages/ReviewsPage';
import UsersPage from './admin/pages/UsersPage';
import ModelsPage from './admin/pages/ModelsPage';
import AdminLayout from './admin/layout/AdminLayout';
import ProtectedRoute from './router/ProtectedRoute';
import LandingPage from './pages/LandingPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* Public routes */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="reviews" element={<ReviewsPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="models" element={<ModelsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
