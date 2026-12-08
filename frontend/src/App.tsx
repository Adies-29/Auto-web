import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import ProtectedRoute from './router/ProtectedRoute';
import DashboardPage from './admin/pages/DashboardPage';
import AdminLayout from './admin/ui/AdminLayout';
import LandingPage from './pages/LandingPage';

// Set to false to require authentication.
const DISABLE_AUTH = true;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* Protected Admin Routes */}
        <Route element={DISABLE_AUTH ? <Outlet /> : <ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;