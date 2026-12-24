import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { appConfig } from './app.config';
import { routes } from './app.routes';
import { AdminPage } from './features/admin/admin.page';
import { AuthLayoutComponent } from './layouts/auth-layout.component';
import { environment as productionEnvironment } from '../environments/environment.prod';
import { ApplicationInitStatus } from '@angular/core';
import { AuthService } from './core/auth/auth.service';
import { of } from 'rxjs';
import { vi } from 'vitest';

describe('application wiring', () => {
  it('restores authentication during application initialization', async () => {
    const restore = vi.fn(() => of(null));
    TestBed.configureTestingModule({ providers: [...appConfig.providers, { provide: AuthService, useValue: { restore } }] });
    await TestBed.inject(ApplicationInitStatus).donePromise;
    expect(restore).toHaveBeenCalledOnce();
  });
  it('registers the app initializer, HTTP interceptors and guarded routes', () => {
    expect(appConfig.providers).toHaveLength(4);
    expect(productionEnvironment.production).toBe(true);
    const admin = routes.flatMap(route => route.children ?? []).find(route => route.path === 'admin');
    expect(admin?.canActivate).toHaveLength(1);
    expect(admin?.children?.map(route => route.path)).toEqual(['', 'usuarios', 'corretoras']);
    expect(routes.flatMap(route => route.children ?? []).map(route => route.path)).toContain('vendas');
  });

  it('renders the administrative destinations and auth router host in Chromium', async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPage, AuthLayoutComponent],
      providers: [provideRouter(routes)],
    }).compileComponents();

    const admin = TestBed.createComponent(AdminPage);
    admin.detectChanges();
    expect(Array.from((admin.nativeElement as HTMLElement).querySelectorAll('a')).map(link => link.getAttribute('href')))
      .toEqual(['/admin/usuarios', '/admin/corretoras']);
    const auth = TestBed.createComponent(AuthLayoutComponent);
    auth.detectChanges();
    expect(auth.nativeElement.querySelector('router-outlet')).not.toBeNull();
  });
});
