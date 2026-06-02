import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicRoute } from './routes/ProtectedRoute';
import AppLayout from './layouts/AppLayout';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import LeavesPage from './pages/LeavesPage';
import TicketsPage from './pages/TicketsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import ResourcesPage from './pages/ResourcesPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import EmployeesPage from './pages/admin/EmployeesPage';
import AdminLeavesPage from './pages/admin/AdminLeavesPage';
import AdminTicketsPage from './pages/admin/AdminTicketsPage';
import AdminAppointmentsPage from './pages/admin/AdminAppointmentsPage';
import AnnouncementsPage from './pages/admin/AnnouncementsPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />

          {/* Protected Employee Routes */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/leaves" element={<LeavesPage />} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/resources" element={<ResourcesPage />} />
          </Route>

          {/* Protected Admin Routes */}
          <Route element={<ProtectedRoute adminOnly><AppLayout /></ProtectedRoute>}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/employees" element={<EmployeesPage />} />
            <Route path="/admin/leaves" element={<AdminLeavesPage />} />
            <Route path="/admin/tickets" element={<AdminTicketsPage />} />
            <Route path="/admin/appointments" element={<AdminAppointmentsPage />} />
            <Route path="/admin/announcements" element={<AnnouncementsPage />} />
          </Route>

          {/* Default */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
