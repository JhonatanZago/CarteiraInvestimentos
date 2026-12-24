import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AcoesApiService, CarteirasApiService, CorretorasApiService, DashboardApiService } from '../core/api/api.services';
import { AuthService } from '../core/auth/auth.service';
import { NotificationService } from '../core/feedback/notification.service';
import { AcoesPage, CarteirasPage, CorretorasPage, DashboardPage, HistoricoPage } from './pages';

const admin = { user: signal({ id: 1, nome: 'Admin', email: 'admin@example.com', perfil: 'ADMIN' as const }) };
const user = { user: signal({ id: 2, nome: 'User', email: 'user@example.com', perfil: 'USER' as const }) };
const broker = { id: 1, cnpj: '123', nomeFantasia: 'Broker', razaoSocial: 'Broker SA', cidade: 'SP', uf: 'SP' } as any;
const asset = { id: 2, ticker: 'PETR4', nomeEmpresa: 'Petrobras', cotacaoAtual: 40, moeda: 'BRL', dataHoraCotacao: new Date().toISOString() } as any;
const portfolio = { id: 3, nome: 'Principal', descricao: 'Longo prazo' } as any;

function configure(providers: any[]) {
  return TestBed.configureTestingModule({ imports: [CorretorasPage, AcoesPage, CarteirasPage, DashboardPage, HistoricoPage], providers });
}

