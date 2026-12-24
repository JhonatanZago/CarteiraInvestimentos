import type { ReactNode } from 'react';
import { useState } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { MetricTrend, formatFinancialValue, formatPercentage } from './financial';

export type ChartState = 'ready' | 'loading' | 'empty' | 'unavailable' | 'error';
export type ChartPoint = { label: string; value: number; date?: string };
export type BenchmarkPoint = { label: string; carteira: number; cdi?: number; ibov?: number };
export type AllocationPoint = { name: string; value: number; color?: string };

const palette = ['var(--chart-line)', 'var(--accent)', 'var(--positive)', 'var(--info)', 'var(--negative)', 'var(--warning)'];

export function ChartContainer({ title, description, value, change, state = 'ready', children, controls, className = '' }: { title: string; description?: string; value?: string; change?: string; state?: ChartState; children?: ReactNode; controls?: ReactNode; className?: string }) {
  const stateLabel = { ready: '', loading: 'Carregando gráfico…', empty: 'Sem registros para este período', unavailable: 'Dados indisponíveis', error: 'Não foi possível carregar o gráfico' }[state];
  return <section className={`sapphire-chart-card ${className}`.trim()} aria-label={title}>
    <header className="sapphire-chart-card__header"><div><span className="sapphire-chart-card__eyebrow">Demonstração dev-only</span><h3>{title}</h3>{description && <p>{description}</p>}</div><div className="sapphire-chart-card__summary">{value && <strong>{value}</strong>}{change && <span>{change}</span>}</div></header>
    {controls && <div className="sapphire-chart-card__controls">{controls}</div>}
    <div className={`sapphire-chart-card__body sapphire-chart-card__body--${state}`}>{state === 'ready' ? children : <div className="sapphire-chart-state" role={state === 'error' ? 'alert' : 'status'}><strong>{stateLabel}</strong><span>Estado demonstrativo, sem dados produtivos.</span></div>}</div>
  </section>;
}

const moneyTick = (value: number) => `R$ ${(value / 1000).toFixed(0)}k`;
const percentTick = (value: number) => `${value}%`;

export function PortfolioEvolutionChart({ periods }: { periods: Record<string, ChartPoint[]> }) {
  const keys = Object.keys(periods); const [period, setPeriod] = useState(keys[0] ?? '1M'); const data = periods[period] ?? [];
  return <ChartContainer title="Evolução patrimonial" description="Linha e área com tooltip por ponto" value={formatFinancialValue(data.at(-1)?.value)} controls={<div className="sapphire-chart-periods" role="group" aria-label="Período da evolução">{keys.map(key => <button type="button" key={key} className={period === key ? 'active' : ''} aria-pressed={period === key} onClick={() => setPeriod(key)}>{key}</button>)}</div>}>
    <ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: 4 }}><defs><linearGradient id="portfolio-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-line)" stopOpacity={.46}/><stop offset="100%" stopColor="var(--chart-line)" stopOpacity={.03}/></linearGradient></defs><CartesianGrid stroke="var(--chart-grid)" vertical={false}/><XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false}/><YAxis tickFormatter={moneyTick} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false}/><Tooltip contentStyle={{ background: 'var(--tooltip)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text-primary)' }} formatter={(value) => [formatFinancialValue(Number(value)), 'Patrimônio']}/><Area type="linear" dataKey="value" stroke="var(--chart-line)" strokeWidth={2.5} fill="url(#portfolio-fill)" activeDot={{ r: 5 }}/></AreaChart></ResponsiveContainer>
  </ChartContainer>;
}

export function BenchmarkChart({ data }: { data: BenchmarkPoint[] }) {
  const [visible, setVisible] = useState({ carteira: true, cdi: true, ibov: true });
  const series = [{ key: 'carteira', label: 'Carteira', color: 'var(--chart-line)' }, { key: 'cdi', label: 'CDI', color: 'var(--positive)' }, { key: 'ibov', label: 'IBOVESPA', color: 'var(--accent)' }] as const;
  return <ChartContainer title="Rentabilidade comparativa" description="Séries demonstrativas em percentual" value={formatPercentage(data.at(-1)?.carteira)} controls={<div className="sapphire-chart-legend" role="group" aria-label="Séries do benchmark">{series.map(item => <button type="button" key={item.key} aria-pressed={visible[item.key]} className={!visible[item.key] ? 'muted' : ''} onClick={() => setVisible(current => ({ ...current, [item.key]: !current[item.key] }))}><i style={{ background: item.color }}/>{item.label}</button>)}</div>}>
    <ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: 4 }}><CartesianGrid stroke="var(--chart-grid)" vertical={false}/><XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false}/><YAxis tickFormatter={percentTick} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false}/><ReferenceLine y={0} stroke="var(--border)"/><Tooltip contentStyle={{ background: 'var(--tooltip)', border: '1px solid var(--border)', borderRadius: 10 }} formatter={(value) => [formatPercentage(Number(value))]}/>{series.map(item => visible[item.key] && <Line key={item.key} type="linear" dataKey={item.key} name={item.label} stroke={item.color} strokeWidth={item.key === 'carteira' ? 2.5 : 1.8} dot={false} activeDot={{ r: 4 }}/>)}</LineChart></ResponsiveContainer>
  </ChartContainer>;
}

