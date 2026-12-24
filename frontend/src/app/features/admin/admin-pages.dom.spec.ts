import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { NotificationService } from '../../core/feedback/notification.service';
import { AdminApiService } from './admin.api';
import { AdminBrokersPage } from './admin-brokers.page';
import { AdminUsersPage } from './admin-users.page';

const user = { id: 1, nome: 'Ana', email: 'ana@example.com', perfil: 'USER' as const, ativo: true };
const broker = { id: 7, cnpj: '12.345', nomeFantasia: 'Broker', razaoSocial: 'Broker SA', cep: '12345-678', numero: '10' } as any;

describe('administration pages in Chromium', () => {
  it('drives password confirmation and status controls through the DOM', async () => {
    const api = { users: () => of([user, { ...user, id: 2, nome: 'Bia', perfil: 'ADMIN' as const, ativo: false }]), setUserStatus: vi.fn(() => of({ ...user, ativo: false })), changePassword: vi.fn(() => of(void 0)) };
    await TestBed.configureTestingModule({ imports: [AdminUsersPage], providers: [{ provide: AdminApiService, useValue: api }, { provide: NotificationService, useValue: { show: vi.fn() } }] }).compileComponents();
    const fixture = TestBed.createComponent(AdminUsersPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(fixture.nativeElement.textContent).toContain('Inativo');

    const findButton = (name: string) => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button')).find(button => button.textContent?.includes(name));
    findButton('Desativar')?.click();
    fixture.detectChanges();
    expect(api.setUserStatus).toHaveBeenCalledWith(1, false);
    findButton('Alterar senha')?.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).not.toBeNull();
    findButton('Cancelar')?.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).toBeNull();

    findButton('Alterar senha')?.click();
    fixture.detectChanges();
    findButton('Continuar')?.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nova senha de Ana');
    const page = fixture.componentInstance;
    page.passwordForm.setValue({ senha: 'Senha123!', confirmacaoSenha: 'Diferente123!' });
    page.passwordForm.markAsDirty();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('conferem.');
    page.passwordForm.setValue({ senha: 'Senha123!', confirmacaoSenha: 'Senha123!' });
    fixture.detectChanges();
    (fixture.nativeElement.querySelectorAll('.admin-form form')[1] as HTMLFormElement).dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.componentInstance.changePassword();
    await fixture.whenStable();
    expect(api.changePassword).toHaveBeenCalledWith(1, { senha: 'Senha123!', confirmacaoSenha: 'Senha123!' });
  });

  it('keeps broker editing, revalidation and delete confirmation visible', async () => {
    const api = { brokers: () => of({ content: [broker] }), revalidateBroker: vi.fn(() => of(broker)), deleteBroker: vi.fn(() => of(void 0)) };
    await TestBed.configureTestingModule({ imports: [AdminBrokersPage], providers: [{ provide: AdminApiService, useValue: api }, { provide: NotificationService, useValue: { show: vi.fn() } }] }).compileComponents();
    const fixture = TestBed.createComponent(AdminBrokersPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Broker SA');
    const findButton = (name: string) => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button')).find(button => button.textContent?.includes(name));
    findButton('Editar')?.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('identidade');
    expect(fixture.componentInstance.form.controls.cnpj.disabled).toBe(true);
    expect(fixture.nativeElement.querySelector('[formControlName="cnpj"]')).toBeNull();
    findButton('Cancelar')?.click();
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('[formControlName="cnpj"]') as HTMLInputElement).disabled).toBe(false);
    findButton('Revalidar')?.click();
    expect(api.revalidateBroker).toHaveBeenCalledWith(7);

    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    findButton('Excluir')?.click();
    expect(api.deleteBroker).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    findButton('Excluir')?.click();
    expect(api.deleteBroker).toHaveBeenCalledWith(7);
    confirm.mockRestore();
  });

  it('shows a backend conflict when a broker is still linked', async () => {
    const notice = { show: vi.fn() };
    const api = { brokers: () => of({ content: [broker] }), deleteBroker: () => throwError(() => ({ status: 409, error: { message: 'Corretora vinculada' } })) };
    await TestBed.configureTestingModule({ imports: [AdminBrokersPage], providers: [{ provide: AdminApiService, useValue: api }, { provide: NotificationService, useValue: notice }] }).compileComponents();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const page = TestBed.createComponent(AdminBrokersPage).componentInstance;
    page.remove(broker);
    expect(notice.show).toHaveBeenCalledWith('Corretora vinculada', 'error');
    expect(page.items()).toEqual([broker]);
  });
});
