import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { signal } from '@angular/core';
import { AuthService } from '../core/auth/auth.service';
import { of, Subject, throwError } from 'rxjs';
import { CarteirasApiService, DashboardApiService, InsightsApiService } from '../core/api/api.services';
import { InsightsDashboardPage } from './insights-dashboard.page';

const dashboard = { carteiraId: 7, valorInvestido: 100, valorAtual: 125, resultado: 25, rentabilidadePercentual: 25, ultimaAtualizacao: '2026-08-26T12:00:00Z', quantidadeAtivos: 1, composicao: [{ posicaoId: 1, acaoId: 2, mercado: 'BRASIL' as const, classificacaoAlocacao: 'ACOES_BRASIL' as const, ticker: 'ABCD3', nomeEmpresa: 'Empresa', quantidade: 1, precoMedio: 100, cotacaoAtual: 125, dataHoraCotacao: '2026-08-26T12:00:00Z', valorInvestido: 100, valorAtual: 125, resultado: 25, rentabilidadePercentual: 25, moeda: 'BRL' }] };
const portfolios = { list: () => of({ content: [{ id: 7, nome: 'Principal', dataCriacao: '2026-08-01' }] }), listSales: () => of([]) };

describe('InsightsDashboardPage', () => {
  const configure = async (dashboardApi: object, insightsApi: object) => {
    await TestBed.configureTestingModule({
      imports: [InsightsDashboardPage],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { user: signal({ nome: 'Ana Teste' }) } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '7' } } } },
        { provide: CarteirasApiService, useValue: portfolios },
        { provide: DashboardApiService, useValue: dashboardApi },
        { provide: InsightsApiService, useValue: insightsApi },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(InsightsDashboardPage);
    fixture.detectChanges();
    return fixture;
  };

  it('keeps the financial summary visible when indicators and income fail', async () => {
    const fixture = await configure(
      { getPortfolio: () => of(dashboard) },
      { indicators: () => throwError(() => new Error('unavailable')), evolution: () => of([]), income: () => throwError(() => new Error('unavailable')) },
    );
    expect(fixture.nativeElement.textContent).toContain('R$ 125,00');
    expect(fixture.nativeElement.textContent).toContain('Olá, Ana');
    expect(fixture.nativeElement.textContent).toContain('Alguns dados complementares estão indisponíveis');
    expect(fixture.nativeElement.textContent).toContain('Posições consolidadas');
  });

  it('offers retry when the primary dashboard request fails', async () => {
    const getPortfolio = vi.fn(() => throwError(() => new Error('backend unavailable')));
    const fixture = await configure(
      { getPortfolio },
      { indicators: () => of([]), evolution: () => of([]), income: () => of(null) },
    );
    const retry = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button')).find(button => button.textContent?.includes('Tentar novamente'));
    expect(retry).toBeTruthy();
    if (!retry) throw new Error('Retry button was not rendered');
    retry.click();
    expect(getPortfolio).toHaveBeenCalledTimes(2);
  });

  it('renders the empty portfolio and history states from returned data', async () => {
    const fixture = await configure(
      { getPortfolio: () => of({ ...dashboard, quantidadeAtivos: 0, composicao: [] }) },
      { indicators: () => of([]), evolution: () => of([]), income: () => of(null) },
    );
    expect(fixture.nativeElement.textContent).toContain('Carteira sem posições');
    expect(fixture.nativeElement.textContent).toContain('Sem histórico patrimonial');
  });
  it('renders empty and single-point histories without invalid coordinates', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    expect(fixture.nativeElement.textContent).toContain('A evolução aparecerá após as primeiras atualizações da carteira.');
    fixture.componentInstance.evolution.set([{ referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 110, disponibilidade: 'AVAILABLE' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Histórico em formação');
    expect(fixture.nativeElement.querySelector('.evolution-chart')).toBeNull();
    expect(fixture.componentInstance.chartPoints().every(point => Number.isFinite(point.x) && Number.isFinite(point.y))).toBe(true);
  });

  it('sorts multiple and equal historical values chronologically', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    fixture.componentInstance.evolution.set([
      { referenciaEm: '2026-03-01T00:00:00Z', valorInvestido: 100, valorAtual: 110, disponibilidade: 'AVAILABLE' },
      { referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 110, disponibilidade: 'AVAILABLE' },
      { referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 100, valorAtual: 110, disponibilidade: 'AVAILABLE' },
    ]);
    expect(fixture.componentInstance.sortedEvolution().map(point => point.date)).toEqual(['2026-01-01T00:00:00Z', '2026-02-01T00:00:00Z', '2026-03-01T00:00:00Z']);
    expect(fixture.componentInstance.linePath()).not.toContain('NaN');
  });

  it('renders one asset as 100%, preserves original amounts, and omits zero totals', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    expect(fixture.componentInstance.allocation()[0].percentage).toBe(100);
    const composicao = Array.from({ length: 7 }, (_, index) => ({ ...dashboard.composicao[0], posicaoId: index + 1, acaoId: index + 1, ticker: `ATV${index}`, valorAtual: index === 6 ? 0 : (index + 1) * 10, valorAtualConvertidoBase: index === 6 ? 0 : (index + 1) * 10 }));
    fixture.componentInstance.dashboard.set({ ...dashboard, composicao, quantidadeAtivos: 7 });
    expect(fixture.componentInstance.allocation()).toHaveLength(6);
    expect(fixture.componentInstance.allocation().reduce((sum, item) => sum + item.percentage, 0)).toBeCloseTo(100, 8);
    fixture.componentInstance.dashboard.set({ ...dashboard, composicao: [{ ...dashboard.composicao[0], valorAtual: 0, valorAtualConvertidoBase: 0 }] });
    expect(fixture.componentInstance.allocation()).toEqual([]);
  });

  it('groups supported classes only when their values can be compared in BRL', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    const page = fixture.componentInstance;
    page.dashboard.set({ ...dashboard, composicao: [dashboard.composicao[0], { ...dashboard.composicao[0], acaoId: 3, posicaoId: 3, mercado: 'EUA', classificacaoAlocacao: 'ACOES_EXTERIOR', moeda: 'USD', valorAtual: 20, valorAtualConvertidoBase: 100 }] } as any);
    fixture.detectChanges();
    expect(page.classAllocation().map(item => item.label)).toEqual(['Ações Brasil', 'Ações exterior']);
    expect(page.classAllocationTotal()).toBe(225);
    expect(page.classAllocation().reduce((sum, item) => sum + item.percentage, 0)).toBeCloseTo(100);
    expect(fixture.nativeElement.textContent).toContain('Ações exterior');
    const legend = fixture.nativeElement.querySelector('.class-allocation-row') as HTMLButtonElement;
    legend.dispatchEvent(new MouseEvent('mouseenter')); fixture.detectChanges();
    expect(page.activeClass()).toBe('Ações Brasil');
    expect(page.classDonutBackground()).toContain('color-mix');
    legend.dispatchEvent(new MouseEvent('mouseleave')); fixture.detectChanges();
    expect(page.activeClass()).toBeNull();
    const target = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }) };
    page.selectAllocationPoint({ currentTarget: target, clientX: 50, clientY: 5 } as any);
    expect(page.classTooltip()).toContain('Ações Brasil');
    page.selectAllocationPoint({ currentTarget: target, clientX: 50, clientY: 50 } as any);
    expect(page.activeClass()).toBeNull();
    page.dashboard.set({ ...dashboard, composicao: [{ ...dashboard.composicao[0], moeda: 'USD', valorAtualConvertidoBase: null }] } as any);
    fixture.detectChanges();
    expect(page.classAllocation()).toEqual([]);
    expect(fixture.nativeElement.textContent).toContain('Composição por classe indisponível');
  });

  it('uses theme-compatible chart classes in light and dark themes', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([{ referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 110, disponibilidade: 'AVAILABLE' }, { referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 100, valorAtual: 115, disponibilidade: 'AVAILABLE' }]), income: () => of(null) });
    document.documentElement.dataset['theme'] = 'dark'; fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.chart-grid-line')).not.toBeNull();
    document.documentElement.dataset['theme'] = 'light';
  });

  it('uses ordered real points in the evolution chart and ignores invalid records', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    fixture.componentInstance.evolution.set([
      { referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 100, valorAtual: 120, disponibilidade: 'AVAILABLE' },
      { referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 100, disponibilidade: 'AVAILABLE' },
      { referenciaEm: null, valorInvestido: 0, valorAtual: Number.NaN, disponibilidade: 'UNAVAILABLE' },
    ]);
    fixture.detectChanges();
    expect(fixture.componentInstance.chartPoints()).toHaveLength(2);
    expect(fixture.componentInstance.linePath()).not.toContain('NaN');
    expect(fixture.nativeElement.querySelector('.hero-sparkline')).toBeNull();
    expect(fixture.nativeElement.querySelector('.evolution-chart .chart-line')).not.toBeNull();
  });

  it('shows compact formation and empty states only in the evolution panel', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    expect(fixture.nativeElement.textContent).toContain('Sem histórico patrimonial');
    fixture.componentInstance.evolution.set([{ referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 100, disponibilidade: 'AVAILABLE' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Histórico em formação');
    expect(fixture.nativeElement.querySelector('.hero-sparkline')).toBeNull();
  });

  it('renders mini-chart empty, single-point and multi-point states without fabricating history', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    expect(fixture.nativeElement.querySelector('.hero-chart-state')?.textContent).toContain('Sem histórico patrimonial');
    fixture.componentInstance.evolution.set([{ referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 100, disponibilidade: 'AVAILABLE' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.hero-chart-state')?.textContent).toContain('Histórico em formação');
    fixture.componentInstance.evolution.set([
      { referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 100, valorAtual: 120, disponibilidade: 'AVAILABLE' },
      { referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 100, disponibilidade: 'AVAILABLE' },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.hero-chart .hero-line')).not.toBeNull();
    expect(fixture.componentInstance.heroLinePath()).not.toContain('NaN');
  });

  it('filters only existing hero points and indicates growth, loss and stability', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    fixture.componentInstance.evolution.set([
      { referenciaEm: '2025-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 100, disponibilidade: 'AVAILABLE' },
      { referenciaEm: '2026-08-20T00:00:00Z', valorInvestido: 100, valorAtual: 80, disponibilidade: 'AVAILABLE' },
      { referenciaEm: '2026-09-01T00:00:00Z', valorInvestido: 100, valorAtual: 120, disponibilidade: 'AVAILABLE' },
    ]);
    fixture.componentInstance.heroPeriod.set('1M');
    expect(fixture.componentInstance.heroFilteredEvolution()).toHaveLength(2);
    expect(fixture.componentInstance.heroTrend().tone).toBe('positive');
    fixture.componentInstance.heroPeriod.set('TUDO');
    fixture.componentInstance.evolution.set([{ referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 120, disponibilidade: 'AVAILABLE' }, { referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 120, valorAtual: 100, disponibilidade: 'AVAILABLE' }]);
    expect(fixture.componentInstance.heroTrend().tone).toBe('negative');
    fixture.componentInstance.evolution.set([{ referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 100, disponibilidade: 'AVAILABLE' }, { referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 100, valorAtual: 100, disponibilidade: 'AVAILABLE' }]);
    expect(fixture.componentInstance.heroTrend().tone).toBe('neutral');
  });

  it('shows a tooltip with the variation relative to the previous selected point', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    fixture.componentInstance.evolution.set([{ referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 100, disponibilidade: 'AVAILABLE' }, { referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 100, valorAtual: 110, disponibilidade: 'AVAILABLE' }]);
    fixture.componentInstance.hoveredHeroPoint.set(fixture.componentInstance.heroChartPoints()[1]);
    fixture.detectChanges();
    expect(fixture.componentInstance.heroTooltip()?.variation).toBe(10);
    expect(fixture.nativeElement.querySelector('.hero-chart-tooltip')?.textContent).toContain('R$');
  });

  it('renders the approved risk and performance panels without legacy market blocks', async () => {
    const fixture = await configure(
      { getPortfolio: () => of(dashboard) },
      { indicators: () => of([{ codigo: 'IBOV', descricao: 'Ibovespa', valor: 142350, variacaoPercentual: 1.2, referenciaEm: '2026-09-04T12:00:00Z', disponibilidade: 'AVAILABLE' }, { codigo: 'CDI', descricao: 'CDI', valor: null, variacaoPercentual: null, referenciaEm: null, disponibilidade: 'UNAVAILABLE' }]), evolution: () => of([]), income: () => of(null) },
    );
    expect(fixture.nativeElement.textContent).toContain('Análise de risco');
    expect(fixture.nativeElement.textContent).toContain('Desempenho dos ativos');
    expect(fixture.nativeElement.querySelector('.investor-central')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Indicadores de mercado');
    expect(fixture.nativeElement.textContent).toContain('Proventos');
  });

  it('does not render the removed income panel', async () => {
    const fixture = await configure(
      { getPortfolio: () => of(dashboard) },
      { indicators: () => of([]), evolution: () => of([]), income: () => of({ recebidosUltimosDozeMeses: 0, proximosProventos: 12.5, referenciaEm: '2026-09-04T12:00:00Z', disponibilidade: 'AVAILABLE' }) },
    );
    expect(fixture.nativeElement.textContent).not.toContain('Recebido confirmado');
    expect(fixture.nativeElement.textContent).not.toContain('Estimado em 12 meses');
    expect(fixture.nativeElement.textContent).toContain('Proventos · últimos 12 meses');
  });

  it('renders recent sales in date order and reports unavailable sales', async () => {
    const sales = vi.spyOn(portfolios, 'listSales').mockReturnValue(of([
      { id: 1, dataVenda: '2026-01-01', ticker: 'ABCD3', nomeEmpresa: 'Empresa', quantidade: 1, precoVenda: 10, valorBruto: 10, resultadoRealizado: -2, moeda: 'BRL' },
      { id: 2, dataVenda: '2026-02-01', ticker: 'EFGH4', nomeEmpresa: 'Outra', quantidade: 2, precoVenda: 20, valorBruto: 40, resultadoRealizado: 5, moeda: 'BRL' },
    ] as any));
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    expect(fixture.componentInstance.recentSales().map(item => item.id)).toEqual([2, 1]);
    expect(fixture.nativeElement.querySelector('.recent-operations tbody').textContent).toContain('EFGH4');
    sales.mockReturnValue(throwError(() => new Error('offline')));
    fixture.componentInstance.refresh(); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar as vendas.');
    expect(fixture.componentInstance.sales()).toEqual([]);
    sales.mockRestore();
  });

  it('keeps sales of the selected portfolio when an older request finishes', async () => {
    const oldSales = new Subject<any>();
    const sales = vi.spyOn(portfolios, 'listSales').mockReturnValueOnce(oldSales).mockReturnValue(of([]));
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    expect(fixture.componentInstance.salesLoading()).toBe(true);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.componentInstance.changePortfolio(8);
    oldSales.next([{ id: 1, dataVenda: '2026-01-01' }]); oldSales.complete();
    expect(fixture.componentInstance.sales()).toEqual([]);
    expect(fixture.componentInstance.salesLoading()).toBe(false);
    sales.mockRestore();
  });

  it('formats indicators and distinguishes available, stale and invalid quotes', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    const page = fixture.componentInstance;
    expect(page.percent(null)).toContain('Indispon');
    expect(page.percent(Number.POSITIVE_INFINITY)).toContain('Indispon');
    expect(page.dateTime('not-a-date')).toContain('Data');
    expect(page.signedMoney(-2)).toContain('-');
    expect(page.signedPercent(2)).toContain('+');

    const available = { codigo: 'IBOV', valor: 142350, variacaoPercentual: 1.25, disponibilidade: 'AVAILABLE' } as any;
    const falling = { ...available, codigo: 'CDI', valor: 1.25, variacaoPercentual: -1, disponibilidade: 'AVAILABLE' };
    const steady = { ...available, codigo: 'OTHER', variacaoPercentual: 0 };
    const stale = { ...available, disponibilidade: 'STALE' };
    const invalid = { ...available, valor: Number.NaN };
    expect(page.indicatorAvailable(available)).toBe(true);
    expect(page.indicatorAvailable(stale)).toBe(false);
    expect(page.indicatorAvailable(invalid)).toBe(false);
    expect(page.indicatorTone(available)).toBe('positive');
    expect(page.indicatorTone(falling)).toBe('negative');
    expect(page.indicatorTone({ ...steady, variacaoPercentual: null })).toBe('neutral');
    expect(page.indicatorStatus(available)).toContain('alta');
    expect(page.indicatorStatus(falling)).toContain('queda');
    expect(page.indicatorStatus(steady)).toContain('Est');
    expect(page.indicatorStatus(stale)).toContain('pendente');
    expect(page.indicatorReason(stale)).toContain('v');
    expect(page.indicatorReason(invalid)).toContain('fonte');
    expect(page.indicatorValue(available)).toContain('pts');
    expect(page.indicatorValue(falling)).toContain('a.a.');
    expect(page.indicatorValue(invalid)).toContain('Indispon');
    expect(page.indicatorValue(steady)).toContain('R$');
    expect(page.compactMoney(1500)).toContain('R$');
    expect(page.shortFullDate('2026-01-01')).not.toBe('');
  });

  it('handles evolution aliases, invalid points, every period and single-point chart bounds', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    const page = fixture.componentInstance;
    page.evolution.set([
      { timestamp: '2024-01-01T00:00:00Z', investedAmount: 100, currentAmount: 100, resultAmount: 0, returnPercentage: null },
      { referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 110, disponibilidade: 'AVAILABLE' },
      { referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 100, valorAtual: 90, disponibilidade: 'AVAILABLE' },
      { referenciaEm: 'bad-date', valorInvestido: 10, valorAtual: 12, disponibilidade: 'UNAVAILABLE' },
      { referenciaEm: null, valorInvestido: 10, valorAtual: 12, disponibilidade: 'UNAVAILABLE' },
    ] as any);
    expect(page.sortedEvolution()).toHaveLength(3);
    expect(page.sortedEvolution()[1].result).toBe(10);
    expect(page.sortedEvolution()[1].returnPercentage).toBe(10);
    page.period.set('1M'); expect(page.filteredEvolution()).toHaveLength(2);
    page.period.set('3M'); expect(page.filteredEvolution()).toHaveLength(2);
    page.period.set('6M'); expect(page.filteredEvolution()).toHaveLength(2);
    page.period.set('1A'); expect(page.filteredEvolution()).toHaveLength(2);
    page.period.set('TUDO'); expect(page.filteredEvolution()).toHaveLength(3);
    page.heroPeriod.set('1M'); expect(page.heroFilteredEvolution()).toHaveLength(1);
    page.heroPeriod.set('3M'); expect(page.heroFilteredEvolution()).toHaveLength(2);
    page.heroPeriod.set('6M'); expect(page.heroFilteredEvolution()).toHaveLength(2);
    page.heroPeriod.set('1A'); expect(page.heroFilteredEvolution()).toHaveLength(2);
    page.period.set('TUDO'); page.heroPeriod.set('TUDO');
    page.evolution.set([{ referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 100, valorAtual: 110, disponibilidade: 'AVAILABLE' }] as any);
    expect(page.chartPoints()[0].x).toBe(346);
    expect(page.dateTicks()).toHaveLength(1);
    expect(page.chartBounds().min).toBeLessThan(page.chartBounds().max);
    expect(page.heroChartPoints()[0].x).toBe(240);
    expect(page.heroAreaPath()).toContain('Z');
    page.evolution.set([]);
    expect(page.chartBounds()).toEqual({ min: 0, max: 1 });
    expect(page.heroAreaPath()).toBe('');
    expect(page.dateTicks()).toEqual([]);
  });

  it('covers currency exposure, portfolio concentration, allocation tooltips and country shares', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    const page = fixture.componentInstance;
    const holdings = [
      { ...dashboard.composicao[0], posicaoId: 1, acaoId: 1, ticker: 'BRL1', valorAtual: 100, valorAtualConvertidoBase: 100, resultado: 10, rentabilidadePercentual: 10, mercado: 'BRASIL', moeda: 'BRL' },
      { ...dashboard.composicao[0], posicaoId: 2, acaoId: 2, ticker: 'USD1', valorAtual: 50, valorAtualConvertidoBase: 250, resultado: -5, rentabilidadePercentual: -5, mercado: 'EUA', moeda: 'USD' },
      { ...dashboard.composicao[0], posicaoId: 3, acaoId: 3, ticker: 'ZERO', valorAtual: 0, valorAtualConvertidoBase: 0, rentabilidadePercentual: null, moeda: '' },
      { ...dashboard.composicao[0], posicaoId: 4, acaoId: 4, ticker: 'NULL', valorAtual: null, valorAtualConvertidoBase: null, rentabilidadePercentual: Number.NaN },
    ];
    page.dashboard.set({ ...dashboard, composicao: holdings } as any);
    expect(page.allocation().map(item => item.ticker)).toEqual(['BRL1', 'USD1']);
    expect(page.allocationTotal()).toBe(350);
    expect(page.allocationTooltip(page.allocation()[0])).not.toContain('Equivalente');
    expect(page.allocationTooltip(page.allocation()[1])).toContain('Equivalente');
    expect(page.largestAllocation()?.ticker).toBe('BRL1');
    expect(page.concentrationLabel()).toBe('Moderada');
    expect(page.currencyExposures().map(item => item.currency)).toEqual(['USD', 'BRL']);
    expect(page.resultForCurrency('BRL')).toBe(10);
    expect(page.resultForCurrency('EUR')).toBe(0);
    expect(page.profitCount()).toBe(1);
    expect(page.lossCount()).toBe(1);
    expect(page.countryShare('BRASIL')).toBeCloseTo(100 / 350 * 100);
    expect(page.countryShare('EUA')).toBeCloseTo(250 / 350 * 100);

    page.currencyAnalysis.set({ exposicoes: [{ moeda: 'eur', nome: 'Euro', valorOriginal: 8, percentual: 12 }], resultadosPorMoeda: [{ moeda: 'brl', resultado: 33 }] } as any);
    expect(page.currencyExposures()[0]).toMatchObject({ currency: 'EUR', value: 8 });
    expect(page.resultForCurrency('BRL')).toBe(33);
    page.dashboard.set({ ...dashboard, composicao: [{ ...holdings[0], valorAtual: 0, valorAtualConvertidoBase: 0 }] } as any);
    expect(page.countryShare('BRASIL')).toBe(0);
    expect(page.largestAllocation()).toBeNull();
    expect(page.concentrationLabel()).toBe('Baixa');
  });

  it('ignores repeat portfolio changes and clamps hero-chart pointer selection', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    const page = fixture.componentInstance;
    page.evolution.set([
      { referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 110, disponibilidade: 'AVAILABLE' },
      { referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 100, valorAtual: 120, disponibilidade: 'AVAILABLE' },
    ]);
    const initialId = page.selectedId();
    page.changePortfolio(0);
    expect(page.selectedId()).toBe(initialId);
    page.changePortfolio(initialId);
    expect(page.selectedId()).toBe(initialId);
    page.selectHeroPoint({ currentTarget: { getBoundingClientRect: () => ({ left: 0, width: 0 }) }, clientX: 10 } as any);
    expect(page.hoveredHeroPoint()).toBeNull();
    page.selectHeroPoint({ currentTarget: { getBoundingClientRect: () => ({ left: 0, width: 100 }) }, clientX: 120 } as any);
    expect(page.hoveredHeroPoint()?.x).toBe(472);
    expect(page.heroTooltip()?.hasVariation).toBe(true);
    expect(page.heroTooltipLeft()).toBe(82);
    page.hoveredHeroPoint.set(page.heroChartPoints()[0]);
    expect(page.heroTooltip()?.hasVariation).toBe(false);
    page.hoveredHeroPoint.set(null);
    expect(page.heroTooltipLeft()).toBe(50);
  });

  it('renders losses, currency warnings and interactive chart controls', async () => {
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    const page = fixture.componentInstance;
    page.dashboard.set({ ...dashboard, resultado: -10, rentabilidadePercentual: -10, ultimaAtualizacao: '', composicao: [{ ...dashboard.composicao[0], resultado: -10, rentabilidadePercentual: -10, moeda: 'USD' }] } as any);
    page.currencyAnalysis.set({ exposicoes: [{ moeda: 'EUR', nome: 'Euro', valorOriginal: 50, percentual: null }], resultadosPorMoeda: [{ moeda: 'USD', resultado: -10 }], mensagemCambio: 'Câmbio indisponível' } as any);
    page.evolution.set([
      { referenciaEm: '2026-01-01T00:00:00Z', valorInvestido: 100, valorAtual: 110, disponibilidade: 'AVAILABLE' },
      { referenciaEm: '2026-02-01T00:00:00Z', valorInvestido: 100, valorAtual: 90, disponibilidade: 'AVAILABLE' },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.hero-result.negative')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Câmbio indisponível');
    expect(fixture.nativeElement.textContent).toContain('Euro');
    const hero = fixture.nativeElement.querySelector('.hero-chart') as SVGElement;
    hero.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 10 }));
    fixture.detectChanges(); expect(page.hoveredHeroPoint()).not.toBeNull();
    hero.dispatchEvent(new PointerEvent('pointerleave')); fixture.detectChanges(); expect(page.hoveredHeroPoint()).toBeNull();
    const marker = fixture.nativeElement.querySelector('.chart-marker') as SVGElement;
    marker.dispatchEvent(new MouseEvent('mouseenter')); fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.chart-tooltip')).not.toBeNull();
    marker.dispatchEvent(new MouseEvent('mouseleave')); fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.chart-tooltip')).toBeNull();
    const chart = fixture.nativeElement.querySelector('.evolution-chart') as SVGElement;
    vi.spyOn(chart, 'getBoundingClientRect').mockReturnValue({ left: 0, width: 640 } as DOMRect);
    chart.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 620 })); fixture.detectChanges();
    expect(page.hoveredPoint()?.date).toBe('2026-02-01T00:00:00Z');
    expect(fixture.nativeElement.querySelector('.chart-reference')).not.toBeNull();
    chart.dispatchEvent(new PointerEvent('pointerleave')); fixture.detectChanges(); expect(page.hoveredPoint()).toBeNull();
    const expand = fixture.nativeElement.querySelector('.chart-expand') as HTMLButtonElement;
    expand.click(); fixture.detectChanges(); expect(expand.getAttribute('aria-expanded')).toBe('true');
    expand.click(); fixture.detectChanges(); expect(expand.getAttribute('aria-expanded')).toBe('false');
    const periodButton = fixture.nativeElement.querySelector('.period-selector button') as HTMLButtonElement;
    periodButton.click(); fixture.detectChanges(); expect(page.period()).toBe('1M');
    const heroButton = fixture.nativeElement.querySelector('.hero-period-selector button') as HTMLButtonElement;
    heroButton.click(); fixture.detectChanges(); expect(page.heroPeriod()).toBe('1M');
    page.heroPeriod.set('TUDO'); page.period.set('TUDO');
    page.loading.set(true); fixture.detectChanges(); expect(fixture.nativeElement.textContent).toContain('Atualizando dados');
    page.loading.set(false);
    page.dashboard.set({ ...dashboard, resultado: null, rentabilidadePercentual: null, ultimaAtualizacao: null, composicao: [{ ...dashboard.composicao[0], moeda: '', resultado: null, rentabilidadePercentual: null }] } as any);
    page.currencyAnalysis.set(null); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Data não informada');
    expect(fixture.nativeElement.textContent).toContain('Nenhuma moeda na carteira');
    expect(fixture.nativeElement.textContent).toContain('Nenhum resultado disponível');
    const heroMarker = fixture.nativeElement.querySelector('.hero-marker[tabindex]') as SVGElement;
    heroMarker.dispatchEvent(new FocusEvent('focus')); fixture.detectChanges(); expect(page.hoveredHeroPoint()).not.toBeNull();
    heroMarker.dispatchEvent(new FocusEvent('blur')); fixture.detectChanges(); expect(page.hoveredHeroPoint()).toBeNull();
    page.dashboard.set(null); page.loading.set(true); fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.skeleton-grid')).not.toBeNull();
    page.loading.set(false); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Selecione uma carteira');
  });

  it('ignores a stale dashboard response after switching portfolios', async () => {
    const first = new Subject<any>();
    const second = new Subject<any>();
    const getPortfolio = vi.fn((id: number) => id === 7 ? first : second);
    const fixture = await configure({ getPortfolio }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null) });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const page = fixture.componentInstance;
    page.changePortfolio(8);
    first.next({ ...dashboard, carteiraId: 7 }); first.complete();
    expect(page.dashboard()).toBeNull();
    second.next({ ...dashboard, carteiraId: 8 }); second.complete();
    expect(page.dashboard()?.carteiraId).toBe(8);
    expect(page.loading()).toBe(false);
  });

  it('keeps current supplementary data when an earlier request fails', async () => {
    const evolution = new Subject<any>();
    const indicators = new Subject<any>();
    const income = new Subject<any>();
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, {
      evolution: vi.fn().mockReturnValueOnce(evolution).mockReturnValue(of([])),
      indicators: vi.fn().mockReturnValueOnce(indicators).mockReturnValue(of([])),
      income: vi.fn().mockReturnValueOnce(income).mockReturnValue(of(null)),
    });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const page = fixture.componentInstance;
    page.changePortfolio(8);
    evolution.error(new Error('old request')); indicators.error(new Error('old request')); income.error(new Error('old request'));
    expect(page.hasSupplementaryFailure()).toBe(false);
    expect(page.evolution()).toEqual([]);
  });

  it('ignores stale supplementary responses and reports current failures', async () => {
    const evolution = new Subject<any>();
    const indicators = new Subject<any>();
    const income = new Subject<any>();
    const failure = () => throwError(() => new Error('unavailable'));
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, {
      evolution: vi.fn().mockReturnValueOnce(evolution).mockImplementation(failure),
      indicators: vi.fn().mockReturnValueOnce(indicators).mockImplementation(failure),
      income: vi.fn().mockReturnValueOnce(income).mockImplementation(failure),
    });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const page = fixture.componentInstance;
    page.changePortfolio(8);
    evolution.next([{ referenciaEm: '2026-01-01', valorAtual: 10 }]);
    indicators.next([{ codigo: 'OLD' }]);
    income.next({ recebidosUltimosDozeMeses: 10 });
    expect(page.evolution()).toEqual([]);
    expect(page.indicators()).toEqual([]);
    expect(page.income()).toBeNull();
    expect(page.supplementaryFailures()).toEqual({ evolution: true, indicators: true, income: true });
  });

  it('keeps an open portfolio when the portfolio list and currency analysis fail', async () => {
    await TestBed.configureTestingModule({ imports: [InsightsDashboardPage], providers: [
      provideRouter([]),
      { provide: AuthService, useValue: { user: signal(null) } },
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '7' } } } },
      { provide: CarteirasApiService, useValue: { list: () => throwError(() => new Error('offline')), listSales: () => of([]) } },
      { provide: DashboardApiService, useValue: { getPortfolio: () => of(dashboard) } },
      { provide: InsightsApiService, useValue: { indicators: () => of([]), evolution: () => of([]), income: () => of(null), currencyAnalysis: () => throwError(() => new Error('offline')) } },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(InsightsDashboardPage);
    fixture.detectChanges();
    expect(fixture.componentInstance.portfoliosUnavailable()).toBe(true);
    expect(fixture.componentInstance.dashboard()?.carteiraId).toBe(7);
    expect(fixture.componentInstance.currencyAnalysis()).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Não foi possível carregar a lista de carteiras');
  });

  it('loads the chart and income independently of the portfolio summary', async () => {
    const evolution = new Subject<any>();
    const income = new Subject<any>();
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => evolution, income: () => income });
    expect(fixture.nativeElement.querySelector('.chart-skeleton')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Carregando…');
    expect(fixture.componentInstance.dashboard()?.carteiraId).toBe(7);
    evolution.next([]); evolution.complete();
    income.next({ recebidosUltimosDozeMeses: 25, proximosProventos: null, disponibilidade: 'AVAILABLE' }); income.complete();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.chart-skeleton')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('R$ 25,00');
  });

  it('does not show a previous portfolio currency analysis after switching', async () => {
    const oldAnalysis = new Subject<any>();
    const fixture = await configure({ getPortfolio: () => of(dashboard) }, { indicators: () => of([]), evolution: () => of([]), income: () => of(null), currencyAnalysis: vi.fn((id: number) => id === 7 ? oldAnalysis : of(null)) });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    fixture.componentInstance.changePortfolio(8);
    oldAnalysis.next({ moedaBase: 'USD' }); oldAnalysis.complete();
    expect(fixture.componentInstance.currencyAnalysis()).toBeNull();
  });
});
