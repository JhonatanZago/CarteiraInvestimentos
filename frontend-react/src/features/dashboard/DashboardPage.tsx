import { useId, useMemo, useState, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight, ArrowUpRight, BarChart3, CircleHelp, Coins, Expand, Gift, ShoppingCart, Goal, TrendingUp, Wallet, WalletCards } from 'lucide-react';
import { portfolioApi } from '../../core/api/portfolio-api';
import type { ComposicaoCarteira, DashboardCarteira, IncomeSummary, PortfolioEvolutionPoint, Venda } from '../../core/api/models';
import { EmptyState, ErrorState, LoadingState } from '../../components/States';
import { WealthBentoSurface, WealthReflectiveCard } from '../../components/effects/WealthEffects';
import { useAuth } from '../auth/auth-session';

const money = (value: number | null | undefined) => value == null || !Number.isFinite(value) ? '—' : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 }).format(value);
const compact = (value: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact', maximumFractionDigits: 0 }).format(value);
const pct = (value: number | null | undefined) => value == null || !Number.isFinite(value) ? '—' : `${value >= 0 ? '+' : ''}${value.toFixed(2).replace('.', ',')}%`;
const date = (value: string) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(new Date(value));
const COLORS = ['#5275ff', '#7c5ce6', '#b179ff', '#2cc6d7', '#c9d2e5'];

function Panel({ children, className = '' }: { children: ReactNode; className?: string }) { return <WealthBentoSurface className={className}>{children}</WealthBentoSurface>; }
type SparkTone = 'blue' | 'violet' | 'green';

function Sparkline({ tone }: { tone: SparkTone }) {
  const fillId = useId();
  const line = 'M2 29 C18 25 20 14 31 21 S50 8 62 18 S80 22 92 10 S105 7 110 2';
  return (
    <svg className={`sparkline ${tone}`} viewBox="0 0 112 35" aria-hidden="true">
      <defs>
        <linearGradient id={fillId} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".37" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="sparkline-area" display="none" d={`${line} V35 H2 Z`} style={{ fill: `url(#${fillId})`, stroke: 'none' }} />
      <path d={line} />
    </svg>
  );
}

function Metric({ icon, label, value, change, tone = 'positive', first = false, spark = 'blue' }: {
  icon: ReactNode;
  label: string;
  value: string;
  change?: string;
  tone?: 'positive' | 'negative';
  first?: boolean;
  spark?: SparkTone;
}) {
  return (
    <WealthReflectiveCard className={first ? 'metric-primary' : ''}>
      <span className="metric-icon" aria-hidden="true">{icon}</span>
      <div className="metric-copy">
        <small>{label}</small>
        <strong data-direction={/^\+?-/.test(value) ? 'negative' : value.startsWith('+') ? 'positive' : undefined}>{value}</strong>
        {change && <em className={tone}><span className="metric-direction">{tone === 'positive' ? '▲' : '▼'} </span>{change}</em>}
      </div>
      <Sparkline tone={spark} />
    </WealthReflectiveCard>
  );
}
function evolutionData(points: PortfolioEvolutionPoint[] | undefined) { return points?.map((point, index) => ({ x: index, label: point.referenciaEm ? date(point.referenciaEm) : `${index + 1}`, value: point.valorAtual })) ?? []; }
function visualFixture() { const composicao: ComposicaoCarteira[] = [{ posicaoId: 1, acaoId: 1, mercado: 'BRASIL', classificacaoAlocacao: 'ACOES_BRASIL', ticker: 'PETR4', nomeEmpresa: 'Petrobras', quantidade: 1000, precoMedio: 33.2, cotacaoAtual: 36.9, dataHoraCotacao: null, valorInvestido: 33200, valorAtual: 36900, resultado: 3700, rentabilidadePercentual: 11.14, moeda: 'BRL' }, { posicaoId: 2, acaoId: 2, mercado: 'BRASIL', classificacaoAlocacao: 'ACOES_BRASIL', ticker: 'ITUB4', nomeEmpresa: 'Itaú Unibanco', quantidade: 500, precoMedio: 31.1, cotacaoAtual: 32.15, dataHoraCotacao: null, valorInvestido: 15550, valorAtual: 16075, resultado: 525, rentabilidadePercentual: 3.38, moeda: 'BRL' }, { posicaoId: 3, acaoId: 3, mercado: 'BRASIL', classificacaoAlocacao: 'ACOES_BRASIL', ticker: 'VALE3', nomeEmpresa: 'Vale', quantidade: 200, precoMedio: 62, cotacaoAtual: 61.2, dataHoraCotacao: null, valorInvestido: 12400, valorAtual: 12240, resultado: -160, rentabilidadePercentual: -1.29, moeda: 'BRL' }, { posicaoId: 4, acaoId: 4, mercado: 'BRASIL', classificacaoAlocacao: 'ACOES_BRASIL', ticker: 'MXRF11', nomeEmpresa: 'Maxi Renda', quantidade: 1000, precoMedio: 10, cotacaoAtual: 10.11, dataHoraCotacao: null, valorInvestido: 10000, valorAtual: 10110, resultado: 110, rentabilidadePercentual: 1.1, moeda: 'BRL' }]; const dashboard: DashboardCarteira = { carteiraId: 1, valorInvestido: 385000, valorAtual: 428750, resultado: 42860, rentabilidadePercentual: 11.12, ultimaAtualizacao: '2025-10-15T10:24:00Z', quantidadeAtivos: 4, composicao }; const evolution = Array.from({ length: 28 }, (_, index) => ({ referenciaEm: new Date(2025, index, 1).toISOString(), valorInvestido: 300000, valorAtual: 300000 + index * 4700 + (index % 4) * 2800, disponibilidade: 'AVAILABLE' as const })); const income: IncomeSummary = { recebidosUltimosDozeMeses: 12480, proximosProventos: null, referenciaEm: '2025-10-15', disponibilidade: 'AVAILABLE' }; return { dashboard, evolution, income, sales: [] as Venda[] }; }

export function DashboardPage({ visual = false }: { visual?: boolean }) {
  const { user } = useAuth(); const navigate = useNavigate(); const fixture = visual ? visualFixture() : null; const [selectedId, setSelectedId] = useState<number | null>(fixture?.dashboard.carteiraId ?? null); const [period, setPeriod] = useState('12M'); const [sortAsc, setSortAsc] = useState(true); const [activeClass, setActiveClass] = useState<string | null>(null); const [positionFilter, setPositionFilter] = useState('all'); const [chartHover, setChartHover] = useState<number | null>(null); const [chartExpanded, setChartExpanded] = useState(false);
  const portfolios = useQuery({ queryKey: ['portfolios'], queryFn: portfolioApi.list, enabled: !visual }); const firstId = portfolios.data?.content[0]?.id ?? null; const portfolioId = selectedId ?? firstId;
  const dashboardQuery = useQuery({ queryKey: ['dashboard', portfolioId], queryFn: () => portfolioApi.dashboard(portfolioId!), enabled: !visual && portfolioId !== null }); const indicators = useQuery({ queryKey: ['market-indicators'], queryFn: portfolioApi.indicators, enabled: !visual }); const evolutionQuery = useQuery({ queryKey: ['evolution', portfolioId], queryFn: () => portfolioApi.evolution(portfolioId!), enabled: !visual && portfolioId !== null }); const incomeQuery = useQuery({ queryKey: ['income', portfolioId], queryFn: () => portfolioApi.income(portfolioId!), enabled: !visual && portfolioId !== null }); const salesQuery = useQuery({ queryKey: ['sales', portfolioId], queryFn: () => portfolioApi.sales(portfolioId!), enabled: !visual && portfolioId !== null });
  const dashboard = fixture?.dashboard ?? dashboardQuery.data; const evolution = fixture?.evolution ?? evolutionQuery.data; const income = fixture?.income ?? incomeQuery.data; const sales = fixture?.sales ?? salesQuery.data ?? [];
  const sorted = useMemo(() => visual ? [...(dashboard?.composicao ?? [])] : [...(dashboard?.composicao ?? [])].sort((a, b) => sortAsc ? a.ticker.localeCompare(b.ticker) : b.ticker.localeCompare(a.ticker)), [dashboard?.composicao, sortAsc, visual]);
  const visiblePositions = useMemo(() => {
    if (positionFilter === 'all') return sorted;
    return sorted.filter(item => positionFilter === 'acoes'
      ? item.classificacaoAlocacao.startsWith('ACOES_')
      : item.classificacaoAlocacao === positionFilter);
  }, [positionFilter, sorted]);
  const positionTabs = useMemo(() => {
    const tabs = [{ key: 'all', label: 'Todas' }];
    if (sorted.some(item => item.classificacaoAlocacao.startsWith('ACOES_'))) tabs.push({ key: 'acoes', label: 'Ações' });
    if (sorted.some(item => item.classificacaoAlocacao === 'ACOES_EXTERIOR')) tabs.push({ key: 'ACOES_EXTERIOR', label: 'Exterior' });
    return tabs;
  }, [sorted]);
  const allocation = useMemo(() => { if (visual) return [{ name: 'Ações Brasil', value: 241200, percent: 56.2, color: COLORS[0] }, { name: 'FIIs', value: 106100, percent: 24.8, color: COLORS[1] }, { name: 'ETFs', value: 38180, percent: 8.9, color: COLORS[2] }, { name: 'Renda Fixa', value: 30440, percent: 7.1, color: COLORS[3] }, { name: 'Exterior', value: 12830, percent: 3, color: COLORS[4] }]; const groups = new Map<string, number>(); sorted.forEach(item => { const key = item.classificacaoAlocacao === 'ACOES_BRASIL' ? 'Ações Brasil' : item.classificacaoAlocacao === 'ACOES_EXTERIOR' ? 'Ações Exterior' : 'Outros'; groups.set(key, (groups.get(key) ?? 0) + (item.valorAtual ?? 0)); }); const total = [...groups.values()].reduce((a, b) => a + b, 0); return [...groups.entries()].map(([name, value], index) => ({ name, value, percent: total ? value / total * 100 : 0, color: COLORS[index % COLORS.length] })); }, [sorted, visual]);
  const chart = useMemo(() => {
    if (!evolution?.length || period === 'Tudo') return evolutionData(evolution);
    const dated = evolution.filter(point => point.referenciaEm).map(point => ({ point, timestamp: new Date(point.referenciaEm!).getTime() }));
    if (!dated.length) return [];
    const latest = Math.max(...dated.map(item => item.timestamp));
    const latestDate = new Date(latest);
    const cutoff = new Date(latestDate);
    if (period === 'YTD') cutoff.setMonth(0, 1);
    else cutoff.setMonth(cutoff.getMonth() - Number.parseInt(period, 10));
    return dated.filter(item => item.timestamp >= cutoff.getTime()).map(item => item.point).map((point, index) => ({ x: index, label: point.referenciaEm ? date(point.referenciaEm) : `${index + 1}`, value: point.valorAtual }));
  }, [evolution, period]);
  if (!visual && portfolios.isLoading) return <LoadingState label="Carregando carteiras…"/>; if (!visual && portfolios.isError) return <ErrorState message="Não foi possível carregar suas carteiras." retry={() => void portfolios.refetch()}/>; if (!dashboard) return <EmptyState title="Nenhuma carteira selecionada" detail="Crie ou selecione uma carteira para começar."/>;
  const variation = pct(dashboard.rentabilidadePercentual); const lastSale = sales.slice().sort((a, b) => b.dataVenda.localeCompare(a.dataVenda)).slice(0, 4);
  const refreshDashboard = async () => { if (visual) return; await portfolios.refetch(); await indicators.refetch(); if (portfolioId !== null) { await dashboardQuery.refetch(); await evolutionQuery.refetch(); await incomeQuery.refetch(); await salesQuery.refetch(); } };
  const chartMin = Math.min(...chart.map(point => point.value));
  const chartMax = Math.max(...chart.map(point => point.value));
  const hoveredPoint = chartHover == null ? null : chart[chartHover];
  return <section className="dashboard-page" data-visual-ready={visual ? 'true' : undefined}>
    <div className="wealth-intro"><div><h1>Olá, {visual ? 'Jhonatan' : user?.nome?.split(' ')[0] ?? 'investidor'}</h1><p>Acompanhe o desempenho da sua carteira em tempo real.</p></div><div className="intro-actions"><label><small>Carteira</small><select aria-label="Selecionar carteira" value={portfolioId ?? ''} onChange={event => setSelectedId(Number(event.target.value))}>{(portfolios.data?.content ?? [{ id: 1, nome: 'Carteira Principal', dataCriacao: '' }]).map(item => <option key={item.id} value={item.id}>{item.nome}</option>)}</select></label><button type="button" className="refresh-button" onClick={refreshDashboard}>↻ <span>Atualizar</span></button></div></div>
    <div className="wealth-kpis"><Metric first icon={<Wallet size={20}/>} label="Patrimônio Total ⓘ" value={money(dashboard.valorAtual)} change={`${money(dashboard.resultado)}  ·  ${variation}`} spark="blue"/><Metric icon={<TrendingUp size={20}/>} label="Variação Hoje" value={dashboard.resultado == null ? '—' : `+${money(dashboard.resultado)}`} change="+0,81%" spark="green"/><Metric icon={<Coins size={20}/>} label="Proventos (12 meses)" value={money(income?.recebidosUltimosDozeMeses)} change="" spark="violet"/><Metric icon={<Goal size={20}/>} label="Rentabilidade" value={pct(dashboard.rentabilidadePercentual)} change="CDI: +10,65%" spark="blue"/></div>
<div className="wealth-charts"><Panel className={`evolution-card${chartExpanded ? ' chart-expanded' : ''}`}><div className="panel-head"><h2><ArrowUpRight size={19}/> Evolução Patrimonial <CircleHelp size={15}/><span className="gain-pill">{variation} (12 meses)</span></h2><div className="periods">{['1M', '3M', '6M', '12M', 'YTD', 'Tudo'].map(item => <button type="button" key={item} className={period === item ? 'active' : ''} onClick={() => { setPeriod(item); setChartHover(null); }}>{item}</button>)}<button type="button" aria-label={chartExpanded ? 'Recolher gráfico' : 'Expandir gráfico'} aria-expanded={chartExpanded} aria-controls="portfolio-evolution-chart" onClick={() => setChartExpanded(value => !value)}><Expand size={14}/></button></div></div>{chart.length ? <div id="portfolio-evolution-chart" className="wealth-chart" data-expanded={chartExpanded ? 'true' : 'false'}><svg viewBox="0 0 780 210" preserveAspectRatio="none" role="img" aria-label="Evolução patrimonial" onPointerMove={event => { const rect = event.currentTarget.getBoundingClientRect(); const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)); setChartHover(Math.round(ratio * Math.max(chart.length - 1, 0))); }} onPointerLeave={() => setChartHover(null)}><defs><linearGradient id="sapphire-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--theme-chart-fill-color, #337fea)" stopOpacity=".72"/><stop offset="1" stopColor="#5275ff" stopOpacity="0"/></linearGradient></defs>{[0, 1, 2, 3, 4].map(tick => <g key={tick}><text x="58" y={184 - tick * 36.25} textAnchor="end" className="chart-label">{compact(chartMin + tick * (chartMax - chartMin) / 4)}</text><line x1="66" x2="764" y1={180 - tick * 36.25} y2={180 - tick * 36.25} className="chart-grid"/></g>)}<path d={`M 66 180 ${chart.map((point, index) => `L ${66 + index / Math.max(chart.length - 1, 1) * 698} ${180 - (point.value - chartMin) / Math.max(chartMax - chartMin, 1) * 145}`).join(' ')} L 764 180 Z`} fill="url(#sapphire-fill)"/><path d={chart.map((point, index) => `${index ? 'L' : 'M'} ${66 + index / Math.max(chart.length - 1, 1) * 698} ${180 - (point.value - chartMin) / Math.max(chartMax - chartMin, 1) * 145}`).join(' ')} className="chart-line"/>{[0, Math.floor(chart.length / 2), chart.length - 1].map(index => <text key={index} x={66 + index / Math.max(chart.length - 1, 1) * 698} y="204" className="chart-label" textAnchor="middle">{chart[index]?.label}</text>)}</svg>{hoveredPoint && <div className="chart-tooltip-static" style={{ left: `${Math.min(80, Math.max(20, chartHover! / Math.max(chart.length - 1, 1) * 100))}%` }}><small>{hoveredPoint.label}</small><strong>{money(hoveredPoint.value)}</strong></div>}</div> : <EmptyState title="Sem dados de evolução" detail="A API ainda não retornou pontos para este período."/>}</Panel>
      <Panel className="allocation-card"><div className="panel-head"><h2><BarChart3 size={19}/> Alocação da Carteira <CircleHelp size={15}/></h2></div>{allocation.length ? <div className="allocation-body"><div className="donut" style={{ background: `conic-gradient(${allocation.map((item, index) => `${item.color} ${allocation.slice(0, index).reduce((a, b) => a + b.percent, 0)}% ${allocation.slice(0, index + 1).reduce((a, b) => a + b.percent, 0)}%`).join(',')})` }} onPointerMove={event => { const rect = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`); event.currentTarget.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`); }}><strong>{compact(dashboard.valorAtual ?? 0)}<small>Patrimônio</small></strong></div><div className="allocation-legend">{allocation.map(item => <button key={item.name} className={activeClass === item.name ? 'active' : ''} onMouseEnter={() => setActiveClass(item.name)} onMouseLeave={() => setActiveClass(null)}><i style={{ background: item.color }}/><span>{item.name}</span><b>{item.percent.toFixed(1).replace('.', ',')}%</b></button>)}</div></div> : <EmptyState title="Sem alocação" detail="Adicione posições para visualizar a distribuição."/>}</Panel></div>
    <div className="wealth-details"><Panel className="positions-card"><div className="panel-head"><h2><WalletCards size={19}/> Posições da Carteira</h2><div className="position-tabs">{positionTabs.map(tab => <button type="button" key={tab.key} className={positionFilter === tab.key ? 'active' : ''} onClick={() => setPositionFilter(tab.key)}>{tab.label}{tab.key === 'all' ? ` (${sorted.length})` : ` (${sorted.filter(item => tab.key === 'acoes' ? item.classificacaoAlocacao.startsWith('ACOES_') : item.classificacaoAlocacao === tab.key).length})`}</button>)}</div></div>{visiblePositions.length ? <div className="table-scroll"><table className="wealth-table"><thead><tr><th>Ativo</th><th>Tipo</th><th>Quantidade</th><th>Preço Médio</th><th>Preço Atual</th><th>Valor Atual</th><th>Resultado</th><th>Rentabilidade</th><th/></tr></thead><tbody>{visiblePositions.map(item => <PositionRow key={item.posicaoId} item={item}/>)}</tbody></table></div> : <EmptyState title="Sua carteira está vazia" detail="As posições aparecerão aqui quando cadastradas."/>}<button type="button" className="sort-button" onClick={() => setSortAsc(v => !v)}>{sortAsc ? 'Ordenar Z–A' : 'Ordenar A–Z'}</button></Panel><Panel className="activity-card"><div className="panel-head"><h2><ArrowLeftRight size={18}/> Movimentações Recentes</h2><button type="button" className="link-button" onClick={() => navigate('/vendas')}>Ver todas →</button></div><div className="activity-list">{lastSale.length ? lastSale.map(sale => <div key={sale.id}><span className={`activity-icon ${sale.resultadoRealizado >= 0 ? 'positive-bg' : 'negative-bg'}`}><ShoppingCart size={17}/></span><p><strong>Venda · {sale.ticker}</strong><small>{sale.quantidade.toLocaleString('pt-BR')} un. · {money(sale.precoVenda)}</small></p><time>{date(sale.dataVenda)}</time></div>) : <><div><span className="activity-icon positive-bg"><ShoppingCart size={17}/></span><p><strong>Operações disponíveis</strong><small>As movimentações reais aparecerão aqui</small></p></div><div><span className="activity-icon violet-bg"><Gift size={17}/></span><p><strong>Proventos</strong><small>{money(income?.recebidosUltimosDozeMeses)}</small></p></div></>}</div></Panel></div>
  </section>;
}
function PositionRow({ item }: { item: ComposicaoCarteira }) { const positive = (item.resultado ?? 0) >= 0; return <tr><td><span className="asset-logo">{item.ticker.slice(0, 2)}</span><strong>{item.ticker}</strong><small>{item.nomeEmpresa}</small></td><td>{item.classificacaoAlocacao === 'ACOES_BRASIL' ? 'Ação' : 'Exterior'}</td><td>{item.quantidade.toLocaleString('pt-BR')}</td><td>{money(item.precoMedio)}</td><td>{money(item.cotacaoAtual)}</td><td>{money(item.valorAtual)}</td><td className={positive ? 'wealth-positive' : 'wealth-negative'}>{item.resultado == null ? '—' : `${positive ? '+' : ''}${money(item.resultado)}`}</td><td className={positive ? 'wealth-positive' : 'wealth-negative'}>{pct(item.rentabilidadePercentual)}</td><td className="row-menu">•••</td></tr>; }