export function DonutChart({ data, total }: { data: AllocationPoint[]; total: number }) {
  const [selected, setSelected] = useState<string | null>(null); const valid = data.filter(point => point.value > 0); const colors = valid.map((point, index) => point.color ?? palette[index % palette.length]);
  return <ChartContainer title="Distribuição patrimonial" description="Segmentos selecionáveis por categoria" value={formatFinancialValue(total)}><div className="sapphire-donut-layout"><div className="sapphire-donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={valid} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="82%" paddingAngle={3} onClick={entry => setSelected(entry.name ?? null)}>{valid.map((entry, index) => <Cell key={entry.name} fill={colors[index]} opacity={selected && selected !== entry.name ? .38 : 1}/>)}</Pie><Tooltip contentStyle={{ background: 'var(--tooltip)', border: '1px solid var(--border)', borderRadius: 10 }} formatter={(value) => [formatFinancialValue(Number(value)), 'Valor']}/></PieChart></ResponsiveContainer><strong>{formatFinancialValue(total)}<small>Total demonstrativo</small></strong></div><div className="sapphire-donut-legend">{valid.map((entry, index) => <button type="button" key={entry.name} className={selected === entry.name ? 'active' : ''} onClick={() => setSelected(entry.name)}><i style={{ background: colors[index] }}/><span>{entry.name}</span><b>{formatFinancialValue(entry.value)}</b></button>)}</div></div></ChartContainer>;
}

export function DivergingResultChart({ data }: { data: { label: string; value: number }[] }) {
  return <ChartContainer title="Lucros e prejuízos" description="Resultado realizado demonstrativo" value={formatFinancialValue(data.reduce((sum, item) => sum + item.value, 0))}><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: 4 }}><CartesianGrid stroke="var(--chart-grid)" vertical={false}/><XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false}/><YAxis tickFormatter={moneyTick} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false}/><ReferenceLine y={0} stroke="var(--border)"/><Tooltip contentStyle={{ background: 'var(--tooltip)', border: '1px solid var(--border)', borderRadius: 10 }} formatter={(value) => [formatFinancialValue(Number(value)), 'Resultado']}/><Bar dataKey="value" radius={[5, 5, 5, 5]}>{data.map(item => <Cell key={item.label} fill={item.value > 0 ? 'var(--positive)' : item.value < 0 ? 'var(--negative)' : 'var(--neutral)'}/>)}</Bar></BarChart></ResponsiveContainer></ChartContainer>;
}

export function DividendsChart({ data }: { data: { label: string; value: number }[] }) {
  return <ChartContainer title="Proventos mensais" description="Zero confirmado e ausência de registros permanecem distintos" value={formatFinancialValue(data.reduce((sum, item) => sum + item.value, 0))}><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: 4 }}><CartesianGrid stroke="var(--chart-grid)" vertical={false}/><XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false}/><YAxis tickFormatter={moneyTick} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false}/><Tooltip contentStyle={{ background: 'var(--tooltip)', border: '1px solid var(--border)', borderRadius: 10 }} formatter={(value) => [formatFinancialValue(Number(value)), 'Proventos']}/><Bar dataKey="value" fill="var(--chart-line)" radius={[5, 5, 0, 0]}/></BarChart></ResponsiveContainer></ChartContainer>;
}

export function QuoteHistoryChart({ ticker, currency, data }: { ticker: string; currency: string; data: ChartPoint[] }) {
  return <ChartContainer title={`Histórico de cotações · ${ticker}`} description={`Série demonstrativa em ${currency}`} value={formatFinancialValue(data.at(-1)?.value, currency)}><ResponsiveContainer width="100%" height="100%"><LineChart data={data} margin={{ top: 12, right: 12, bottom: 4, left: 4 }}><CartesianGrid stroke="var(--chart-grid)" vertical={false}/><XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false}/><YAxis tickFormatter={value => formatFinancialValue(Number(value), currency)} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false}/><Tooltip contentStyle={{ background: 'var(--tooltip)', border: '1px solid var(--border)', borderRadius: 10 }} formatter={(value) => [formatFinancialValue(Number(value), currency), 'Cotação']}/><Line type="linear" dataKey="value" stroke="var(--chart-line)" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }}/></LineChart></ResponsiveContainer></ChartContainer>;
}

export function ChartSpecialStates() {
  return <div className="sapphire-chart-special-grid"><ChartContainer title="Carregando" state="loading"/><ChartContainer title="Sem registros" state="empty"/><ChartContainer title="Indisponível" state="unavailable"/><ChartContainer title="Erro" state="error"/><ChartContainer title="Série única" value="R$ 42,00"><MetricTrend series={[42]} tone="neutral" label="Série única demonstrativa"/></ChartContainer><ChartContainer title="Série constante" value="R$ 8,00"><MetricTrend series={[8, 8, 8, 8]} tone="neutral" label="Série constante demonstrativa"/></ChartContainer></div>;
}
