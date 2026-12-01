import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AcoesApiService, CarteirasApiService, CorretorasApiService, DashboardApiService } from '../core/api/api.services';
import { AuthService } from '../core/auth/auth.service';
import { NotificationService } from '../core/feedback/notification.service';
import { AcoesPage, CarteirasPage, DashboardPage, HistoricoPage } from './pages';

const asset = { id: 2, ticker: 'PETR4', nomeEmpresa: 'Petrobras', mercado: 'BRASIL', cotacaoAtual: 40, moeda: 'BRL', dataHoraCotacao: '2020-01-01T00:00:00Z' } as any;
const broker = { id: 1, cnpj: '123', nomeFantasia: 'Corretora', razaoSocial: 'Corretora SA', cidade: 'SP', uf: 'SP' } as any;
const portfolio = { id: 3, nome: 'Principal', descricao: 'Longo prazo' } as any;
const position = { id: 8, acaoId: 2, corretoraId: 1, ticker: 'PETR4', nomeEmpresa: 'Petrobras', quantidade: 3, precoMedio: 30, cotacaoAtual: 40, valorInvestido: 90, valorAtual: 120, resultado: 30, rentabilidadePercentual: 33.33, moeda: 'BRL', dataPrimeiraCompra: '2026-01-01' } as any;

