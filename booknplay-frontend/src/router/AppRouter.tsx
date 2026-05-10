import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { RoleRoute } from '../components/RoleRoute';

import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';

import Turfs from '../pages/user/Turfs';
import TurfDetail from '../pages/user/TurfDetail';
import NewBooking from '../pages/user/NewBooking';
import MyBookings from '../pages/user/MyBookings';
import MyPayments from '../pages/user/MyPayments';
import MyNotifications from '../pages/user/MyNotifications';

import MyTurfs from '../pages/owner/MyTurfs';
import TurfForm from '../pages/owner/TurfForm';
import ManageSlots from '../pages/owner/ManageSlots';
import OwnerNotifications from '../pages/owner/OwnerNotifications';

import AllBookings from '../pages/admin/AllBookings';
import AllPayments from '../pages/admin/AllPayments';
import AllNotifications from '../pages/admin/AllNotifications';

function Unauthorized() {
  return <div className="p-8 text-center text-red-500 text-lg">Access denied — you don't have permission to view this page.</div>;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<Navigate to="/turfs" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* User routes */}
          <Route path="/turfs" element={<ProtectedRoute><Turfs /></ProtectedRoute>} />
          <Route path="/turfs/:id" element={<ProtectedRoute><TurfDetail /></ProtectedRoute>} />
          <Route path="/bookings/new" element={<RoleRoute role="ROLE_USER"><NewBooking /></RoleRoute>} />
          <Route path="/bookings" element={<RoleRoute role="ROLE_USER"><MyBookings /></RoleRoute>} />
          <Route path="/payments" element={<RoleRoute role="ROLE_USER"><MyPayments /></RoleRoute>} />
          <Route path="/notifications" element={<RoleRoute role="ROLE_USER"><MyNotifications /></RoleRoute>} />

          {/* Owner routes */}
          <Route path="/owner/turfs" element={<RoleRoute role="ROLE_OWNER"><MyTurfs /></RoleRoute>} />
          <Route path="/owner/turfs/new" element={<RoleRoute role="ROLE_OWNER"><TurfForm /></RoleRoute>} />
          <Route path="/owner/turfs/:id/edit" element={<RoleRoute role="ROLE_OWNER"><TurfForm /></RoleRoute>} />
          <Route path="/owner/slots" element={<RoleRoute role="ROLE_OWNER"><ManageSlots /></RoleRoute>} />
          <Route path="/owner/notifications" element={<RoleRoute role="ROLE_OWNER"><OwnerNotifications /></RoleRoute>} />

          {/* Admin routes */}
          <Route path="/admin/bookings" element={<RoleRoute role="ROLE_ADMIN"><AllBookings /></RoleRoute>} />
          <Route path="/admin/payments" element={<RoleRoute role="ROLE_ADMIN"><AllPayments /></RoleRoute>} />
          <Route path="/admin/notifications" element={<RoleRoute role="ROLE_ADMIN"><AllNotifications /></RoleRoute>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
