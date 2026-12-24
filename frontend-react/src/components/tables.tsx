import { ChevronDown, ChevronUp, ChevronsUpDown, MoreHorizontal, Search } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';
import { FinancialValue, FinancialChange, type FinancialTone } from './financial';
import { Button, SearchInput } from './controls';

export type TableAlign = 'left' | 'center' | 'right';
export type TableColumn<T> = { key: string; label: string; sortable?: boolean; align?: TableAlign; render?: (row: T) => ReactNode };
export type TableSort = { key: string; direction: 'asc' | 'desc' } | null;

export function AssetLogo({ src, ticker, alt = '', size = 'md' }: { src?: string | null; ticker: string; alt?: string; size?: 'sm' | 'md' }) {
  const [failed, setFailed] = useState(false);
  const normalized = ticker.trim().toUpperCase();
  const curated = { PETR4: '/assets/assets/petr4.svg', VALE3: '/assets/assets/vale3.svg', ITUB4: '/assets/assets/itub4.svg', AAPL: '/assets/assets/aapl.svg' }[normalized];
  const resolvedSrc = src?.trim() || curated;
  const initials = normalized.slice(0, 4) || '?';
  return <span className={`identity-logo identity-logo--${size}`} aria-label={alt || ticker}>
    {resolvedSrc && !failed ? <img src={resolvedSrc} alt={alt || ticker} loading="lazy" decoding="async" onError={() => setFailed(true)} /> : <span aria-hidden="true">{initials}</span>}
  </span>;
}

export function BrokerLogo({ src, name, size = 'md' }: { src?: string | null; name: string; size?: 'sm' | 'md' }) {
  const [failed, setFailed] = useState(false);
  const curated = name.toLowerCase().includes('btg') ? '/assets/brokers/btg-pactual.svg' : name.toLowerCase().includes('xp') ? '/assets/brokers/xp-investimentos.svg' : undefined;
  const resolvedSrc = src?.trim() || curated;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(item => item[0]).join('').toUpperCase() || '?';
  return <span className={`identity-logo identity-logo--${size}`} aria-label={name}>
    {resolvedSrc && !failed ? <img src={resolvedSrc} alt={name} loading="lazy" decoding="async" onError={() => setFailed(true)} /> : <span aria-hidden="true">{initials}</span>}
  </span>;
}

export function AssetIdentity({ ticker, name, logoUrl, market }: { ticker: string; name?: string; logoUrl?: string | null; market?: string }) {
  return <span className="identity-cell"><AssetLogo src={logoUrl} ticker={ticker} alt={name ? `${ticker} - ${name}` : ticker} /><span><strong>{ticker}</strong>{name && <small>{name}</small>}{market && <small>{market}</small>}</span></span>;
}

export function BrokerIdentity({ name, logoUrl, detail }: { name: string; logoUrl?: string | null; detail?: string }) {
  return <span className="identity-cell"><BrokerLogo src={logoUrl} name={name} /><span><strong>{name}</strong>{detail && <small>{detail}</small>}</span></span>;
}

export function StatusBadge({ status, label }: { status: 'active' | 'inactive' | 'pending' | 'unavailable' | 'neutral'; label?: string }) {
  const labels = { active: 'Ativo', inactive: 'Inativo', pending: 'Pendente', unavailable: 'Indisponível', neutral: 'Neutro' };
  return <span className={`table-status table-status--${status}`}><i aria-hidden="true" />{label ?? labels[status]}</span>;
}

export function FinancialTableCell({ value, currency = 'BRL', format = 'currency', tone, change }: { value: number | null | undefined; currency?: string; format?: 'currency' | 'percentage' | 'number'; tone?: FinancialTone; change?: number | null }) {
  return <span className="financial-table-cell"><FinancialValue value={value} currency={currency} format={format} tone={tone} unavailable={value == null} />{change !== undefined && <FinancialChange value={change} tone={tone} />}</span>;
}

export function TableSortHeader({ label, active, direction, onClick }: { label: string; active?: boolean; direction?: 'asc' | 'desc'; onClick?: () => void }) {
  const Icon = active ? direction === 'asc' ? ChevronUp : ChevronDown : ChevronsUpDown;
  return <button type="button" className="table-sort-header" onClick={onClick} aria-label={`Ordenar por ${label}`}><span>{label}</span><Icon size={14} aria-hidden="true" /></button>;
}

export function TableToolbar({ query, onQueryChange, onClear, count, children, placeholder = 'Pesquisar registros' }: { query: string; onQueryChange: (value: string) => void; onClear?: () => void; count?: number; children?: ReactNode; placeholder?: string }) {
  return <div className="table-toolbar"><SearchInput aria-label={placeholder} value={query} onChange={event => onQueryChange(event.target.value)} placeholder={placeholder} /><div className="table-toolbar__meta">{count !== undefined && <span>{count} {count === 1 ? 'registro' : 'registros'}</span>}{query && onClear && <Button type="button" variant="ghost" onClick={onClear}>Limpar</Button>}{children}</div></div>;
}

