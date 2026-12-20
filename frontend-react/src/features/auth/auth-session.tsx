import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authApi, setAccessToken, setSessionClearHandler } from '../../core/api/api-client';
import type { AuthUser, LoginRequest, RegisterRequest } from '../../core/api/models';

interface AuthContextValue { user: AuthUser | null; loading: boolean; login: (request: LoginRequest) => Promise<void>; register: (request: RegisterRequest) => Promise<void>; logout: () => Promise<void>; }
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null); const [loading, setLoading] = useState(true);
  useEffect(() => { setSessionClearHandler(() => setUser(null)); authApi.refresh().then(result => setUser(result.usuario)).catch(() => setUser(null)).finally(() => setLoading(false)); return () => setSessionClearHandler(undefined); }, []);
  const login = useCallback(async (request: LoginRequest) => { const result = await authApi.login(request); setUser(result.usuario); }, []);
  const register = useCallback(async (request: RegisterRequest) => { await authApi.register(request); }, []);
  const logout = useCallback(async () => { await authApi.logout(); setAccessToken(null); setUser(null); }, []);
  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() { const value = useContext(AuthContext); if (!value) throw new Error('useAuth must be used inside AuthProvider'); return value; }
