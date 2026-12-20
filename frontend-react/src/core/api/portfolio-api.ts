import { apiRequest } from './api-client';
import type { Carteira, CurrencyAnalysis, DashboardCarteira, IncomeSummary, MarketIndicator, PageResponse, PortfolioEvolutionPoint, Venda } from './models';
export const portfolioApi = {
  list: () => apiRequest<PageResponse<Carteira>>('/carteiras?page=0&size=50'),
  dashboard: (id: number) => apiRequest<DashboardCarteira>(`/dashboard/carteiras/${id}`),
  indicators: () => apiRequest<MarketIndicator[]>('/mercado/indicadores'),
  evolution: (id: number) => apiRequest<PortfolioEvolutionPoint[]>(`/carteiras/${id}/evolucao`),
  income: (id: number) => apiRequest<IncomeSummary>(`/carteiras/${id}/proventos`),
  currencies: (id: number) => apiRequest<CurrencyAnalysis>(`/carteiras/${id}/analise-moedas`),
  sales: (id: number) => apiRequest<Venda[]>(`/carteiras/${id}/vendas`),
};
