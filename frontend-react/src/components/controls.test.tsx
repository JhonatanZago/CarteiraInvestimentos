import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button, PasswordInput, SearchableSelect, SearchInput, Switch } from './controls';
import { FinancialValue, formatPercentage } from './financial';

describe('premium controls', () => {
  it('uses percentage formatting for profitability and preserves currency formatting', () => {
    render(<><FinancialValue value={7.84} format="percentage" tone="positive"/><FinancialValue value={7.84}/></>);
    expect(screen.getByText('+7,84%')).toBeInTheDocument();
    expect(screen.getByText(content => content.includes('R$'))).toBeInTheDocument();
    expect(formatPercentage(7.84)).toBe('+7,84%');
  });

  it('prevents a loading button from receiving another click', () => {
    render(<Button loading onClick={() => undefined}>Enviar</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });

  it('toggles password visibility and keeps the control accessible', () => {
    render(<PasswordInput label="Senha" />);
    const input = screen.getByLabelText('Senha');
    expect(input).toHaveAttribute('type', 'password');
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(input).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Ocultar senha' })).toBeInTheDocument();
  });

  it('filters and selects searchable options, and closes on Escape', () => {
    const onChange = vi.fn();
    render(<SearchableSelect label="Ativo" value="" onChange={onChange} options={[{ value: 'petr4', label: 'PETR4', meta: 'Petróleo' }, { value: 'wege3', label: 'WEGE3', meta: 'Weg' }]} />);
    fireEvent.click(screen.getByRole('button', { name: /Selecionar opção/ }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Pesquisar opções' }), { target: { value: 'weg' } });
    expect(screen.getByRole('option', { name: /WEGE3/ })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: /PETR4/ })).not.toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Pesquisar opções' }), { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Selecionar opção/ }));
    fireEvent.click(screen.getByRole('option', { name: /WEGE3/ }));
    expect(onChange).toHaveBeenCalledWith('wege3');
  });

  it('supports search input and switch state changes', () => {
    const onChange = vi.fn();
    render(<><SearchInput label="Pesquisa"/><Switch label="Notificações" checked={false} onChange={onChange}/></>);
    expect(screen.getByLabelText('Pesquisa')).toHaveAttribute('type', 'search');
    fireEvent.click(screen.getByRole('checkbox', { name: 'Notificações' }));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});
