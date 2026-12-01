import { HttpContext, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { API_BASE_URL } from './api-url.token';
import { AcoesApiService, CarteirasApiService, CorretorasApiService, DashboardApiService, InsightsApiService } from './api.services';

describe('typed API services', () => {
  const configure = () => TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api/v1' }] });
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('preserves pagination parameters for stocks and brokers', () => {
    configure(); const http = TestBed.inject(HttpTestingController);
    TestBed.inject(AcoesApiService).list(2, 10).subscribe();
    const stocks = http.expectOne('/api/v1/acoes?page=2&size=10'); expect(stocks.request.method).toBe('GET'); stocks.flush({ content: [] });
    TestBed.inject(CorretorasApiService).list(1, 5).subscribe();
    const brokers = http.expectOne('/api/v1/corretoras?page=1&size=5'); expect(brokers.request.method).toBe('GET'); brokers.flush({ content: [] });
  });

  it('uses the portfolio position endpoints with typed methods', () => {
    configure(); const http = TestBed.inject(HttpTestingController); const api = TestBed.inject(CarteirasApiService);
    api.createPosition(4, { acaoId: 2, corretoraId: 3, quantidade: 1, precoMedio: 10, dataPrimeiraCompra: '2026-08-01' }).subscribe();
    const position = http.expectOne('/api/v1/carteiras/4/posicoes'); expect(position.request.method).toBe('POST'); position.flush({});
  });

  it('preserves validated market, currency and logo metadata from the asset response', () => {
    configure(); const http = TestBed.inject(HttpTestingController); const api = TestBed.inject(AcoesApiService);
    let received: any;
    api.getById(3).subscribe(value => received = value);
    const request = http.expectOne('/api/v1/acoes/3');
    expect(request.request.method).toBe('GET');
    request.flush({
      id: 3, ticker: 'AAPL', nomeEmpresa: 'Apple Inc.', mercado: 'EUA', moeda: 'USD',
      cotacaoAtual: 191.32, dataHoraCotacao: '2026-09-06T12:00:00Z', logoUrl: 'https://example.com/aapl.png',
      listingCountryCode: 'US', exchange: 'NASDAQ', exchangeMic: 'XNAS', dataSource: 'provider',
    });
    expect(received.moeda).toBe('USD');
    expect(received.listingCountryCode).toBe('US');
    expect(received.exchange).toBe('NASDAQ');
    expect(received.exchangeMic).toBe('XNAS');
    expect(received.logoUrl).toBe('https://example.com/aapl.png');
  });

  it('covers broker CRUD and validation contracts', () => {
    configure(); const http = TestBed.inject(HttpTestingController); const api = TestBed.inject(CorretorasApiService);
    api.create({ nome: 'Corretora', cnpj: '123' } as any).subscribe(); const create = http.expectOne('/api/v1/corretoras'); expect(create.request.method).toBe('POST'); create.flush({});
    api.getById(7).subscribe(); const byId = http.expectOne('/api/v1/corretoras/7'); expect(byId.request.method).toBe('GET'); byId.flush({});
    api.getByCnpj('123').subscribe(); const byCnpj = http.expectOne('/api/v1/corretoras/cnpj/123'); expect(byCnpj.request.method).toBe('GET'); byCnpj.flush({});
    api.revalidate(7).subscribe(); const revalidate = http.expectOne('/api/v1/corretoras/7/revalidacao-empresarial'); expect(revalidate.request.method).toBe('POST'); expect(revalidate.request.body).toEqual({});
    api.delete(7).subscribe(); const deletion = http.expectOne('/api/v1/corretoras/7'); expect(deletion.request.method).toBe('DELETE'); deletion.flush(null);
  });

  it('covers asset CRUD, quotation refresh and history contracts', () => {
    configure(); const http = TestBed.inject(HttpTestingController); const api = TestBed.inject(AcoesApiService);
    api.create({ ticker: 'PETR4', nomeEmpresa: 'Petrobras' } as any).subscribe(); const create = http.expectOne('/api/v1/acoes'); expect(create.request.method).toBe('POST'); create.flush({});
    api.getByTicker('PETR4').subscribe(); const ticker = http.expectOne('/api/v1/acoes/ticker/PETR4'); expect(ticker.request.method).toBe('GET'); ticker.flush({});
    api.refresh(2).subscribe(); const refresh = http.expectOne('/api/v1/acoes/2/atualizacao-cotacao'); expect(refresh.request.method).toBe('POST'); expect(refresh.request.body).toEqual({}); refresh.flush({});
    api.delete(2).subscribe(); const deletion = http.expectOne('/api/v1/acoes/2'); expect(deletion.request.method).toBe('DELETE'); deletion.flush(null);
    api.history(2).subscribe(); const history = http.expectOne('/api/v1/acoes/2/historico'); expect(history.request.method).toBe('GET'); history.flush([]);
    api.revalidate(2).subscribe(); const one = http.expectOne('/api/v1/acoes/2/revalidacao'); expect(one.request.method).toBe('POST'); one.flush({});
    api.revalidateAll().subscribe(); const all = http.expectOne('/api/v1/acoes/revalidacao-em-lote'); expect(all.request.method).toBe('POST'); expect(all.request.body).toEqual({}); all.flush({ processados: 0, atualizados: 0, semLogo: 0, erros: [] });
    http.match(() => true).forEach(request => request.flush({}));
  });

  it('covers portfolio CRUD, filtered positions and sales contracts', () => {
    configure(); const http = TestBed.inject(HttpTestingController); const api = TestBed.inject(CarteirasApiService);
    api.create({ nome: 'Principal' } as any).subscribe(); const create = http.expectOne('/api/v1/carteiras'); expect(create.request.method).toBe('POST'); create.flush({});
    api.getById(4).subscribe(); expect(http.expectOne('/api/v1/carteiras/4').request.method).toBe('GET');
    api.update(4, { nome: 'Atualizada' } as any).subscribe(); const update = http.expectOne('/api/v1/carteiras/4'); expect(update.request.method).toBe('PUT'); update.flush({});
    api.delete(4).subscribe(); expect(http.expectOne('/api/v1/carteiras/4').request.method).toBe('DELETE');
    api.listPositions(4, { mercado: 'BR', classificacao: 'Ação', busca: '', ordenarPor: 'ticker' }).subscribe(); const positions = http.expectOne(request => request.url === '/api/v1/carteiras/4/posicoes'); expect(positions.request.params.get('mercado')).toBe('BR'); expect(positions.request.params.has('busca')).toBe(false); positions.flush([]);
    api.listPositionsPage(4, 2, 5, { mercado: 'EUA' }).subscribe(); const page = http.expectOne('/api/v1/carteiras/4/posicoes/paginadas?page=2&size=5&mercado=EUA'); expect(page.request.method).toBe('GET'); page.flush({ content: [] });
    api.updatePosition(4, 8, {} as any).subscribe(); const position = http.expectOne('/api/v1/carteiras/4/posicoes/8'); expect(position.request.method).toBe('PUT'); position.flush({});
    api.deletePosition(4, 8).subscribe(); expect(http.expectOne('/api/v1/carteiras/4/posicoes/8').request.method).toBe('DELETE');
    api.simulateSale(4, {} as any).subscribe(); const simulation = http.expectOne('/api/v1/carteiras/4/vendas/simulacao'); expect(simulation.request.method).toBe('POST'); simulation.flush({});
    api.sell(4, {} as any).subscribe(); const sale = http.expectOne('/api/v1/carteiras/4/vendas'); expect(sale.request.method).toBe('POST'); sale.flush({});
    api.listSales(4).subscribe(); expect(http.expectOne('/api/v1/carteiras/4/vendas').request.method).toBe('GET');
  });

  it('passes optional contexts through dashboard and insights calls', () => {
    configure(); const http = TestBed.inject(HttpTestingController); const context = new HttpContext();
    const dashboard = TestBed.inject(DashboardApiService); const insights = TestBed.inject(InsightsApiService);
    dashboard.getPortfolio(4, context).subscribe(); const dashboardRequest = http.expectOne('/api/v1/dashboard/carteiras/4'); expect(dashboardRequest.request.context).toBe(context); dashboardRequest.flush({});
    insights.indicators(context).subscribe(); const indicators = http.expectOne('/api/v1/mercado/indicadores'); expect(indicators.request.context).toBe(context); indicators.flush([]);
    insights.evolution(4, context).subscribe(); const evolution = http.expectOne('/api/v1/carteiras/4/evolucao'); expect(evolution.request.method).toBe('GET'); evolution.flush([]);
    insights.income(4).subscribe(); const income = http.expectOne('/api/v1/carteiras/4/proventos'); expect(income.request.method).toBe('GET'); income.flush({});
    insights.currencyAnalysis(4, context).subscribe(); const currency = http.expectOne('/api/v1/carteiras/4/analise-moedas'); expect(currency.request.method).toBe('GET'); currency.flush({});
  });
});
