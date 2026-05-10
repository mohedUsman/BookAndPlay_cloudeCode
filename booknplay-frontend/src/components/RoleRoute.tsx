import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { ReactNode } from 'react';

interface Props {
  role: string;
  children: ReactNode;
}

export function RoleRoute({ role, children }: Props) {
  const { isAuthenticated, hasRole } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!hasRole(role)) return <Navigate to="/unauthorized" replace />;
  return <>{children}</>;
}
