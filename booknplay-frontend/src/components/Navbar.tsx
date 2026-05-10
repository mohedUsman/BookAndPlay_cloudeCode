import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { user, isAuthenticated, hasRole, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-green-700 text-white px-6 py-3 flex items-center justify-between shadow">
      <Link to="/" className="text-xl font-bold tracking-wide">BooknPlay</Link>
      <div className="flex items-center gap-4 text-sm">
        {isAuthenticated ? (
          <>
            {hasRole('ROLE_USER') && (
              <>
                <Link to="/turfs" className="hover:underline">Turfs</Link>
                <Link to="/bookings" className="hover:underline">My Bookings</Link>
                <Link to="/payments" className="hover:underline">Payments</Link>
                <Link to="/notifications" className="hover:underline">Notifications</Link>
              </>
            )}
            {hasRole('ROLE_OWNER') && (
              <>
                <Link to="/owner/turfs" className="hover:underline">My Turfs</Link>
                <Link to="/owner/slots" className="hover:underline">Slots</Link>
                <Link to="/owner/notifications" className="hover:underline">Owner Alerts</Link>
              </>
            )}
            {hasRole('ROLE_ADMIN') && (
              <>
                <Link to="/admin/bookings" className="hover:underline">All Bookings</Link>
                <Link to="/admin/payments" className="hover:underline">All Payments</Link>
                <Link to="/admin/notifications" className="hover:underline">All Notifications</Link>
              </>
            )}
            <span className="text-green-200 ml-2">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="bg-white text-green-700 px-3 py-1 rounded font-semibold hover:bg-green-100"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="hover:underline">Login</Link>
            <Link to="/register" className="bg-white text-green-700 px-3 py-1 rounded font-semibold hover:bg-green-100">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
