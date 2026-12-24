import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ChartContainer, ChartSpecialStates, DonutChart, PortfolioEvolutionChart } from './charts';

describe('Sapphire charts', () => {
  it('changes the selected evolution period and exposes chart state text', () => {
    render(<><PortfolioEvolutionChart periods={{ '1M': [{ label: '01/12', value: 100 }], '3M': [{ label: 'Out', value: 200 }] }} /><ChartSpecialStates /></>);
    expect(screen.getByText('R$ 100,00')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '3M' }));
    expect(screen.getByText('R$ 200,00')).toBeInTheDocument();
    expect(screen.getByText('Dados indisponíveis')).toBeInTheDocument();
    expect(screen.getByText('Não foi possível carregar o gráfico')).toBeInTheDocument();
  });

  it('renders a reusable container state and selects a donut category', () => {
    render(<><ChartContainer title="Erro de teste" state="error"/><DonutChart total={100} data={[{ name: 'Ações', value: 60 }, { name: 'Caixa', value: 40 }]} /></>);
    expect(screen.getAllByRole('alert').some(element => element.textContent?.includes('Não foi possível carregar o gráfico'))).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /Ações/ }));
    expect(screen.getByRole('button', { name: /Ações/ })).toHaveClass('active');
  });
});
