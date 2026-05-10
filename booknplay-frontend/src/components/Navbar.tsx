import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Icon } from './ui/Icon';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `relative px-3 py-1.5 rounded-lg text-sm font-medium transition ${
    isActive
      ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-500/10'
      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/60'
  }`;

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label="Toggle theme"
      className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/60 transition"
    >
      {theme === 'dark' ? <Icon.Sun size={18} /> : <Icon.Moon size={18} />}
    </button>
  );
}

export function Navbar() {
  const { user, isAuthenticated, hasRole, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/login');
  };

  const initials = user?.email?.[0]?.toUpperCase() ?? '?';

  return (
    <nav className="sticky top-0 z-30 backdrop-blur bg-white/80 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg tracking-tight text-slate-900 dark:text-white">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm">
            <Icon.Logo size={22} />
          </span>
          <span>BooknPlay</span>
        </Link>

        <div className="flex items-center gap-1 overflow-x-auto">
          {isAuthenticated && hasRole('ROLE_USER') && (
            <>
              <NavLink to="/turfs" className={linkClass}>Turfs</NavLink>
              <NavLink to="/bookings" className={linkClass}>Bookings</NavLink>
              <NavLink to="/payments" className={linkClass}>Payments</NavLink>
              <NavLink to="/notifications" className={linkClass}>Notifications</NavLink>
            </>
          )}
          {isAuthenticated && hasRole('ROLE_OWNER') && (
            <>
              <NavLink to="/owner/turfs" className={linkClass}>My Turfs</NavLink>
              <NavLink to="/owner/slots" className={linkClass}>Slots</NavLink>
              <NavLink to="/owner/notifications" className={linkClass}>Alerts</NavLink>
            </>
          )}
          {isAuthenticated && hasRole('ROLE_ADMIN') && (
            <>
              <NavLink to="/admin/bookings" className={linkClass}>All Bookings</NavLink>
              <NavLink to="/admin/payments" className={linkClass}>All Payments</NavLink>
              <NavLink to="/admin/notifications" className={linkClass}>All Notifications</NavLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setOpen((o) => !o)}
                className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800/60 transition"
              >
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-700 text-white text-sm font-bold">
                  {initials}
                </span>
                <span className="hidden sm:block text-sm font-medium text-slate-700 dark:text-slate-200">{user?.email}</span>
              </button>
              {open && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white dark:bg-slate-900 shadow-lg ring-1 ring-slate-200 dark:ring-slate-800 z-20 py-1 animate-fade-in">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Signed in as</p>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{user?.email}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {user?.roles.map((r) => (
                          <span
                            key={r}
                            className="text-[10px] font-semibold uppercase text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded"
                          >
                            {r.replace('ROLE_', '')}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10 transition"
                    >
                      <Icon.Logout size={16} /> Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <NavLink
                to="/login"
                className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60"
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="px-4 py-1.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 shadow-sm"
              >
                Get Started
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
