export interface AuthUser { id: number; nome: string; email: string; perfil: 'USER' | 'ADMIN'; }
export interface LoginRequest { email: string; senha: string; manterConectado: boolean; }
export interface RegisterRequest { nome: string; email: string; senha: string; confirmacaoSenha: string; }
export interface LoginResponse { accessToken: string; expiresInSeconds: number; usuario: AuthUser; }
export interface PageResponse<T> { content: T[]; page: number; size: number; totalElements: number; totalPages: number; }
export interface Carteira { id: number; nome: string; descricao?: string; dataCriacao: string; }
export interface Posicao { id: number; carteiraId: number; acaoId: number; corretoraId: number; quantidade: number; precoMedio: number; dataPrimeiraCompra: string; mercado: 'BRASIL' | 'EUA'; classificacaoAlocacao: 'ACOES_BRASIL' | 'ACOES_EXTERIOR'; ticker: string; nomeEmpresa: string; logoUrl?: string | null; cotacaoAtual: number | null; dataHoraCotacao: string | null; valorInvestido: number; valorAtual: number | null; resultado: number | null; rentabilidadePercentual: number | null; moeda?: string | null; }
export interface ComposicaoCarteira extends Omit<Posicao, 'id' | 'carteiraId' | 'corretoraId' | 'dataPrimeiraCompra'> { posicaoId: number; }
export interface DashboardCarteira { carteiraId: number; valorInvestido: number; valorAtual: number | null; resultado: number | null; rentabilidadePercentual: number | null; ultimaAtualizacao?: string; quantidadeAtivos: number; composicao: ComposicaoCarteira[]; }
export type InsightAvailability = 'AVAILABLE' | 'STALE' | 'UNAVAILABLE';
export interface MarketIndicator { codigo: string; descricao: string; valor: number | null; variacaoPercentual: number | null; referenciaEm: string | null; disponibilidade: InsightAvailability; }
export interface PortfolioEvolutionPoint { referenciaEm: string | null; valorInvestido: number; valorAtual: number; disponibilidade: InsightAvailability; timestamp?: string | null; }
export interface IncomeSummary { recebidosUltimosDozeMeses: number; proximosProventos: number | null; referenciaEm: string | null; disponibilidade: InsightAvailability; }
export interface Venda { id: number; carteiraId: number; posicaoId: number; ticker: string; nomeEmpresa: string; logoUrl?: string | null; quantidade: number; precoVenda: number; valorBruto: number; resultadoRealizado: number; moeda: string; dataVenda: string; }
export interface CurrencyAnalysis { exposicoes: Array<{ moeda: string; nome: string; valorOriginal: number; percentual: number | null }>; quantidadeEmLucro: number; quantidadeEmPrejuizo: number; quantidadeNeutra: number; resultadosPorMoeda: Array<{ moeda: string; resultado: number }>; moedaBase: string; mensagemCambio?: string | null; }
export interface ApiErrorResponse { message?: string; code?: string; fieldErrors?: Array<{ field: string; message: string }>; }
export interface Acao { id:number; ticker:string; nomeEmpresa:string; mercado:'BRASIL'|'EUA'; moeda:string; cotacaoAtual:number|null; dataHoraCotacao:string|null; logoUrl?:string|null; }
export interface Corretora { id:number; cnpj:string; razaoSocial:string; nomeFantasia?:string; email?:string; telefone?:string; website?:string; validadaMercadoFinanceiro:boolean; logoUrl?:string|null; }
export interface HistoricoCotacao { id:number; acaoId:number; valor:number; dataHoraCotacao:string; dataHoraRegistro:string; fonte:string; }
export interface CarteiraRequest { nome:string; descricao?:string; }
export interface PosicaoRequest { acaoId:number; corretoraId:number; quantidade:number; precoMedio:number; dataPrimeiraCompra:string; }
export interface VendaRequest { posicaoId:number; quantidade:number; precoVenda:number; taxas:number; dataVenda:string; moeda?:string; }
export interface AdminUser { id:number; nome:string; email:string; perfil:'USER'|'ADMIN'; ativo:boolean; }
