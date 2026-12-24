import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeProvider } from '../core/theme/ThemeProvider';
import { DesignSystemDemo } from './DesignSystemDemo';

describe('DesignSystemDemo', () => {
  beforeEach(() => { localStorage.clear(); document.documentElement.removeAttribute('data-theme'); });

  it('exibe tokens demonstrativos, corrige rentabilidade e alterna o tema', () => {
    render(<ThemeProvider><DesignSystemDemo /></ThemeProvider>);
    expect(screen.getByText('Fundação Sapphire')).toBeInTheDocument();
    expect(screen.getByText('Midnight Sapphire')).toBeInTheDocument();
    expect(screen.getAllByText('+7,84%').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Rentabilidade acumulada')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Pearl/ }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(screen.getByText('Pearl Sapphire')).toBeInTheDocument();
  });

  it('atualiza o resumo, restaura o formulário e bloqueia simulação inválida', () => {
    render(<ThemeProvider><DesignSystemDemo /></ThemeProvider>);
    const quantity = screen.getAllByLabelText('Quantidade').at(-1)!;
    fireEvent.change(quantity, { target: { value: '0' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Simular compra' }).at(-1)!);
    expect(screen.getAllByRole('status').find(element => element.textContent?.includes('maiores que zero'))).toHaveTextContent('maiores que zero');
    fireEvent.change(quantity, { target: { value: '5' } });
    expect(screen.queryByText('Informe quantidade e preço unitário maiores que zero.')).not.toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Restaurar' }).at(-1)!);
    expect(quantity).toHaveValue('12');
    expect(screen.getByText('Formulário restaurado.')).toBeInTheDocument();
  });
});
