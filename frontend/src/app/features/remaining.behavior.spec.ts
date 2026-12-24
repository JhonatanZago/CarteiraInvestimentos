import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { CarteirasApiService, AcoesApiService, CorretorasApiService, InsightsApiService } from '../core/api/api.services';
import { NotificationService } from '../core/feedback/notification.service';
import { ThemeService } from '../core/theme/theme.service';
import { AuthService } from '../core/auth/auth.service';
import { PositionTablePage } from './position-table.page';
import { VendasPage } from './vendas.page';
import { AppLayoutComponent } from '../layouts/app-layout.component';
import { AuthLayoutComponent } from '../layouts/auth-layout.component';
import { Router } from '@angular/router';

const position = { id: 8, carteiraId: 3, acaoId: 2, corretoraId: 1, ticker: 'PETR4', nomeEmpresa: 'Petrobras', quantidade: 10, precoMedio: 30, cotacaoAtual: 40, moeda: 'BRL', dataPrimeiraCompra: '2026-01-01' } as any;
const sale = { id: 1, carteiraId: 3, posicaoId: 8, ticker: 'PETR4', nomeEmpresa: 'Petrobras', quantidade: 2, precoVenda: 40, resultadoRealizado: 20, moeda: 'BRL', dataVenda: '2026-03-01' } as any;

describe('VendasPage behavior', () => {
  function setup(api: any) { return TestBed.configureTestingModule({ imports: [VendasPage], providers: [{ provide: CarteirasApiService, useValue: api }, { provide: NotificationService, useValue: { show: vi.fn() } }] }); }

  it('calculates profits, losses, chart points and boundary validation', async () => {
    const api = { list: () => of({ content: [{ id: 3, nome: 'Principal' }] }), listSales: () => of([sale, { ...sale, id: 2, moeda: 'USD', resultadoRealizado: -5, dataVenda: '2026-04-01' }]), listPositions: () => of([position]), sell: vi.fn(() => of(sale)) };
    await setup(api).compileComponents(); const page = TestBed.createComponent(VendasPage).componentInstance;
    expect(page.netTotal()).toBe(-5); expect(page.currencyTotals().BRL.profit).toBe(20); expect(page.currencyTotals().USD.loss).toBe(-5); expect(page.chartData().length).toBeGreaterThan(0); expect(page.linePoints()).toContain(',');
    page.selecionar(8); page.quantidade = 2; page.preco = 40; page.taxas = 0; page.simular(); expect(page.previsao()?.resultadoRealizado).toBe(20); expect(page.valido()).toBe(true);
    page.quantidade = 11; expect(page.valido()).toBe(false); page.confirmar(); expect(api.sell).not.toHaveBeenCalled(); page.quantidade = 2; page.confirmar(); expect(api.sell).toHaveBeenCalled();
  });

  it('handles empty portfolios, informed prices and sale errors', async () => {
    const notice = { show: vi.fn() }; const api = { list: () => of({ content: [] }), listSales: () => of([]), listPositions: () => of([]), sell: () => throwError(() => ({ error: { message: 'Saldo insuficiente' } })) };
    await TestBed.configureTestingModule({ imports: [VendasPage], providers: [{ provide: CarteirasApiService, useValue: api }, { provide: NotificationService, useValue: notice } ] }).compileComponents();
    const page = TestBed.createComponent(VendasPage).componentInstance; page.carregar(null); expect(page.carteiraId()).toBeNull(); expect(page.currencyFilter()).toBe('BRL'); expect(page.chartData()).toEqual([]);
    page.precoModo = 'INFORMADO'; page.usarPrecoInformado(); page.simular(); expect(page.previsao()).toBeNull(); expect(page.metricMoney('loss')).toContain('R$');
  });

  it('shows a failed sale and retains the selected position for retry', async () => {
    const notice = { show: vi.fn() };
    const api = { list: () => of({ content: [{ id: 3, nome: 'Principal' }] }), listSales: () => of([]), listPositions: () => of([position]), sell: vi.fn(() => throwError(() => ({ error: { message: 'Saldo insuficiente' } }))) };
    await TestBed.configureTestingModule({ imports: [VendasPage], providers: [{ provide: CarteirasApiService, useValue: api }, { provide: NotificationService, useValue: notice }] }).compileComponents();
    const fixture = TestBed.createComponent(VendasPage);
    const page = fixture.componentInstance;
    page.selecionar(8); page.quantidade = 2; page.preco = 40; page.taxas = 1; page.simular();
    fixture.detectChanges();
    expect(page.previsao()?.resultadoRealizado).toBe(19);
    page.confirmar();
    expect(notice.show).toHaveBeenCalledWith('Saldo insuficiente', 'error');
    expect(page.salvando()).toBe(false);
    expect(page.posicao()?.id).toBe(8);
    page.usarCotacaoAtual(); expect(page.preco).toBe(40);
    page.posicoes.set([{ ...position, cotacaoAtual: null }]);
    page.selecionar(8); expect(page.preco).toBe(30);
    page.quantidade = 2; page.taxas = -1; page.simular(); expect(page.previsao()).toBeNull();
    page.taxas = 0; page.data = ''; expect(page.valido()).toBe(false);
    page.selecionar(null); expect(page.previsao()).toBeNull();
  });

  it('changes sale filters and submits a simulation through the browser controls', async () => {
    const api = { list: () => of({ content: [{ id: 3, nome: 'Principal' }] }), listSales: () => of([sale, { ...sale, id: 2, moeda: 'USD', resultadoRealizado: -5 }]), listPositions: () => of([position]), sell: vi.fn(() => of(sale)) };
    await setup(api).compileComponents();
    const fixture = TestBed.createComponent(VendasPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    const button = (text: string) => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button')).find(item => item.textContent?.trim() === text)!;
    button('R$').click(); fixture.detectChanges(); expect(page.currencyFilter()).toBe('BRL');
    button('US$').click(); fixture.detectChanges(); expect(page.currencyFilter()).toBe('USD');
    button('6M').click(); fixture.detectChanges(); expect(page.chartData()).toHaveLength(6);
    button('Tudo').click(); fixture.detectChanges(); expect(page.chartData()).toHaveLength(1);
    button('12M').click(); fixture.detectChanges(); expect(page.chartData()).toHaveLength(12);
    const select = fixture.nativeElement.querySelectorAll('select')[1] as HTMLSelectElement;
    select.selectedIndex = 1; select.dispatchEvent(new Event('change')); fixture.detectChanges();
    expect(page.posicao()?.id).toBe(8);
    button('Preço manual').click(); fixture.detectChanges(); expect(page.precoModo).toBe('INFORMADO');
    page.quantidade = 2; page.preco = 40; page.taxas = 0; page.simular(); fixture.detectChanges();
    expect(page.previsao()?.resultadoRealizado).toBe(20);
    button('Cotação atual').click(); fixture.detectChanges(); expect(page.precoModo).toBe('ATUAL');
    button('Confirmar venda').click(); expect(api.sell).toHaveBeenCalledOnce();
  });
});

describe('PositionTablePage behavior', () => {
  it('loads, validates, edits and removes positions', async () => {
    const api = { listPositionsPage: vi.fn(() => of({ content: [position], page: 0, size: 20, totalElements: 1, totalPages: 1 })), createPosition: vi.fn(() => of(position)), updatePosition: vi.fn(() => of(position)), deletePosition: vi.fn(() => of(void 0)) };
    const actions = { list: () => of({ content: [{ id: 2, ticker: 'PETR4' }] }) }; const brokers = { list: () => of({ content: [{ id: 1, razaoSocial: 'Broker' }] }) };
    await TestBed.configureTestingModule({ imports: [PositionTablePage], providers: [{ provide: CarteirasApiService, useValue: api }, { provide: AcoesApiService, useValue: actions }, { provide: CorretorasApiService, useValue: brokers }, { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '3' } } } } ] }).compileComponents();
    const page = TestBed.createComponent(PositionTablePage).componentInstance; expect(page.result().content).toHaveLength(1); expect(page.broker(1)).toBe('Broker'); expect(page.broker(99)).toBe('—');
    expect(page.valid()).toBe(false); page.edit(position); expect(page.valid()).toBe(true); page.save(); expect(api.updatePosition).toHaveBeenCalled(); vi.spyOn(window, 'confirm').mockReturnValue(true); page.remove(position); expect(api.deletePosition).toHaveBeenCalledWith(3, 8);
  });
});

