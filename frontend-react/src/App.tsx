import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './features/auth/auth-session';
import { RequireAdmin, RequireAuth, RequireGuest } from './features/auth/guards';
import { AppShell } from './layouts/AppShell';
import { LoginPage, RegisterPage } from './features/auth/AuthPages';
import { ForgotPasswordPage, ResetPasswordPage } from './features/auth/PasswordPages';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { EmptyPage } from './features/EmptyPage';
import { AdminPage, AssetsPage, BrokersPage, HistoryPage, PositionsPage, SalesPage, WalletsPage } from './features/ResourcePages';
import { AdminUsersPage } from './features/AdminUsersPage';
import { DesignSystemDemo } from './features/DesignSystemDemo';

export default function App() {
  return <AuthProvider><Routes>
    {import.meta.env.DEV && <Route path="/design-system" element={<DesignSystemDemo />} />}
    {import.meta.env.DEV && <Route path="/visual-reference" element={<AppShell />}><Route index element={<DashboardPage visual />} /></Route>}
    <Route element={<RequireGuest />}><Route path="/login" element={<LoginPage />} /><Route path="/cadastro" element={<RegisterPage />} /><Route path="/esqueci-minha-senha" element={<ForgotPasswordPage />} /><Route path="/redefinir-senha" element={<ResetPasswordPage />} /></Route>
    <Route element={<RequireAuth />}><Route element={<AppShell />}>
      <Route path="/visao-geral" element={<DashboardPage />} /><Route path="/dashboard" element={<DashboardPage />} /><Route path="/dashboard/:carteiraId" element={<DashboardPage />} />
      <Route path="/carteiras" element={<WalletsPage />} /><Route path="/carteiras/:carteiraId/posicoes" element={<PositionsPage />} /><Route path="/acoes" element={<AssetsPage />} /><Route path="/historico/:acaoId" element={<HistoryPage />} /><Route path="/vendas" element={<SalesPage />} /><Route path="/corretoras" element={<BrokersPage />} />
      <Route path="/compras" element={<EmptyPage title="Compras indisponíveis" />} /><Route path="/historico" element={<EmptyPage title="Histórico indisponível" />} /><Route path="/proventos" element={<EmptyPage title="Proventos indisponíveis" />} /><Route path="/conta" element={<EmptyPage title="Minha conta indisponível" />} />
      <Route element={<RequireAdmin />}><Route path="/admin" element={<AdminUsersPage />} /><Route path="/admin/usuarios" element={<AdminUsersPage />} /><Route path="/admin/corretoras" element={<BrokersPage />} /></Route>
      <Route path="*" element={<EmptyPage title="Página não encontrada" />} />
    </Route></Route>
    <Route path="*" element={<Navigate to="/visao-geral" replace />} />
  </Routes></AuthProvider>;
}
