import { HttpClient, HttpContext, HttpRequest, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { throwError } from 'rxjs';
import { afterEach, describe, expect, it } from 'vitest';
import { API_BASE_URL } from '../api/api-url.token';
import { apiErrorInterceptor } from '../api/api-error.interceptor';
import { SILENT_HTTP_ERROR } from '../api/silent-http-error';
import { NotificationService } from '../feedback/notification.service';
import { authGuard, guestGuard } from './auth.guards';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from './auth.service';

describe('auth and API boundaries', () => {
  afterEach(() => TestBed.resetTestingModule());
  it.each([
    ['anonymous', null, false, ['/login']],
    ['authenticated', { id: 1, nome: 'Ana', email: 'ana@example.com', perfil: 'USER' }, true, true],
  ])('authGuard returns the expected decision for %s', (_name, user, authenticated, expected) => {
    const router = { createUrlTree: (commands: unknown[], extras?: unknown) => ({ commands, extras }) };
    TestBed.configureTestingModule({ providers: [{ provide: AuthService, useValue: { user: signal(user), isAuthenticated: authenticated } }, { provide: Router, useValue: router }] });
    const result = TestBed.runInInjectionContext(() => authGuard({} as never, { url: '/carteiras' } as never));
    if (expected === true) expect(result).toBe(true);
    else expect(result).toEqual({ commands: expected, extras: { queryParams: { returnUrl: '/carteiras' } } });
  });
  it('guestGuard redirects an authenticated session and allows guests', () => {
    const router = { createUrlTree: (commands: unknown[]) => ({ commands }) };
    TestBed.configureTestingModule({ providers: [{ provide: AuthService, useValue: { isAuthenticated: true } }, { provide: Router, useValue: router }] });
    expect(TestBed.runInInjectionContext(() => guestGuard({} as never, {} as never))).toEqual({ commands: ['/visao-geral'] });
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: AuthService, useValue: { isAuthenticated: false } }, { provide: Router, useValue: router }] });
    expect(TestBed.runInInjectionContext(() => guestGuard({} as never, {} as never))).toBe(true);
  });
  it('adds the token to protected requests and retries after refresh', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api/v1' }, { provide: Router, useValue: {} }] });
    const auth = TestBed.inject(AuthService); const http = TestBed.inject(HttpTestingController); const client = TestBed.inject(HttpClient);
    auth.login({ email: 'a@b.com', senha: 'x', manterConectado: false }).subscribe();
    http.expectOne('/api/v1/auth/login').flush({ accessToken: 'old', expiresInSeconds: 60, usuario: { id: 1, nome: 'A', email: 'a@b.com', perfil: 'USER' } });
    let received: unknown;
    client.get('/private').subscribe(value => received = value);
    const first = http.expectOne('/private');
    expect(first.request.headers.get('Authorization')).toBe('Bearer old');
    first.flush({}, { status: 401, statusText: 'Unauthorized' });
    http.expectOne('/api/v1/auth/refresh').flush({ accessToken: 'new', expiresInSeconds: 60, usuario: { id: 1, nome: 'A', email: 'a@b.com', perfil: 'USER' } });
    const retry = http.expectOne('/private');
    expect(retry.request.headers.get('Authorization')).toBe('Bearer new');
    retry.flush({ ok: true });
    expect(received).toEqual({ ok: true });
  });
  it('clears the session when refresh after 401 is rejected', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api/v1' }, { provide: Router, useValue: {} }] });
    const auth = TestBed.inject(AuthService); const http = TestBed.inject(HttpTestingController); const client = TestBed.inject(HttpClient);
    auth.login({ email: 'a@b.com', senha: 'x', manterConectado: false }).subscribe();
    http.expectOne('/api/v1/auth/login').flush({ accessToken: 'old', expiresInSeconds: 60, usuario: { id: 1, nome: 'A', email: 'a@b.com', perfil: 'USER' } });
    client.get('/private').subscribe({ error: () => undefined });
    http.expectOne('/private').flush({}, { status: 401, statusText: 'Unauthorized' });
    http.expectOne('/api/v1/auth/refresh').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.token).toBeNull(); expect(auth.user()).toBeNull();
  });
  it('maps HTTP errors and suppresses notifications for silent requests', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([apiErrorInterceptor])), provideHttpClientTesting(), { provide: NotificationService, useClass: NotificationService }] });
    const http = TestBed.inject(HttpTestingController); const notifications = TestBed.inject(NotificationService); const client = TestBed.inject(HttpClient);
    client.get('/protected').subscribe({ error: (error: { code: string }) => expect(error.code).toBe('FORBIDDEN') });
    http.expectOne('/protected').flush({ code: 'FORBIDDEN' }, { status: 403, statusText: 'Forbidden' });
    expect(notifications.notifications().length).toBe(1);
    client.get('/silent', { context: new HttpContext().set(SILENT_HTTP_ERROR, true) }).subscribe({ error: () => undefined });
    http.expectOne('/silent').flush({}, { status: 500, statusText: 'Server Error' });
    expect(notifications.notifications().length).toBe(1);
  });

  it('rethrows a non-HTTP failure without creating an API notification', () => {
    const failure = new Error('network failure');
    TestBed.configureTestingModule({ providers: [{ provide: NotificationService, useClass: NotificationService }] });
    const notifications = TestBed.inject(NotificationService);
    TestBed.runInInjectionContext(() => apiErrorInterceptor(new HttpRequest('GET', '/network'), () => throwError(() => failure)))
      .subscribe({ error: error => expect(error).toBe(failure) });
    expect(notifications.notifications()).toHaveLength(0);
  });
});
