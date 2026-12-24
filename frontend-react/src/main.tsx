import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { ThemeProvider } from './core/theme/ThemeProvider';
import './styles.css';
import './features/auth/auth.css';
import './styles/theme.css';
import './styles/refinement.css';
import './styles/dashboard-foundation.css';
import './styles/dashboard-materials.css';
import './styles/unified-sapphire.css';
import './styles/shell-unification.css';
import './styles/design-tokens.css';
import './styles/design-system-demo.css';
import './styles/financial-components.css';
import './styles/controls.css';
import './styles/tables.css';
import './styles/feedback.css';
import './styles/charts.css';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000 } } });

createRoot(document.getElementById('root')!).render(<StrictMode><QueryClientProvider client={queryClient}><ThemeProvider><BrowserRouter><App /></BrowserRouter></ThemeProvider></QueryClientProvider></StrictMode>);