export function TablePagination({ page, pageCount, onPageChange }: { page: number; pageCount: number; onPageChange: (page: number) => void }) {
  if (pageCount <= 1) return null;
  return <nav className="table-pagination" aria-label="Paginação da tabela"><button type="button" disabled={page === 0} onClick={() => onPageChange(page - 1)}>Anterior</button><span>Página {page + 1} de {pageCount}</span><button type="button" disabled={page === pageCount - 1} onClick={() => onPageChange(page + 1)}>Próxima</button></nav>;
}

export function TableActions({ children, label = 'Ações' }: { children?: ReactNode; label?: string }) {
  return <div className="table-actions" aria-label={label}>{children ?? <button type="button" className="table-icon-button" aria-label={label}><MoreHorizontal size={17} /></button>}</div>;
}

export function TableState({ kind, title, detail }: { kind: 'loading' | 'empty' | 'error' | 'unavailable'; title?: string; detail?: string }) {
  const defaults = { loading: ['Carregando registros', 'Aguarde enquanto os dados são preparados.'], empty: ['Nenhum registro', 'Não existem registros para exibir.'], error: ['Não foi possível carregar', 'Tente novamente mais tarde.'], unavailable: ['Dados indisponíveis', 'Esta informação não está disponível no momento.'] }[kind];
  return <div className={`table-state table-state--${kind}`} role={kind === 'error' ? 'alert' : 'status'}><strong>{title ?? defaults[0]}</strong><span>{detail ?? defaults[1]}</span></div>;
}

export function DataTable<T extends Record<string, unknown>>({ columns, rows, rowKey, loading = false, error = false, unavailable = false, emptyTitle, noResultsTitle = 'Nenhum resultado encontrado', pageSize = 5, query = '', sort, onSortChange, renderRowActions }: { columns: TableColumn<T>[]; rows: T[]; rowKey: (row: T) => string | number; loading?: boolean; error?: boolean; unavailable?: boolean; emptyTitle?: string; noResultsTitle?: string; pageSize?: number; query?: string; sort?: TableSort; onSortChange?: (sort: TableSort) => void; renderRowActions?: (row: T) => ReactNode }) {
  const [page, setPage] = useState(0);
  const sortedRows = useMemo(() => {
    if (!sort) return rows;
    const column = columns.find(item => item.key === sort.key);
    if (!column) return rows;
    return [...rows].sort((left, right) => {
      const a = left[sort.key]; const b = right[sort.key];
      const av = a instanceof Date ? a.getTime() : typeof a === 'string' && column.key.toLowerCase().includes('date') ? Date.parse(a) : a as string | number;
      const bv = b instanceof Date ? b.getTime() : typeof b === 'string' && column.key.toLowerCase().includes('date') ? Date.parse(b) : b as string | number;
      const result = av == null ? 1 : bv == null ? -1 : typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'pt-BR');
      return sort.direction === 'asc' ? result : -result;
    });
  }, [columns, rows, sort]);
  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const visibleRows = sortedRows.slice(safePage * pageSize, (safePage + 1) * pageSize);
  const toggleSort = (key: string) => { const next = sort?.key === key ? { key, direction: sort.direction === 'asc' ? 'desc' as const : 'asc' as const } : { key, direction: 'asc' as const }; setPage(0); onSortChange?.(next); };
  const stateShell = loading || error || unavailable || !rows.length || !visibleRows.length;
  return <div className={`sapphire-table-shell${stateShell ? ' sapphire-table-shell--state' : ''}`}><div className="sapphire-table-scroll"><table className="sapphire-table"><thead><tr>{columns.map(column => <th key={column.key} scope="col" style={{ textAlign: column.align ?? 'left' }} aria-sort={sort?.key === column.key ? sort.direction === 'asc' ? 'ascending' : 'descending' : 'none'}>{column.sortable ? <TableSortHeader label={column.label} active={sort?.key === column.key} direction={sort?.direction} onClick={() => toggleSort(column.key)} /> : column.label}</th>)}{renderRowActions && <th scope="col" aria-label="Ações" />}</tr></thead><tbody>{loading ? <tr><td colSpan={columns.length + (renderRowActions ? 1 : 0)}><TableState kind="loading" /></td></tr> : error ? <tr><td colSpan={columns.length + (renderRowActions ? 1 : 0)}><TableState kind="error" /></td></tr> : unavailable ? <tr><td colSpan={columns.length + (renderRowActions ? 1 : 0)}><TableState kind="unavailable" /></td></tr> : !rows.length ? <tr><td colSpan={columns.length + (renderRowActions ? 1 : 0)}><TableState kind="empty" title={query ? noResultsTitle : emptyTitle} /></td></tr> : !visibleRows.length ? <tr><td colSpan={columns.length + (renderRowActions ? 1 : 0)}><TableState kind="empty" title={noResultsTitle} /></td></tr> : visibleRows.map(row => <tr key={String(rowKey(row))}>{columns.map(column => <td key={column.key} style={{ textAlign: column.align ?? 'left' }}>{column.render ? column.render(row) : String(row[column.key] ?? '—')}</td>)}{renderRowActions && <td>{renderRowActions(row)}</td>}</tr>)}</tbody></table></div><TablePagination page={safePage} pageCount={pageCount} onPageChange={setPage}/></div>;
}
