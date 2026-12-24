import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { AuthService } from '../core/auth/auth.service';
import { ThemeService } from '../core/theme/theme.service';
import { AppLayoutComponent } from './app-layout.component';
import { AcoesApiService, CarteirasApiService, CorretorasApiService, InsightsApiService } from '../core/api/api.services';

describe('premium navigation', () => {
  it('filters existing pages, collapses the sidebar and respects roles', () => {
    const user = signal({ id: 1, nome: 'Ana', email: 'ana@example.com', perfil: 'USER' as 'USER' | 'ADMIN' });
    const theme = { isDark: signal(true), toggleTheme: vi.fn() };
    TestBed.configureTestingModule({ imports: [AppLayoutComponent], providers: [provideRouter([]), { provide: AuthService, useValue: { user, logout: () => of(void 0) } }, { provide: ThemeService, useValue: theme }, { provide: AcoesApiService, useValue: { list: () => of({ content: [] }) } }, { provide: CarteirasApiService, useValue: { list: () => of({ content: [] }) } }, { provide: CorretorasApiService, useValue: { list: () => of({ content: [] }) } }, { provide: InsightsApiService, useValue: { indicators: () => of([]) } }] });
    const fixture = TestBed.createComponent(AppLayoutComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[title="Administração"]')).toBeNull();
    user.set({ ...user(), perfil: 'ADMIN' }); fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[title="Administração"]')).not.toBeNull();
    const submenu = fixture.nativeElement.querySelector('.submenu-toggle') as HTMLButtonElement;
    submenu.click(); fixture.detectChanges();
    expect(submenu.getAttribute('aria-expanded')).toBe('true');
    expect(fixture.nativeElement.querySelector('a[title="Usuários"]')).not.toBeNull();
    const search = fixture.nativeElement.querySelector('input[type="search"]') as HTMLInputElement;
    search.value = 'ativos'; search.dispatchEvent(new Event('input')); fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a[title="Ativos"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('a[title="Carteiras"]')).toBeNull();
    (fixture.nativeElement.querySelector('.collapse-button') as HTMLButtonElement).click(); fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.app-shell').classList.contains('sidebar-collapsed')).toBe(true);
    (fixture.nativeElement.querySelector('.theme-toggle') as HTMLButtonElement).click();
    expect(theme.toggleTheme).toHaveBeenCalledOnce();
    (fixture.nativeElement.querySelector('.menu-button') as HTMLButtonElement).click(); fixture.detectChanges();
    expect(fixture.componentInstance.menuOpen()).toBe(true);
    (fixture.nativeElement.querySelector('.mobile-close') as HTMLButtonElement).click(); fixture.detectChanges();
    expect(fixture.componentInstance.menuOpen()).toBe(false);
  });

  it('finds an asset and portfolio using existing services', async () => {
    const user = signal({ id: 1, nome: 'Ana', email: 'ana@example.com', perfil: 'USER' });
    TestBed.configureTestingModule({ imports: [AppLayoutComponent], providers: [provideRouter([]),
      { provide: AuthService, useValue: { user, logout: () => of(void 0) } },
      { provide: ThemeService, useValue: { isDark: signal(true), toggleTheme: vi.fn() } },
      { provide: AcoesApiService, useValue: { list: () => of({ content: [{ id: 4, ticker: 'PETR4', nomeEmpresa: 'Petrobras' }] }) } },
      { provide: CarteirasApiService, useValue: { list: () => of({ content: [{ id: 2, nome: 'Petro' }] }) } },
      { provide: CorretorasApiService, useValue: { list: () => of({ content: [] }) } },
      { provide: InsightsApiService, useValue: { indicators: () => of([{ codigo: 'IBOV', valor: 100000, variacaoPercentual: 1, disponibilidade: 'AVAILABLE' }]) } },
    ] });
    const fixture = TestBed.createComponent(AppLayoutComponent); fixture.detectChanges();
    fixture.componentInstance.updateSearch('petr');
    await new Promise(resolve => setTimeout(resolve, 300)); fixture.detectChanges();
    expect(fixture.componentInstance.searchResults().map(item => item.label)).toEqual(['PETR4', 'Petro']);
    expect(fixture.nativeElement.querySelector('.header-indicator').textContent).toContain('100.000');
    const page = fixture.componentInstance;
    expect(page.marketValue({ codigo: 'CDI', valor: 10.5, disponibilidade: 'AVAILABLE' } as any)).toContain('10,5%');
    expect(page.marketValue({ codigo: 'USD', valor: 5, disponibilidade: 'AVAILABLE' } as any)).toContain('5,00');
    expect(page.marketValue({ codigo: 'CDI', valor: null, disponibilidade: 'UNAVAILABLE' } as any)).toBe('Indisponível');
    page.clearSearch();
    expect(page.searchResults()).toEqual([]);
  });

  it('returns broker matches even if another search source fails', async () => {
    const user = signal({ id: 1, nome: 'Ana', email: 'ana@example.com', perfil: 'USER' });
    TestBed.configureTestingModule({ imports: [AppLayoutComponent], providers: [provideRouter([]),
      { provide: AuthService, useValue: { user, logout: () => of(void 0) } },
      { provide: ThemeService, useValue: { isDark: signal(true), toggleTheme: vi.fn() } },
      { provide: AcoesApiService, useValue: { list: () => throwError(() => new Error('offline')) } },
      { provide: CarteirasApiService, useValue: { list: () => of({ content: [] }) } },
      { provide: CorretorasApiService, useValue: { list: () => of({ content: [{ id: 8, cnpj: '123', nomeFantasia: 'Nova', razaoSocial: 'Nova SA' }] }) } },
      { provide: InsightsApiService, useValue: { indicators: () => throwError(() => new Error('offline')) } },
    ] });
    const fixture = TestBed.createComponent(AppLayoutComponent); fixture.detectChanges();
    fixture.componentInstance.updateSearch('nova');
    await new Promise(resolve => setTimeout(resolve, 300)); fixture.detectChanges();
    expect(fixture.componentInstance.searchResults()[0]).toMatchObject({ label: 'Nova', route: ['/corretoras'] });
    expect(fixture.componentInstance.searchUnavailable()).toBe(true);
    expect(fixture.componentInstance.marketIndicators()).toEqual([]);
  });
});
