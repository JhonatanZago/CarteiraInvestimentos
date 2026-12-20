import { apiRequest } from './api-client';
import type { Acao, AdminUser, Carteira, CarteiraRequest, Corretora, HistoricoCotacao, PageResponse, Posicao, PosicaoRequest, Venda, VendaRequest } from './models';

const page = <T>(path:string) => apiRequest<PageResponse<T>>(path);
export const resourcesApi = {
  wallets: () => page<Carteira>('/carteiras?page=0&size=100'),
  createWallet: (body:CarteiraRequest) => apiRequest<Carteira>('/carteiras',{method:'POST',body:JSON.stringify(body)}),
  updateWallet: (id:number, body:CarteiraRequest) => apiRequest<Carteira>(`/carteiras/${id}`,{method:'PUT',body:JSON.stringify(body)}),
  deleteWallet: (id:number) => apiRequest<void>(`/carteiras/${id}`,{method:'DELETE'}),
  positions: (id:number) => apiRequest<Posicao[]>(`/carteiras/${id}/posicoes`),
  createPosition: (id:number, body:PosicaoRequest) => apiRequest<Posicao>(`/carteiras/${id}/posicoes`,{method:'POST',body:JSON.stringify(body)}),
  updatePosition: (wallet:number,id:number,body:PosicaoRequest) => apiRequest<Posicao>(`/carteiras/${wallet}/posicoes/${id}`,{method:'PUT',body:JSON.stringify(body)}),
  deletePosition: (wallet:number,id:number) => apiRequest<void>(`/carteiras/${wallet}/posicoes/${id}`,{method:'DELETE'}),
  assets: () => page<Acao>('/acoes?page=0&size=100'),
  createAsset: (body: { ticker: string; countryCode: string }) => apiRequest<Acao>('/acoes', { method: 'POST', body: JSON.stringify(body) }),
  deleteAsset: (id: number) => apiRequest<void>(`/acoes/${id}`, { method: 'DELETE' }),
  revalidateAsset: (id: number) => apiRequest<Acao>(`/acoes/${id}/revalidacao`, { method: 'POST', body: '{}' }),
  assetHistory: (id:number) => apiRequest<HistoricoCotacao[]>(`/acoes/${id}/historico`),
  refreshAsset: (id:number) => apiRequest<Acao>(`/acoes/${id}/atualizacao-cotacao`,{method:'POST',body:'{}'}),
  brokers: () => page<Corretora>('/corretoras?page=0&size=100'),
  createBroker: (body: unknown) => apiRequest<Corretora>('/corretoras', { method: 'POST', body: JSON.stringify(body) }),
  revalidateBroker: (id: number) => apiRequest<Corretora>(`/corretoras/${id}/revalidacao-empresarial`, { method: 'POST', body: '{}' }),
  deleteBroker: (id: number) => apiRequest<void>(`/corretoras/${id}`, { method: 'DELETE' }),
  sales: (id:number) => apiRequest<Venda[]>(`/carteiras/${id}/vendas`),
  sell: (id:number,body:VendaRequest) => apiRequest<Venda>(`/carteiras/${id}/vendas`,{method:'POST',body:JSON.stringify(body)}),
  users: () => apiRequest<AdminUser[]>('/admin/usuarios'),
  createUser: (body: unknown) => apiRequest<AdminUser>('/admin/usuarios', { method: 'POST', body: JSON.stringify(body) }),
  updateUser: (id: number, body: unknown) => apiRequest<AdminUser>(`/admin/usuarios/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  changeUserPassword: (id: number, body: unknown) => apiRequest<void>(`/admin/usuarios/${id}/senha`, { method: 'PUT', body: JSON.stringify(body) }),
  setUserStatus: (id:number,ativo:boolean) => apiRequest<AdminUser>(`/admin/usuarios/${id}/status`,{method:'PATCH',body:JSON.stringify({ativo})}),
};
