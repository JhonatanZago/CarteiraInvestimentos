import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi, afterEach } from 'vitest';
import { API_BASE_URL } from '../../core/api/api-url.token';
import { AuthService } from '../../core/auth/auth.service';
import { ThemeService } from '../../core/theme/theme.service';
import { ForgotPasswordPage } from './forgot-password.page';
import { LoginPage } from './login/login.page';
import { RegisterPage } from './register/register.page';
import { ResetPasswordPage } from './reset-password.page';

describe('authentication pages', () => {
  const router = { navigateByUrl: vi.fn(() => Promise.resolve(true)) };
  const auth = { loading: signal(false), login: vi.fn(() => of({})), register: vi.fn(() => of({})) };
  const configure = (component: unknown) => TestBed.configureTestingModule({
    imports: [component as never],
    providers: [
      { provide: AuthService, useValue: auth }, { provide: Router, useValue: router },
      { provide: ThemeService, useValue: {} }, { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: { get: () => 'token-1' } } } },
      provideHttpClient(), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api/v1' },
    ],
  });
  afterEach(() => { TestBed.resetTestingModule(); vi.clearAllMocks(); });

  it('rejects invalid login locally and navigates after a valid login', () => {
    configure(LoginPage); const page = TestBed.createComponent(LoginPage).componentInstance;
    page.submit(); expect(auth.login).not.toHaveBeenCalled();
    page.form.setValue({ email: 'user@example.com', senha: 'secret', manterConectado: false }); page.submit();
    expect(auth.login).toHaveBeenCalledWith({ email: 'user@example.com', senha: 'secret', manterConectado: false });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/visao-geral');
  });

  it('validates register confirmation and submits matching credentials', () => {
    configure(RegisterPage); const page = TestBed.createComponent(RegisterPage).componentInstance;
    page.form.setValue({ nome: 'Ana', email: 'ana@example.com', senha: 'one', confirmacaoSenha: 'two' }); page.submit();
    expect(page.error).toContain('senhas'); expect(auth.register).not.toHaveBeenCalled();
    page.form.controls.confirmacaoSenha.setValue('one'); page.submit();
    expect(auth.register).toHaveBeenCalledWith(page.form.getRawValue()); expect(router.navigateByUrl).toHaveBeenCalledWith('/login');
  });

  it('submits forgot-password and reset-password requests with the route token', () => {
    configure(ForgotPasswordPage); const forgot = TestBed.createComponent(ForgotPasswordPage).componentInstance;
    const http = TestBed.inject(HttpTestingController); forgot.form.setValue({ email: 'ana@example.com' }); forgot.submit();
    const forgotRequest = http.expectOne('/api/v1/auth/esqueci-minha-senha'); expect(forgotRequest.request.method).toBe('POST'); forgotRequest.flush({}); expect(forgot.sent).toBe(true);
    TestBed.resetTestingModule(); configure(ResetPasswordPage); const reset = TestBed.createComponent(ResetPasswordPage).componentInstance;
    const resetHttp = TestBed.inject(HttpTestingController); reset.form.setValue({ senha: 'one', confirmacaoSenha: 'one' }); reset.submit();
    const resetRequest = resetHttp.expectOne('/api/v1/auth/redefinir-senha'); expect(resetRequest.request.body).toEqual({ senha: 'one', confirmacaoSenha: 'one', token: 'token-1' }); resetRequest.flush({}); expect(reset.done).toBe(true);
  });

  it('does not request password recovery with an invalid email', () => {
    configure(ForgotPasswordPage);
    const page = TestBed.createComponent(ForgotPasswordPage).componentInstance;
    page.form.setValue({ email: 'not-an-email' });
    page.submit();
    TestBed.inject(HttpTestingController).expectNone('/api/v1/auth/esqueci-minha-senha');
    expect(page.sent).toBe(false);
  });

  it('shows a server error when password reset fails', () => {
    configure(ResetPasswordPage);
    const page = TestBed.createComponent(ResetPasswordPage).componentInstance;
    page.submit();
    const http = TestBed.inject(HttpTestingController);
    http.expectNone('/api/v1/auth/redefinir-senha');
    page.form.setValue({ senha: 'one', confirmacaoSenha: 'one' });
    page.submit();
    http.expectOne('/api/v1/auth/redefinir-senha').flush({ message: 'Token expirado' }, { status: 400, statusText: 'Bad Request' });
    expect(page.error).toBe('Token expirado');
    expect(page.done).toBe(false);
  });

  it('shows login and registration errors without navigating', () => {
    auth.login.mockImplementationOnce(() => throwError(() => ({ error: { message: 'Credenciais inválidas' } })));
    configure(LoginPage);
    const login = TestBed.createComponent(LoginPage).componentInstance;
    login.form.setValue({ email: 'ana@example.com', senha: 'bad', manterConectado: false });
    login.submit();
    expect(login.error).toBe('Credenciais inválidas');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
    TestBed.resetTestingModule();
    auth.register.mockImplementationOnce(() => throwError(() => ({ error: { message: 'E-mail já cadastrado' } })));
    configure(RegisterPage);
    const register = TestBed.createComponent(RegisterPage).componentInstance;
    register.form.setValue({ nome: 'Ana', email: 'ana@example.com', senha: 'one', confirmacaoSenha: 'one' });
    register.submit();
    expect(register.error).toBe('E-mail já cadastrado');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('blocks registration while loading and shows a fallback error', () => {
    configure(RegisterPage);
    const page = TestBed.createComponent(RegisterPage).componentInstance;
    page.form.setValue({ nome: 'Ana', email: 'ana@example.com', senha: 'one', confirmacaoSenha: 'one' });
    auth.loading.set(true); page.submit(); expect(auth.register).not.toHaveBeenCalled();
    auth.loading.set(false);
    auth.register.mockImplementationOnce(() => throwError(() => ({})));
    page.submit(); expect(page.error).toContain('Não foi possível criar');
  });

  it('renders recovery confirmation after submitting the email form', () => {
    TestBed.configureTestingModule({ imports: [ForgotPasswordPage], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api/v1' }] });
    const fixture = TestBed.createComponent(ForgotPasswordPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Esqueci minha senha');
    fixture.componentInstance.form.setValue({ email: 'ana@example.com' });
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    TestBed.inject(HttpTestingController).expectOne('/api/v1/auth/esqueci-minha-senha').flush({});
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('você receberá as instruções');
  });

  it('renders the reset error and success states', () => {
    TestBed.configureTestingModule({ imports: [ResetPasswordPage], providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api/v1' }, { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: { get: () => null } } } }] });
    const fixture = TestBed.createComponent(ResetPasswordPage);
    fixture.detectChanges();
    fixture.componentInstance.form.setValue({ senha: 'one', confirmacaoSenha: 'one' });
    const form = fixture.nativeElement.querySelector('form');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne('/api/v1/auth/redefinir-senha');
    expect(request.request.body.token).toBe('');
    request.flush({}, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges(); expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('Não foi possível');
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    http.expectOne('/api/v1/auth/redefinir-senha').flush({});
    fixture.detectChanges(); expect(fixture.nativeElement.textContent).toContain('Senha redefinida');
  });
});
