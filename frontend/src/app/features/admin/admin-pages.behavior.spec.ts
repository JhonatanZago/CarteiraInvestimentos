import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { NotificationService } from '../../core/feedback/notification.service';
import { AdminApiService } from './admin.api';
import { AdminBrokersPage } from './admin-brokers.page';
import { AdminUsersPage } from './admin-users.page';

const adminUser = { id: 1, nome: 'Ana', email: 'ana@example.com', perfil: 'USER' as const, ativo: true };
const broker = { id: 7, cnpj: '12.345', nomeFantasia: 'Broker', razaoSocial: 'Broker SA', cep: '12345-678', numero: '10' } as any;

describe('AdminUsersPage behavior', () => {
  it('creates, edits and toggles users with visible state changes', async () => {
    const api = { users: () => of([adminUser]), createUser: vi.fn(() => of({ ...adminUser, id: 2 })), updateUser: vi.fn(() => of({ ...adminUser, nome: 'Editada' })), setUserStatus: vi.fn(() => of({ ...adminUser, ativo: false })), changePassword: vi.fn(() => of(void 0)) };
    await TestBed.configureTestingModule({ imports: [AdminUsersPage], providers: [{ provide: AdminApiService, useValue: api }, { provide: NotificationService, useValue: { show: vi.fn() } }] }).compileComponents();
    const fixture = TestBed.createComponent(AdminUsersPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Ana');
    page.edit(adminUser); expect(page.form.controls.senha.disabled).toBe(false); page.form.setValue({ nome: 'Editada', email: 'editada@example.com', perfil: 'ADMIN', senha: '', confirmacaoSenha: '' }); page.save(); expect(api.updateUser).toHaveBeenCalled();
    page.clear(); page.form.setValue({ nome: 'Nova', email: 'nova@example.com', perfil: 'USER', senha: 'secret', confirmacaoSenha: 'secret' }); page.save(); expect(api.createUser).toHaveBeenCalled();
    page.toggleStatus(adminUser); expect(api.setUserStatus).toHaveBeenCalledWith(1, false); expect(page.items().find(item => item.id === 1)?.ativo).toBe(false);
  });

  it('handles password confirmation and API failures', async () => {
    const notice = { show: vi.fn() };
    const api = { users: () => throwError(() => new Error('network')), changePassword: () => throwError(() => new Error('denied')), createUser: () => throwError(() => new Error('invalid')) };
    await TestBed.configureTestingModule({ imports: [AdminUsersPage], providers: [{ provide: AdminApiService, useValue: api }, { provide: NotificationService, useValue: notice } ] }).compileComponents();
    const page = TestBed.createComponent(AdminUsersPage).componentInstance;
    page.passwordUser.set(adminUser); page.passwordForm.setValue({ senha: 'one', confirmacaoSenha: 'two' }); expect(page.passwordsMatch()).toBe(false); page.changePassword();
    page.passwordForm.setValue({ senha: 'one', confirmacaoSenha: 'one' }); page.changePassword(); expect(notice.show).toHaveBeenCalledWith('Não foi possível alterar a senha.', 'error');
    page.clear(); page.form.setValue({ nome: 'Nova', email: 'nova@example.com', perfil: 'USER', senha: 'one', confirmacaoSenha: 'one' }); page.save(); expect(notice.show).toHaveBeenCalledWith('Não foi possível salvar o usuário.', 'error');
  });
});

describe('AdminBrokersPage behavior', () => {
  it('creates, edits, revalidates and removes a broker', async () => {
    const api = { brokers: () => of({ content: [broker] }), createBroker: vi.fn(() => of(broker)), updateBroker: vi.fn(() => of({ ...broker, numero: '20' })), revalidateBroker: vi.fn(() => of({ ...broker, statusValidacao: 'VALIDADA' })), deleteBroker: vi.fn(() => of(void 0)) };
    await TestBed.configureTestingModule({ imports: [AdminBrokersPage], providers: [{ provide: AdminApiService, useValue: api }, { provide: NotificationService, useValue: { show: vi.fn() } }] }).compileComponents();
    const fixture = TestBed.createComponent(AdminBrokersPage);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Broker');
    page.edit(broker); fixture.detectChanges(); expect(fixture.nativeElement.textContent).toContain('Editar corretora'); expect(page.form.controls.cnpj.disabled).toBe(true); page.form.patchValue({ numero: '20' }); page.save(); expect(api.updateBroker).toHaveBeenCalledWith(7, expect.objectContaining({ numero: '20' }));
    page.clear(); page.form.setValue({ cnpj: '12.345', cep: '12345-678', numero: '10', complemento: '', email: '', telefone: '', website: '' }); page.save(); expect(api.createBroker).toHaveBeenCalledWith(expect.objectContaining({ cnpj: '12345', cep: '12345678' }));
    page.revalidate(broker); expect(page.items()[0].statusValidacao).toBe('VALIDADA');
    vi.spyOn(window, 'confirm').mockReturnValue(true); page.remove(broker); expect(page.items()).toEqual([]);
  });

  it('reports broker failures and prevents actions while busy', async () => {
    const notice = { show: vi.fn() };
    const failure = () => throwError(() => new Error('offline'));
    const api = { brokers: failure, createBroker: vi.fn(failure), revalidateBroker: vi.fn(failure), deleteBroker: vi.fn(failure) };
    await TestBed.configureTestingModule({ imports: [AdminBrokersPage], providers: [{ provide: AdminApiService, useValue: api }, { provide: NotificationService, useValue: notice }] }).compileComponents();
    const page = TestBed.createComponent(AdminBrokersPage).componentInstance;
    expect(page.loading()).toBe(false);
    expect(notice.show).toHaveBeenCalledWith('Não foi possível carregar as corretoras.', 'error');
    page.save();
    expect(api.createBroker).not.toHaveBeenCalled();
    page.form.patchValue({ numero: '10' });
    page.save();
    expect(notice.show).toHaveBeenCalledWith('Não foi possível salvar a corretora.', 'error');
    page.busy.set(7);
    page.revalidate(broker);
    expect(api.revalidateBroker).not.toHaveBeenCalled();
    page.busy.set(null);
    page.revalidate(broker);
    expect(notice.show).toHaveBeenCalledWith('Não foi possível revalidar a corretora.', 'error');
    const confirmation = vi.spyOn(window, 'confirm').mockReturnValue(true);
    page.remove(broker);
    expect(notice.show).toHaveBeenCalledWith('Não foi possível excluir a corretora.', 'error');
    expect(page.busy()).toBeNull();
    confirmation.mockRestore();
  });

  it('lets an administrator edit and cancel a broker from the list', async () => {
    const api = { brokers: () => of({ content: [broker] }) };
    await TestBed.configureTestingModule({ imports: [AdminBrokersPage], providers: [{ provide: AdminApiService, useValue: api }] }).compileComponents();
    const fixture = TestBed.createComponent(AdminBrokersPage);
    fixture.detectChanges();
    const button = (label: string) => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button')).find(item => item.textContent?.trim() === label)!;
    button('Editar').click(); fixture.detectChanges();
    expect(fixture.componentInstance.editing()?.id).toBe(7);
    expect(fixture.nativeElement.textContent).toContain('Editar corretora');
    button('Cancelar').click(); fixture.detectChanges();
    expect(fixture.componentInstance.editing()).toBeNull();
    expect(fixture.componentInstance.form.controls.cnpj.enabled).toBe(true);
  });
});
