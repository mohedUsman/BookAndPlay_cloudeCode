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
  return (
    <div className="max-w-lg mx-auto mt-20 p-8 text-center bg-white dark:bg-slate-900/70 dark:backdrop-blur rounded-2xl shadow-sm dark:shadow-xl dark:shadow-black/30 ring-1 ring-slate-200 dark:ring-slate-800">
      <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-300 mb-4 text-2xl">⛔</div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">Access denied</h2>
      <p className="text-slate-500 dark:text-slate-400 mt-2">You don't have permission to view this page.</p>
    </div>
  );
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="min-h-screen">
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
