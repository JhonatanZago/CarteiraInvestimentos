import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AssetLogo, DataTable, FinancialTableCell, StatusBadge } from './tables';

type Row = { id: number; ticker: string; value: number; date: string };
const columns = [
  { key: 'ticker', label: 'Ticker', sortable: true },
  { key: 'value', label: 'Valor', sortable: true },
  { key: 'date', label: 'Data', sortable: true },
];

describe('premium tables', () => {
  it('sorts numeric values and paginates rows', () => {
    const rows: Row[] = [{ id: 1, ticker: 'PETR4', value: 20, date: '2026-01-02' }, { id: 2, ticker: 'VALE3', value: 10, date: '2026-01-01' }, { id: 3, ticker: 'ITUB4', value: 30, date: '2026-01-03' }];
    render(<DataTable columns={columns} rows={rows} rowKey={row => row.id} pageSize={2} sort={{ key: 'value', direction: 'asc' }} onSortChange={vi.fn()} />);
    expect(screen.getByText('VALE3')).toBeInTheDocument();
    expect(screen.queryByText('ITUB4')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Próxima' }));
    expect(screen.getByText('ITUB4')).toBeInTheDocument();
  });

  it('renders empty and error states without inventing rows', () => {
    const emptyRows: Row[] = [];
    const { rerender } = render(<DataTable columns={columns} rows={emptyRows} rowKey={row => row.id} emptyTitle="Sem ativos" />);
    expect(screen.getByText('Sem ativos')).toBeInTheDocument();
    rerender(<DataTable columns={columns} rows={emptyRows} rowKey={row => row.id} error />);
    expect(screen.getByText('Não foi possível carregar')).toBeInTheDocument();
  });

  it('falls back to ticker initials after a logo fails', () => {
    render(<AssetLogo src="/not-found.svg" ticker="PETR4" />);
    fireEvent.error(screen.getByRole('img'));
    expect(screen.getByText('PETR')).toBeInTheDocument();
  });

  it('uses the curated local logo for supported tickers', () => {
    render(<AssetLogo ticker="PETR4" />);
    const image = screen.getByRole('img', { name: 'PETR4' });
    expect(image).toHaveAttribute('src', '/assets/assets/petr4.svg');
  });

  it('keeps financial semantics and broker status accessible', () => {
    render(<><FinancialTableCell value={-12.5} tone="negative" /><StatusBadge status="active" /></>);
    expect(screen.getByText(/-R\$\s*12,50/)).toBeInTheDocument();
    expect(screen.getByText('Ativo')).toBeInTheDocument();
  });
});
