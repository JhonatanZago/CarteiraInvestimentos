import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { AdminApiService } from './admin.api';
import { AdminUsersPage } from './admin-users.page';

describe('AdminUsersPage', () => {
  it('asks for confirmation before showing the password form', async () => {
    await TestBed.configureTestingModule({ imports: [AdminUsersPage], providers: [{ provide: AdminApiService, useValue: { users: () => of([]) } }] }).compileComponents();
    const fixture = TestBed.createComponent(AdminUsersPage);
    const page = fixture.componentInstance;
    page.requestPassword({ id: 7, nome: 'Ana', email: 'ana@example.com', perfil: 'USER', ativo: true });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Alterar senha?');
    expect(fixture.nativeElement.textContent).not.toContain('Nova senha de Ana');
    page.openPasswordForm();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nova senha de Ana');
  });

  it('validates and sends the administrative password change', async () => {
    let request: unknown;
    await TestBed.configureTestingModule({ imports: [AdminUsersPage], providers: [{ provide: AdminApiService, useValue: { users: () => of([]), changePassword: (_id: number, value: unknown) => { request = value; return of(void 0); } } }] }).compileComponents();
    const page = TestBed.createComponent(AdminUsersPage).componentInstance;
    page.passwordUser.set({ id: 7, nome: 'Ana', email: 'ana@example.com', perfil: 'USER', ativo: true });
    page.passwordForm.setValue({ senha: 'NovaSenha123!', confirmacaoSenha: 'NovaSenha123!' });
    page.changePassword();
    expect(request).toEqual({ senha: 'NovaSenha123!', confirmacaoSenha: 'NovaSenha123!' });
    expect(page.passwordUser()).toBeNull();
  });

  it('does not submit mismatched passwords', async () => {
    let called = false;
    await TestBed.configureTestingModule({ imports: [AdminUsersPage], providers: [{ provide: AdminApiService, useValue: { users: () => of([]), changePassword: () => { called = true; return of(void 0); } } }] }).compileComponents();
    const page = TestBed.createComponent(AdminUsersPage).componentInstance;
    page.passwordUser.set({ id: 7, nome: 'Ana', email: 'ana@example.com', perfil: 'USER', ativo: true });
    page.passwordForm.setValue({ senha: 'one', confirmacaoSenha: 'two' });
    page.changePassword();
    expect(called).toBe(false);
    expect(page.passwordUser()).not.toBeNull();
  });
});
