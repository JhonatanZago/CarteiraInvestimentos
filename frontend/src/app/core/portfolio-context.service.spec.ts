import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { CarteirasApiService } from './api/api.services';
import { PortfolioContextService } from './portfolio-context.service';

describe('PortfolioContextService', () => {
  it('restores only an available portfolio and falls back to the first', () => {
    localStorage.setItem('carteira-selecionada', '99');
    TestBed.configureTestingModule({ providers: [PortfolioContextService, { provide: CarteirasApiService, useValue: { list: () => of({ content: [{ id: 4, nome: 'Principal', dataCriacao: '2026-01-01' }] }) } }] });
    const service = TestBed.inject(PortfolioContextService);
    service.load();
    expect(service.selectedId()).toBe(4);
    expect(localStorage.getItem('carteira-selecionada')).toBe('4');
  });

  it('keeps a valid saved selection, ignores unknown selections, and handles an empty list', () => {
    localStorage.setItem('carteira-selecionada', '8');
    TestBed.configureTestingModule({ providers: [PortfolioContextService, { provide: CarteirasApiService, useValue: { list: () => of({ content: [{ id: 4 }, { id: 8 }] }) } }] });
    const service = TestBed.inject(PortfolioContextService);
    service.load();
    service.select(999);
    expect(service.selectedId()).toBe(8);
    expect(localStorage.getItem('carteira-selecionada')).toBe('8');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [PortfolioContextService, { provide: CarteirasApiService, useValue: { list: () => of({ content: [] }) } }] });
    const empty = TestBed.inject(PortfolioContextService);
    empty.load();
    expect(empty.selectedId()).toBeNull();
    expect(empty.loading()).toBe(false);
  });

  it('marks portfolio data unavailable after a failed request', () => {
    TestBed.configureTestingModule({ providers: [PortfolioContextService, { provide: CarteirasApiService, useValue: { list: () => throwError(() => new Error('offline')) } }] });
    const service = TestBed.inject(PortfolioContextService);
    service.load();
    expect(service.unavailable()).toBe(true);
    expect(service.portfolios()).toEqual([]);
    expect(service.loading()).toBe(false);
  });
});