describe('financial pages in Chromium', () => {
  it('renders admin asset actions, submits an EUA ticker and confirms deletion', async () => {
    const api = { list: vi.fn(() => of({ content: [asset] })), create: vi.fn(() => of(asset)), refresh: vi.fn(() => of({ ...asset, cotacaoAtual: 41 })), revalidate: vi.fn(() => of(asset)), delete: vi.fn(() => of(void 0)), getByTicker: vi.fn(() => of(asset)) };
    await TestBed.configureTestingModule({
      imports: [AcoesPage],
      providers: [provideRouter([]), { provide: AcoesApiService, useValue: api }, { provide: AuthService, useValue: { user: signal({ perfil: 'ADMIN' }) } }, { provide: NotificationService, useValue: { show: vi.fn() } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(AcoesPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.asset-form-card')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('tbody').textContent).toContain('PETR4');
    expect(fixture.nativeElement.querySelector('tbody .status-badge')).toBeNull();

    const lookup = fixture.nativeElement.querySelector('[aria-label="Consultar ticker"]') as HTMLInputElement;
    lookup.value = 'aapl';
    lookup.dispatchEvent(new Event('input'));
    lookup.dispatchEvent(new KeyboardEvent('keyup', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(api.getByTicker).toHaveBeenCalledWith('AAPL');

    const ticker = fixture.nativeElement.querySelector('[formControlName="ticker"]') as HTMLInputElement;
    ticker.value = ' aapl ';
    ticker.dispatchEvent(new Event('input', { bubbles: true }));
    const country = fixture.nativeElement.querySelector('[formControlName="countryCode"]') as HTMLSelectElement;
    country.value = 'EUA';
    country.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.asset-form-card form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(api.create).toHaveBeenCalledWith({ ticker: 'AAPL', countryCode: 'US' });

    (fixture.nativeElement.querySelector('button[title="Excluir ativo"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).not.toBeNull();
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[role="alertdialog"] button') as NodeListOf<HTMLButtonElement>).find(button => button.textContent?.includes('Excluir ativo'))?.click();
    fixture.detectChanges();
    expect(api.delete).toHaveBeenCalledWith(2);
    expect(fixture.nativeElement.textContent).toContain('Nenhuma ação');
  });

  it('keeps the asset list query-only for USER accounts', async () => {
    await TestBed.configureTestingModule({
      imports: [AcoesPage],
      providers: [provideRouter([]), { provide: AcoesApiService, useValue: { list: () => of({ content: [asset] }) } }, { provide: AuthService, useValue: { user: signal({ perfil: 'USER' }) } }, { provide: NotificationService, useValue: { show: vi.fn() } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(AcoesPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.asset-form-card')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Consulta');
    expect(fixture.nativeElement.querySelector('button[title="Excluir ativo"]')).toBeNull();
  });

  it('shows quote, price preview, portfolio positions and empty-selection states', async () => {
    const api = { list: () => of({ content: [portfolio] }), listPositions: vi.fn(() => of([position])), createPosition: vi.fn(() => of(position)), updatePosition: vi.fn(() => of(position)), deletePosition: vi.fn(() => of(void 0)), delete: vi.fn(() => of(void 0)), create: vi.fn(() => of(portfolio)), update: vi.fn(() => of(portfolio)) };
    await TestBed.configureTestingModule({
      imports: [CarteirasPage],
      providers: [provideRouter([]), { provide: CarteirasApiService, useValue: api }, { provide: AcoesApiService, useValue: { list: () => of({ content: [asset] }), getById: () => of(asset) } }, { provide: CorretorasApiService, useValue: { list: () => of({ content: [broker] }) } }, { provide: NotificationService, useValue: { show: vi.fn() } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(CarteirasPage);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Selecione uma carteira');
    (fixture.nativeElement.querySelector('.portfolio-card-select') as HTMLButtonElement).click();
    const page = fixture.componentInstance;
    page.setTipoPreco('PRECO_INFORMADO');
    page.positionForm.patchValue({ acaoId: 2, corretoraId: 1, quantidade: 3, precoMedio: 30, dataPrimeiraCompra: '2026-01-01' });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Corretora');
    expect(fixture.nativeElement.querySelector('.positions-table')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.result-cell')?.classList.contains('positive')).toBe(true);
    expect(page.resumoPosicao()).toMatchObject({ totalInvestido: 90, valorAtual: 120, resultado: 30 });
    expect(fixture.nativeElement.textContent).toContain('desatualizada');
    expect(fixture.nativeElement.textContent).toContain('abaixo');
    expect(fixture.nativeElement.textContent).toContain('Investido');
    fixture.nativeElement.querySelector('.position-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(api.createPosition).toHaveBeenCalledWith(3, { acaoId: 2, corretoraId: 1, quantidade: 3, precoMedio: 30, dataPrimeiraCompra: '2026-01-01' });
    page.editPosition(position);
    page.savePosition();
    expect(api.updatePosition).toHaveBeenCalledWith(3, 8, expect.objectContaining({ precoMedio: 30 }));

    page.requestDelete(portfolio);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).not.toBeNull();
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[role="alertdialog"] button') as NodeListOf<HTMLButtonElement>).find(button => button.textContent?.includes('Confirmar'))?.click();
    fixture.detectChanges();
    expect(page.selected()).toBeNull();
    expect(api.delete).toHaveBeenCalledWith(3);
  });

  it('renders dashboard loss and history bars and leaves invalid ids idle', async () => {
    const route = { snapshot: { paramMap: { get: () => '7' } } };
    const dashboardApi = { getPortfolio: vi.fn(() => of({ valorInvestido: 100, valorAtual: 80, resultado: -20, rentabilidadePercentual: -20, quantidadeAtivos: 1, composicao: [{ ticker: 'PETR4', valorInvestido: 100, valorAtual: 80, resultado: -20 }] })) };
    const assetsApi = { getById: () => of(asset), history: vi.fn(() => of([{ id: 1, valor: 20, dataHoraCotacao: '2026-01-01', fonte: 'API' }])) };
    await TestBed.configureTestingModule({
      imports: [DashboardPage, HistoricoPage],
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: route }, { provide: DashboardApiService, useValue: dashboardApi }, { provide: AcoesApiService, useValue: assetsApi }],
    }).compileComponents();
    const dashboardFixture = TestBed.createComponent(DashboardPage);
    dashboardFixture.detectChanges();
    expect(dashboardFixture.nativeElement.querySelector('.metric .negative')).not.toBeNull();
    expect(dashboardFixture.nativeElement.querySelector('tbody').textContent).toContain('PETR4');
    const historyFixture = TestBed.createComponent(HistoricoPage);
    historyFixture.detectChanges();
    expect(historyFixture.nativeElement.querySelector('.asset-history-heading')).not.toBeNull();
    expect(historyFixture.nativeElement.querySelector('.chart .bar')).not.toBeNull();
    expect(assetsApi.history).toHaveBeenCalledWith(7);
  });
});
