import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import ProtectedRoute from './router/ProtectedRoute';
import DashboardPage from './pages/admin/DashboardPage';
import AdminLayout from './layouts/admin/AdminLayout';

// Set to false to require authentication.
const DISABLE_AUTH = true;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}


        {/* Protected Admin Routes */}
        <Route element={DISABLE_AUTH ? <Outlet /> : <ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
          
          </Route>
        </Route>

        {/* 404 Fallback */}
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;