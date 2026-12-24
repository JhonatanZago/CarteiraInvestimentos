import { useEffect, useState } from 'react';
import { ArrowLeftRight, BarChart3, Bell, ChevronDown, ChevronLeft, CircleDollarSign, Gift, History, Landmark, LayoutDashboard, LogOut, Moon, Search, Settings2, Sun, UserRound, WalletCards } from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/auth-session';
import { useTheme } from '../core/theme/ThemeProvider';

const groups = [
  { title: 'Visão Geral', links: [{ label: 'Dashboard', to: '/visao-geral', icon: LayoutDashboard }, { label: 'Carteiras', to: '/carteiras', icon: WalletCards }, { label: 'Ativos', to: '/acoes', icon: BarChart3 }] },
  { title: 'Operações', links: [{ label: 'Compras', to: '/compras', icon: CircleDollarSign }, { label: 'Vendas', to: '/vendas', icon: ArrowLeftRight }, { label: 'Histórico', to: '/historico', icon: History }, { label: 'Proventos', to: '/proventos', icon: Gift }] },
  { title: 'Gestão', links: [{ label: 'Corretoras', to: '/corretoras', icon: Landmark }, { label: 'Administração', to: '/admin', icon: Settings2 }, { label: 'Minha Conta', to: '/conta', icon: UserRound }] },
];

function UnavailableMarket({ code }: { code: string }) { return <span><b>{code}</b><strong>—</strong><i>Indisponível</i></span>; }

export function AppShell() {
  const { user, logout } = useAuth(); const { theme, toggleTheme } = useTheme(); const [navOpen, setNavOpen] = useState(() => window.localStorage.getItem('ci-nav-open') !== 'false'); const [profileOpen, setProfileOpen] = useState(false); const location = useLocation(); const dark = theme === 'dark';
  useEffect(() => { setProfileOpen(false); }, [location.pathname]);
  useEffect(() => { window.localStorage.setItem('ci-nav-open', String(navOpen)); }, [navOpen]);
  const changeTheme = (event: React.MouseEvent<HTMLButtonElement>) => { void toggleTheme(event); };
  const linkIsActive = (to: string) => location.pathname === to || (to === '/visao-geral' && location.pathname.startsWith('/dashboard')) || (to === '/admin' && location.pathname.startsWith('/admin'));
  return <div className={`wealth-shell ${dark ? 'theme-dark' : 'theme-light'}`} data-nav-open={navOpen}>
    <a className="skip-link" href="#main-content">Ir para o conteúdo</a>
    <header className="wealth-header"><div className="header-brand"><span className="brand-bars" aria-hidden="true"><i/><i/><i/></span><span><strong>Carteira<span>Investimento</span></strong><small>Premium Wealth 3.0</small></span></div><button className="rail-collapse" onClick={() => setNavOpen(value => !value)} aria-label={navOpen ? 'Recolher navegação' : 'Abrir navegação'}><ChevronLeft size={17}/></button><label className="wealth-search"><Search size={18}/><input aria-label="Buscar ativo, carteira ou corretora" placeholder="Buscar ativo, carteira, corretora..."/><kbd>Ctrl K</kbd></label><div className="wealth-markets" aria-label="Indicadores de mercado"><UnavailableMarket code="IBOV"/><UnavailableMarket code="USD"/><UnavailableMarket code="CDI"/></div><button className="header-icon" aria-label="Notificações"><Bell size={19}/><sup>•</sup></button><div className="profile-wrap"><button className="wealth-profile" onClick={() => setProfileOpen(value => !value)} aria-expanded={profileOpen}><span className="avatar">{user?.nome?.split(' ').map(value => value[0]).slice(0,2).join('') ?? 'CI'}</span><span><strong>{user?.nome ?? 'Usuário'}</strong><small>{user?.perfil === 'ADMIN' ? 'Administrador' : 'Investidor'}</small></span><ChevronDown size={15}/></button>{profileOpen && <div className="profile-menu"><button onClick={() => void logout()}><LogOut size={14}/> Sair</button></div>}</div><button className="header-icon theme-switch" onClick={changeTheme} aria-label={`Alternar para tema ${dark ? 'claro' : 'escuro'}`} title={`Tema ${dark ? 'escuro' : 'claro'}`}>{dark ? <Sun size={17}/> : <Moon size={17}/>}</button></header>
    <aside className="wealth-rail" aria-label="Navegação rápida"><NavLink className={({ isActive }) => isActive ? 'rail-active' : ''} to="/visao-geral" aria-label="Dashboard"><LayoutDashboard size={19}/></NavLink><NavLink className={({ isActive }) => isActive ? 'rail-active' : ''} to="/carteiras" aria-label="Carteiras"><WalletCards size={19}/></NavLink><NavLink className={({ isActive }) => isActive ? 'rail-active' : ''} to="/acoes" aria-label="Ativos"><BarChart3 size={19}/></NavLink><NavLink className={({ isActive }) => isActive ? 'rail-active' : ''} to="/vendas" aria-label="Vendas"><ArrowLeftRight size={19}/></NavLink><NavLink className={({ isActive }) => isActive ? 'rail-active' : ''} to="/corretoras" aria-label="Corretoras"><Landmark size={19}/></NavLink></aside>
{navOpen && <nav className="wealth-nav" aria-label="Menu principal">{groups.map(group => <section key={group.title} className="nav-group"><h2><span className="nav-heading-icon" aria-hidden="true">{group.title === groups[0].title ? <BarChart3 size={16}/> : group.title === groups[1].title ? <ArrowLeftRight size={16}/> : <Landmark size={16}/>}</span>{group.title}</h2>{group.links.map(({ label, to, icon: Icon }) => <NavLink key={label} to={to} end={to === '/visao-geral'} className={() => linkIsActive(to) ? 'active' : ''}><Icon size={15}/><span>{label}</span></NavLink>)}</section>)}</nav>}
    <main id="main-content" className="wealth-main"><div className="page-container"><Outlet/></div></main>
  </div>;
}
