import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './auth-session';

export function RequireAuth() { const { user, loading } = useAuth(); const location = useLocation(); if (loading) return <div className="page-state">Restaurando sessão…</div>; return user ? <Outlet /> : <Navigate to={`/login?returnUrl=${encodeURIComponent(location.pathname + location.search)}`} replace />; }
export function RequireGuest() { const { user, loading } = useAuth(); if (loading) return <div className="page-state">Carregando…</div>; return user ? <Navigate to="/visao-geral" replace /> : <Outlet />; }
export function RequireAdmin() { const { user } = useAuth(); return user?.perfil === 'ADMIN' ? <Outlet /> : <Navigate to="/visao-geral" replace />; }
