import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FinancialChange, FinancialValue, MetricCard, MetricTrend, formatFinancialValue, formatPercentage } from './financial';

describe('financial components', () => {
  it('formats currency, percentage and missing values without converting missing data to zero', () => {
    expect(formatFinancialValue(12480)).toContain('12.480,00');
    expect(formatFinancialValue(null)).toBe('—');
    expect(formatPercentage(3.42)).toBe('+3,42%');
    render(<><FinancialValue value={null}/><FinancialChange value={-1.08}/></>);
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByText('-1,08%')).toBeInTheDocument();
  });

  it('applies semantic tones to main values and changes', () => {
    const { container } = render(<><FinancialValue value={12480} tone="positive"/><FinancialValue value={-2180} tone="negative"/><FinancialValue value={428750}/><FinancialChange value={0}/><FinancialValue value={null} unavailable/></>);
    expect(container.querySelector('.financial-positive.financial-value')).toBeTruthy();
    expect(container.querySelector('.financial-negative.financial-value')).toBeTruthy();
    expect(container.querySelector('.financial-primary.financial-value')).toBeTruthy();
    expect(container.querySelector('.financial-neutral.financial-change')).toBeTruthy();
    expect(container.querySelector('.financial-neutral.financial-value')).toHaveTextContent('Indisponível');
  });

  it('renders trend states, single points and constant series', () => {
    const { container } = render(<><MetricTrend series={[1, 2, 3]} tone="positive"/><MetricTrend series={[7]} tone="neutral"/><MetricTrend series={[8, 8, 8]} tone="neutral"/><MetricTrend series={null}/><MetricCard label="Carregando" value={null} state="loading"/><MetricCard label="Indisponível" value={null} state="unavailable"/></>);
    expect(container.querySelector('svg.metric-trend--positive .metric-trend__fill')).toBeTruthy();
    expect(container.querySelector('svg.metric-trend--neutral .metric-trend__point')).toBeTruthy();
    expect(container.querySelectorAll('svg.metric-trend--neutral .metric-trend__fill').length).toBe(1);
    expect(screen.getByLabelText('Tendência indisponível')).toBeInTheDocument();
    expect(screen.getByText('Carregando…')).toBeInTheDocument();
    expect(screen.getAllByText('Indisponível').length).toBeGreaterThan(0);
  });
});