describe('layout behavior', () => {
  it('calculates initials, route state and closes account menus', async () => {
    const auth = { logout: () => of(void 0) }; const router = { url: '/dashboard/3', navigateByUrl: vi.fn() };
    await TestBed.configureTestingModule({ imports: [AppLayoutComponent, AuthLayoutComponent], providers: [{ provide: AuthService, useValue: auth }, { provide: Router, useValue: router }, { provide: ActivatedRoute, useValue: {} }, { provide: NotificationService, useValue: {} }, { provide: ThemeService, useValue: {} }, { provide: AcoesApiService, useValue: {} }, { provide: CarteirasApiService, useValue: {} }, { provide: CorretorasApiService, useValue: {} }, { provide: InsightsApiService, useValue: { indicators: () => of([]) } } ] }).overrideComponent(AppLayoutComponent, { set: { template: '' } }).compileComponents();
    const page = TestBed.createComponent(AppLayoutComponent).componentInstance; expect(page.isOverviewRoute()).toBe(true); expect(page.initials('John Doe', '')).toBe('JD'); expect(page.initials('', 'john@example.com')).toBe('JO'); page.toggleAccount(); expect(page.accountOpen()).toBe(true); page.onEscape(); expect(page.accountOpen()).toBe(false); page.switchAccount(); expect(router.navigateByUrl).toHaveBeenCalled();
    router.url = '/dashboard'; expect(page.isOverviewRoute()).toBe(true);
    router.url = '/carteiras'; expect(page.isOverviewRoute()).toBe(false);
    expect(page.initials(' Ana ', '')).toBe('AN'); expect(page.initials('', '')).toBe('');
    page.toggleAccount(); const inside = document.createElement('div'); inside.className = 'account-control';
    page.onDocumentClick({ target: inside } as any); expect(page.accountOpen()).toBe(true);
    page.onDocumentClick({ target: document.createElement('div') } as any); expect(page.accountOpen()).toBe(false);
  });
});