describe('feature pages behavior', () => {
  it('loads, looks up, revalidates and deletes brokers for administrators', async () => {
    const api = { list: vi.fn(() => of({ content: [broker] })), getByCnpj: vi.fn(() => of(broker)), revalidate: vi.fn(() => of({ ...broker, nomeFantasia: 'Updated' })), delete: vi.fn(() => of(void 0)), create: vi.fn(() => of(broker)) };
    const notice = { show: vi.fn() };
    await configure([{ provide: CorretorasApiService, useValue: api }, { provide: AuthService, useValue: admin }, { provide: NotificationService, useValue: notice }]).compileComponents();
    const page = TestBed.createComponent(CorretorasPage).componentInstance;
    expect(page.items()).toEqual([broker]);
    page.lookup('123'); expect(api.getByCnpj).toHaveBeenCalledWith('123');
    page.revalidate(broker); expect(page.items()[0].nomeFantasia).toBe('Updated');
    vi.spyOn(window, 'confirm').mockReturnValue(true); page.confirmDelete(broker); expect(page.items()).toEqual([]); expect(notice.show).toHaveBeenCalled();
  });

  it('keeps broker data and exposes a query-only path to USER', async () => {
    const api = { list: () => of({ content: [broker] }), revalidate: vi.fn(), delete: vi.fn(), getByCnpj: () => throwError(() => ({ error: { message: 'not found' } })) };
    await configure([{ provide: CorretorasApiService, useValue: api }, { provide: AuthService, useValue: user }, { provide: NotificationService, useValue: { show: vi.fn() } }]).compileComponents();
    const page = TestBed.createComponent(CorretorasPage).componentInstance;
    page.revalidate(broker); page.confirmDelete(broker);
    expect(api.revalidate).not.toHaveBeenCalled(); expect(api.delete).not.toHaveBeenCalled(); expect(page.items()).toHaveLength(1);
  });

  it('normalizes, refreshes, revalidates and handles asset deletion', async () => {
    const api = { list: () => of({ content: [asset] }), create: vi.fn(() => of(asset)), getByTicker: vi.fn(() => of(asset)), refresh: vi.fn(() => of({ ...asset, cotacaoAtual: 42 })), revalidate: vi.fn(() => of({ ...asset, moeda: 'USD' })), delete: vi.fn(() => of(void 0)) };
    const notice = { show: vi.fn() };
    await configure([provideRouter([]), { provide: AcoesApiService, useValue: api }, { provide: AuthService, useValue: admin }, { provide: NotificationService, useValue: notice }]).compileComponents();
    const fixture = TestBed.createComponent(AcoesPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('PETR4');
    page.form.setValue({ ticker: ' petr4 ', countryCode: 'BR' }); page.save(); expect(api.create).toHaveBeenCalledWith({ ticker: 'PETR4', countryCode: 'BR' });
    page.lookup(' aapl '); expect(api.getByTicker).toHaveBeenCalledWith('AAPL');
    page.refresh(asset); expect(page.items()[0].cotacaoAtual).toBe(42);
    page.revalidate(asset); expect(page.items()[0].moeda).toBe('USD');
    page.requestDelete(asset); expect(page.pendingDelete()).toBe(asset); page.deleteAsset(); expect(page.items()).toEqual([]);
  });

  it('rejects invalid asset forms and preserves a failed deletion message', async () => {
    const api = { list: () => of({ content: [asset] }), create: vi.fn(), delete: () => throwError(() => ({ status: 409, error: {} })) };
    await configure([{ provide: AcoesApiService, useValue: api }, { provide: AuthService, useValue: admin }, { provide: NotificationService, useValue: { show: vi.fn() } }]).compileComponents();
    const page = TestBed.createComponent(AcoesPage).componentInstance; page.save(); expect(api.create).not.toHaveBeenCalled();
    page.requestDelete(asset); page.deleteAsset(); expect(page.deleteError()).toContain('vinculado'); expect(page.pendingDelete()).toBe(asset);
  });

  it('creates and edits portfolios and positions, including price boundaries', async () => {
    const api = { list: () => of({ content: [portfolio] }), create: vi.fn(() => of(portfolio)), update: vi.fn(() => of(portfolio)), delete: vi.fn(() => of(void 0)), listPositions: vi.fn(() => of([])), createPosition: vi.fn(() => of({})), updatePosition: vi.fn(() => of({})), deletePosition: vi.fn(() => of(void 0)) };
    const acoes = { list: () => of({ content: [asset] }), getById: vi.fn(() => of({ ...asset, cotacaoAtual: 41 })) };
    const corretoras = { list: () => of({ content: [broker] }) };
    await configure([provideRouter([]), { provide: CarteirasApiService, useValue: api }, { provide: AcoesApiService, useValue: acoes }, { provide: CorretorasApiService, useValue: corretoras }, { provide: NotificationService, useValue: { show: vi.fn() } }]).compileComponents();
    const fixture = TestBed.createComponent(CarteirasPage);
    const page = fixture.componentInstance;
    fixture.detectChanges(); expect(fixture.nativeElement.textContent).toContain('Principal');
    page.select(portfolio); fixture.detectChanges(); expect(api.listPositions).toHaveBeenCalledWith(3); page.savePortfolio(); expect(api.update).toHaveBeenCalledWith(3, { nome: 'Principal', descricao: 'Longo prazo' });
    page.clearEditing(); page.portfolioForm.setValue({ nome: 'Nova', descricao: '' }); page.savePortfolio(); expect(api.create).toHaveBeenCalled();
    page.positionForm.setValue({ acaoId: 2, corretoraId: 1, quantidade: 0, precoMedio: 40, dataPrimeiraCompra: '2026-01-01' }); page.savePosition(); expect(api.createPosition).not.toHaveBeenCalled();
    page.positionForm.setValue({ acaoId: 2, corretoraId: 1, quantidade: 2, precoMedio: 40, dataPrimeiraCompra: '2026-01-01' }); expect(page.resumoPosicao()?.resultado).toBe(0); page.savePosition(); expect(api.createPosition).toHaveBeenCalled();
    expect(page.diferencaPrecoInformado()).toBeNull();
    page.editPosition({ id: 8, acaoId: 2, corretoraId: 1, quantidade: 1, precoMedio: 35, dataPrimeiraCompra: '2026-01-01' } as any); expect(page.editingPosition()?.id).toBe(8);
    page.requestDelete(portfolio); page.deletePortfolio(); expect(api.delete).toHaveBeenCalledWith(3);
  });

  it('loads historical data and calculates chart heights', async () => {
    const api = { getById: () => of(asset), history: vi.fn(() => of([{ id: 1, valor: 20, dataHoraCotacao: '2026-01-01', fonte: 'x' }])) };
    await configure([{ provide: AcoesApiService, useValue: api }, { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '2' } } } }]).compileComponents();
    const page = TestBed.createComponent(HistoricoPage).componentInstance;
    expect(page.items()).toHaveLength(1); expect(page.height(20)).toBe(100); page.form.controls.acaoId.setValue(0); page.load(); expect(api.history).toHaveBeenCalledTimes(1);
  });

  it('loads dashboard data only for valid portfolio ids', async () => {
    const api = { getPortfolio: vi.fn(() => of({ valorInvestido: 100, valorAtual: 90, resultado: -10, rentabilidadePercentual: -10, quantidadeAtivos: 1, composicao: [] })) };
    await configure([{ provide: DashboardApiService, useValue: api }, { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '4' } } } }]).compileComponents();
    const page = TestBed.createComponent(DashboardPage).componentInstance; expect(api.getPortfolio).toHaveBeenCalledWith(4); page.form.controls.carteiraId.setValue(0); page.load(); expect(api.getPortfolio).toHaveBeenCalledTimes(1);
  });

  it('reports asset lookup, refresh and revalidation failures', async () => {
    const failure = () => throwError(() => ({ error: { message: 'Serviço indisponível' } }));
    const api = { list: () => of({ content: [asset] }), create: vi.fn(failure), getByTicker: vi.fn(failure), refresh: vi.fn(failure), revalidate: vi.fn(failure) };
    const notice = { show: vi.fn() };
    await configure([{ provide: AcoesApiService, useValue: api }, { provide: AuthService, useValue: admin }, { provide: NotificationService, useValue: notice }]).compileComponents();
    const page = TestBed.createComponent(AcoesPage).componentInstance;
    page.lookup(' '); expect(api.getByTicker).not.toHaveBeenCalled();
    page.lookup('petr4'); expect(page.error()).toBe('Serviço indisponível');
    page.form.setValue({ ticker: 'PETR4', countryCode: 'BR' }); page.save(); expect(page.error()).toBe('Serviço indisponível');
    page.refresh(asset); expect(notice.show).toHaveBeenCalledWith('Serviço indisponível', 'error');
    page.revalidate(asset); expect(notice.show).toHaveBeenCalledWith('Não foi possível revalidar este ativo agora.', 'error');
    expect(page.refreshing()).toBeNull(); expect(page.revalidating()).toBeNull();
  });

  it('handles quoted and manually entered prices while editing and removing positions', async () => {
    const position = { id: 8, acaoId: 2, corretoraId: 1, ticker: 'PETR4', nomeEmpresa: 'Petrobras', quantidade: 2, precoMedio: 35, cotacaoAtual: 40, moeda: 'BRL', valorInvestido: 70, valorAtual: 80, resultado: 10, rentabilidadePercentual: 14.29, dataPrimeiraCompra: '2026-01-01' } as any;
    const api = { list: () => of({ content: [portfolio] }), listPositions: vi.fn(() => of([position])), updatePosition: vi.fn(() => of(position)), deletePosition: vi.fn(() => of(void 0)) };
    const acoes = { list: () => of({ content: [asset] }) };
    await configure([provideRouter([]), { provide: CarteirasApiService, useValue: api }, { provide: AcoesApiService, useValue: acoes }, { provide: CorretorasApiService, useValue: { list: () => of({ content: [broker] }) } }, { provide: NotificationService, useValue: { show: vi.fn() } }]).compileComponents();
    const fixture = TestBed.createComponent(CarteirasPage);
    const page = fixture.componentInstance;
    page.select(portfolio);
    page.positionForm.controls.acaoId.setValue(2);
    expect(page.positionForm.controls.precoMedio.value).toBe(40);
    page.setTipoPreco('PRECO_INFORMADO');
    page.positionForm.controls.precoMedio.setValue(44);
    expect(page.diferencaPrecoInformado()).toBe(10);
    page.positionForm.controls.corretoraId.setValue(1);
    page.positionForm.controls.quantidade.setValue(2);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('PETR4');
    expect(fixture.nativeElement.textContent).toContain('10% acima');
    page.positions.set([{ ...position, cotacaoAtual: null, valorAtual: null, resultado: null, rentabilidadePercentual: null }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Indisponível');
    page.requestDelete(portfolio);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('A carteira só pode ser removida sem posições.');
    page.pendingDelete.set(null);
    page.setTipoPreco('COTACAO_ATUAL');
    expect(page.positionForm.controls.precoMedio.value).toBe(40);
    page.editPosition(position);
    page.savePosition();
    expect(api.updatePosition).toHaveBeenCalledWith(3, 8, expect.objectContaining({ precoMedio: 35 }));
    page.removePosition(position);
    expect(api.deletePosition).toHaveBeenCalledWith(3, 8);
    expect(api.listPositions).toHaveBeenCalledTimes(3);
  });
});
