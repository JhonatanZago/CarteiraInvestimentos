import type { ReactNode } from 'react';

export type FinancialTone = 'positive' | 'negative' | 'neutral' | 'primary';
export type FinancialState = 'normal' | 'loading' | 'error' | 'unavailable' | 'empty';
export type FinancialValueFormat = 'currency' | 'percentage' | 'number';

export function formatFinancialValue(value: number | null | undefined, currency = 'BRL') {
  if (value == null || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency, maximumFractionDigits: 2 }).format(value);
}

export function formatPercentage(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return '—';
  return `${value > 0 ? '+' : ''}${value.toFixed(2).replace('.', ',')}%`;
}

export function FinancialValue({ value, currency = 'BRL', unavailable = false, tone, format = 'currency' }: { value: number | null | undefined; currency?: string; unavailable?: boolean; tone?: FinancialTone; format?: FinancialValueFormat }) {
  const resolvedTone = unavailable || value == null ? 'neutral' : tone ?? 'primary';
  const formatted = format === 'percentage' ? formatPercentage(value) : format === 'number' ? value == null || !Number.isFinite(value) ? '—' : new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 }).format(value) : formatFinancialValue(value, currency);
  return <span className={`financial-${resolvedTone} financial-value`}>{unavailable ? 'Indisponível' : formatted}</span>;
}

export function FinancialChange({ value, mode = 'percentage', tone }: { value: number | null | undefined; mode?: 'percentage' | 'currency'; tone?: FinancialTone }) {
  const resolvedTone = tone && tone !== 'primary' ? tone : value == null || value === 0 ? 'neutral' : value > 0 ? 'positive' : 'negative';
  const formatted = value == null ? '—' : mode === 'percentage' ? formatPercentage(value) : formatFinancialValue(value);
  return <span className={`financial-change financial-${resolvedTone}`} aria-label={`Variação ${resolvedTone}`}>{formatted}</span>;
}

export function MetricTrend({ series, tone = 'neutral', label = 'Tendência' }: { series?: number[] | null; tone?: FinancialTone; label?: string }) {
  if (!series?.length) return <span className="metric-trend metric-trend--empty" aria-label={series === null ? 'Tendência indisponível' : 'Sem série temporal'}>—</span>;
  const min = Math.min(...series); const max = Math.max(...series); const range = Math.max(max - min, 1); const width = 112; const height = 34;
  const coordinates = series.map((point, index) => [(index / Math.max(series.length - 1, 1)) * width, height - ((point - min) / range) * 28 - 3] as const);
  const points = coordinates.map(([x, y]) => `${x},${y}`).join(' ');
  const area = series.length > 1 ? `${points} ${width},${height} 0,${height}` : '';
  return <svg className={`metric-trend metric-trend--${tone}`} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>{area && <polygon className="metric-trend__fill" points={area}/>}<polyline points={points} fill="none" vectorEffect="non-scaling-stroke" />{series.length === 1 && <circle className="metric-trend__point" cx={coordinates[0][0]} cy={coordinates[0][1]} r="3"/>}</svg>;
}

function stateLabel(state: FinancialState) { return ({ loading: 'Carregando…', error: 'Não foi possível carregar', unavailable: 'Indisponível', empty: 'Sem dados', normal: '' })[state]; }

export function CardHeader({ eyebrow, title, icon }: { eyebrow?: string; title: string; icon?: ReactNode }) {
  return <header className="financial-card__header">{icon && <span className="financial-card__icon" aria-hidden="true">{icon}</span>}<div>{eyebrow && <span className="financial-card__eyebrow">{eyebrow}</span>}<h3>{title}</h3></div></header>;
}
export function CardContent({ children }: { children: ReactNode }) { return <div className="financial-card__content">{children}</div>; }
export function CardFooter({ children }: { children: ReactNode }) { return <footer className="financial-card__footer">{children}</footer>; }

export function GlassCard({ children, variant = 'default', state = 'normal', className = '' }: { children: ReactNode; variant?: 'default' | 'elevated' | 'interactive' | 'featured'; state?: FinancialState; className?: string }) {
  return <article className={`financial-card sapphire-glass sapphire-glass--${variant} financial-card--${state} ${className}`.trim()} aria-busy={state === 'loading'}>{state !== 'normal' && <div className="financial-card__state">{stateLabel(state)}</div>}{children}</article>;
}

export function MetricCard({ label, value, currency = 'BRL', format = 'currency', change, description, tone, trend, icon, state = 'normal', variant = 'default' }: { label: string; value: number | null | undefined; currency?: string; format?: FinancialValueFormat; change?: number | null; description?: string; tone?: FinancialTone; trend?: number[] | null; icon?: ReactNode; state?: FinancialState; variant?: 'default' | 'elevated' | 'interactive' | 'featured' }) {
  return <GlassCard variant={variant} state={state}><CardHeader title={label} icon={icon}/><CardContent><div className="financial-card__value"><FinancialValue value={value} currency={currency} format={format} unavailable={state === 'unavailable'} tone={tone} /></div>{change !== undefined && <FinancialChange value={change} tone={tone}/>} {description && <span className="financial-card__description">{description}</span>}</CardContent>{trend !== undefined && <CardFooter><MetricTrend series={trend} tone={tone} /></CardFooter>}</GlassCard>;
}

export function FeaturedMetricCard(props: Omit<Parameters<typeof MetricCard>[0], 'variant'>) { return <MetricCard {...props} variant="featured" />; }
