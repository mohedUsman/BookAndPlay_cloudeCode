import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { jwtDecode } from 'jwt-decode';
import type { AuthUser } from '../types';

interface JwtPayload {
  sub: string;
  roles: string[];
  uid?: number;
  exp: number;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  userId: number | null;
  isAuthenticated: boolean;
  hasRole: (role: string) => boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decode(token: string): { user: AuthUser; userId: number | null; expMs: number } | null {
  try {
    const decoded = jwtDecode<JwtPayload>(token);
    if (decoded.exp * 1000 <= Date.now()) return null;
    return {
      user: { email: decoded.sub, roles: decoded.roles ?? [] },
      userId: decoded.uid ?? null,
      expMs: decoded.exp * 1000,
    };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    const t = localStorage.getItem('token');
    if (!t) return null;
    return decode(t) ? t : null;
  });
  const [user, setUser] = useState<AuthUser | null>(() => (token ? decode(token)!.user : null));
  const [userId, setUserId] = useState<number | null>(() => (token ? decode(token)!.userId : null));

  useEffect(() => {
    if (!token) {
      localStorage.removeItem('token');
      setUser(null);
      setUserId(null);
      return;
    }
    const meta = decode(token);
    if (!meta) {
      // Already expired or unparseable — clear it.
      localStorage.removeItem('token');
      setToken(null);
      return;
    }
    localStorage.setItem('token', token);
    setUser(meta.user);
    setUserId(meta.userId);
    // Auto-logout precisely at expiry.
    const ms = meta.expMs - Date.now();
    const handle = setTimeout(() => setToken(null), Math.max(ms, 0));
    return () => clearTimeout(handle);
  }, [token]);

  const login = (t: string) => setToken(t);
  const logout = () => setToken(null);
  const hasRole = (role: string) => user?.roles.includes(role) ?? false;

  return (
    <AuthContext.Provider value={{ user, token, userId, isAuthenticated: !!user, hasRole, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
