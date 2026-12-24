import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { PositionTablePage } from './position-table.page';
import { AcoesApiService, CarteirasApiService, CorretorasApiService } from '../core/api/api.services';

describe('PositionTablePage', () => {
  it('loads named action and broker options', async () => {
    await TestBed.configureTestingModule({ imports: [PositionTablePage], providers: [
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } },
      { provide: AcoesApiService, useValue: { list: () => of({ content: [{ id: 2, ticker: 'PETR4', nomeEmpresa: 'Petrobras' }] }) } },
      { provide: CorretorasApiService, useValue: { list: () => of({ content: [{ id: 3, razaoSocial: 'Corretora Teste' }] }) } },
      { provide: CarteirasApiService, useValue: { listPositionsPage: () => of({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 }) } },
    ] }).compileComponents();
    const page = TestBed.createComponent(PositionTablePage).componentInstance;
    expect(page.valid()).toBe(false);
    expect(page.acoes().length).toBe(1);
    expect(page.corretoras().length).toBe(1);
  });

  it('creates a valid position and does not delete when confirmation is declined', async () => {
    const position = { id: 8, acaoId: 2, corretoraId: 3, quantidade: 2, precoMedio: 40, dataPrimeiraCompra: '2026-01-01' };
    const api = { listPositionsPage: vi.fn(() => of({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 })), createPosition: vi.fn(() => of(position)), deletePosition: vi.fn() };
    await TestBed.configureTestingModule({ imports: [PositionTablePage], providers: [
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } },
      { provide: AcoesApiService, useValue: { list: () => of({ content: [] }) } },
      { provide: CorretorasApiService, useValue: { list: () => of({ content: [] }) } },
      { provide: CarteirasApiService, useValue: api },
    ] }).compileComponents();
    const page = TestBed.createComponent(PositionTablePage).componentInstance;
    page.form = { acaoId: 2, corretoraId: 3, quantidade: 2, precoMedio: 40, dataPrimeiraCompra: '2026-01-01' };
    page.form.corretoraId = null as any; expect(page.valid()).toBe(false);
    page.form.corretoraId = 3; page.form.quantidade = 0; expect(page.valid()).toBe(false);
    page.form.quantidade = 2; page.form.precoMedio = 0; expect(page.valid()).toBe(false);
    page.form.precoMedio = 40; page.form.dataPrimeiraCompra = ''; expect(page.valid()).toBe(false);
    page.form.dataPrimeiraCompra = '2026-01-01'; expect(page.valid()).toBe(true);
    page.save();
    expect(api.createPosition).toHaveBeenCalledWith(1, page.form);
    expect(api.listPositionsPage).toHaveBeenCalledTimes(2);
    const confirmation = vi.spyOn(window, 'confirm').mockReturnValue(false);
    page.remove(position as any);
    expect(api.deletePosition).not.toHaveBeenCalled();
    confirmation.mockRestore();
  });

  it('reports loading and saving errors without sending an invalid form', async () => {
    const api = { listPositionsPage: vi.fn(() => throwError(() => new Error('offline'))), createPosition: vi.fn(() => throwError(() => new Error('offline'))) };
    await TestBed.configureTestingModule({ imports: [PositionTablePage], providers: [
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } },
      { provide: AcoesApiService, useValue: { list: () => of({ content: [] }) } },
      { provide: CorretorasApiService, useValue: { list: () => of({ content: [] }) } },
      { provide: CarteirasApiService, useValue: api },
    ] }).compileComponents();
    const page = TestBed.createComponent(PositionTablePage).componentInstance;
    expect(page.error()).toContain('carregar');
    page.save();
    expect(api.createPosition).not.toHaveBeenCalled();
    page.form = { acaoId: 2, corretoraId: 3, quantidade: 2, precoMedio: 40, dataPrimeiraCompra: '2026-01-01' };
    page.save();
    expect(page.error()).toContain('salvar');
  });

  it('renders the position and fills the form when Edit is clicked', async () => {
    const position = { id: 8, acaoId: 2, corretoraId: 3, ticker: 'PETR4', nomeEmpresa: 'Petrobras', quantidade: 2, precoMedio: 40, valorAtual: 80, dataPrimeiraCompra: '2026-01-01' };
    await TestBed.configureTestingModule({ imports: [PositionTablePage], providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } },
      { provide: AcoesApiService, useValue: { list: () => of({ content: [{ id: 2, ticker: 'PETR4', nomeEmpresa: 'Petrobras' }] }) } },
      { provide: CorretorasApiService, useValue: { list: () => of({ content: [{ id: 3, razaoSocial: 'Corretora Teste' }] }) } },
      { provide: CarteirasApiService, useValue: { listPositionsPage: () => of({ content: [position], page: 0, size: 20, totalElements: 1, totalPages: 1 }), deletePosition: vi.fn(() => of(void 0)) } },
    ] }).compileComponents();
    const fixture = TestBed.createComponent(PositionTablePage);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('PETR4');
    expect(fixture.nativeElement.textContent).toContain('Corretora Teste');
    const edit = Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>).find(button => button.textContent?.trim() === 'Editar');
    expect(edit).toBeDefined();
    edit!.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.editingId).toBe(8);
    expect(fixture.componentInstance.form.quantidade).toBe(2);
    const confirmation = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const remove = Array.from(fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>).find(button => button.textContent?.trim() === 'Excluir');
    remove!.click();
    expect(confirmation).toHaveBeenCalled();
    confirmation.mockRestore();
  });

  it('handles deletion failure and prevents duplicate saves', async () => {
    const position = { id: 8, acaoId: 2, corretoraId: 3, quantidade: 2, precoMedio: 40, dataPrimeiraCompra: '2026-01-01' };
    const api = { listPositionsPage: () => of({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0 }), createPosition: vi.fn(() => of(position)), deletePosition: vi.fn(() => throwError(() => new Error('offline'))) };
    await TestBed.configureTestingModule({ imports: [PositionTablePage], providers: [
      { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } },
      { provide: AcoesApiService, useValue: { list: () => of({ content: [] }) } },
      { provide: CorretorasApiService, useValue: { list: () => of({ content: [] }) } },
      { provide: CarteirasApiService, useValue: api },
    ] }).compileComponents();
    const page = TestBed.createComponent(PositionTablePage).componentInstance;
    page.form = { acaoId: 2, corretoraId: 3, quantidade: 2, precoMedio: 40, dataPrimeiraCompra: '2026-01-01' };
    page.saving.set(true); page.save(); expect(api.createPosition).not.toHaveBeenCalled();
    const confirmation = vi.spyOn(window, 'confirm').mockReturnValue(true);
    page.remove(position as any);
    expect(page.error()).toContain('excluir');
    expect(api.deletePosition).toHaveBeenCalledWith(1, 8);
    confirmation.mockRestore();
  });
});
