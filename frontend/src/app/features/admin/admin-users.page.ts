import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AdminApiService, AdminUser } from './admin.api';
import { NotificationService } from '../../core/feedback/notification.service';
import { ConfirmDialogComponent, EmptyStateComponent, LoadingComponent } from '../../shared/feedback.component';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, ConfirmDialogComponent, EmptyStateComponent, LoadingComponent],
  template: `<section class="page admin-page">
    <header class="page-header"><div><span class="eyebrow">ADMINISTRAÇÃO</span><h1>Usuários</h1><p class="muted">Gerencie perfis, acesso e credenciais.</p></div></header>
    <section class="panel admin-form"><h2>{{ editing() ? 'Editar usuário' : 'Cadastrar usuário' }}</h2>
      <form [formGroup]="form" (ngSubmit)="save()"><label>Nome<input formControlName="nome" /></label><label>E-mail<input type="email" formControlName="email" /></label>
        @if (editing()) { <label>Perfil<select formControlName="perfil"><option value="USER">USER</option><option value="ADMIN">ADMIN</option></select></label> }
        @else { <label>Senha<input type="password" formControlName="senha" /></label><label>Confirmar senha<input type="password" formControlName="confirmacaoSenha" /></label> }
        <div class="form-actions"><button [disabled]="form.invalid || saving()">{{ saving() ? 'Salvando…' : 'Salvar usuário' }}</button>@if(editing()){<button type="button" class="secondary" (click)="clear()">Cancelar</button>}</div>
      </form>
    </section>
    @if(loading()){<app-loading />} @else if(!items().length){<app-empty-state title="Nenhum usuário" detail="Cadastre o primeiro usuário administrativo." />} @else {
      <section class="panel"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Status</th><th>Ações</th></tr></thead><tbody>
        @for(item of items(); track item.id){<tr tabindex="0"><td>{{item.nome}}</td><td>{{item.email}}</td><td>{{item.perfil}}</td><td>{{item.ativo ? 'Ativo' : 'Inativo'}}</td><td><button type="button" class="secondary" (click)="edit(item)">Editar</button><button type="button" class="secondary" (click)="requestPassword(item)">Alterar senha</button><button type="button" class="secondary" [disabled]="busyUserId()===item.id" (click)="toggleStatus(item)">{{busyUserId()===item.id?'Salvando…':(item.ativo?'Desativar':'Ativar')}}</button></td></tr>}
      </tbody></table></section>
    }
    <app-confirm-dialog [open]="!!pendingPassword()" title="Alterar senha?" [detail]="pendingPassword() ? 'A senha de ' + pendingPassword()!.nome + ' será substituída.' : ''" confirmLabel="Continuar" (cancelled)="pendingPassword.set(null)" (confirmed)="openPasswordForm()" />
    @if(passwordUser()){<section class="panel admin-form"><h2>Nova senha de {{passwordUser()!.nome}}</h2><form [formGroup]="passwordForm" (ngSubmit)="changePassword()"><label>Senha<input type="password" formControlName="senha" /></label><label>Confirmar senha<input type="password" formControlName="confirmacaoSenha" /></label>@if(passwordForm.dirty && !passwordsMatch()){<p role="alert">As senhas não conferem.</p>}<div class="form-actions"><button type="submit" [disabled]="passwordForm.invalid || !passwordsMatch() || saving()">Salvar senha</button><button type="button" class="secondary" (click)="passwordUser.set(null)">Cancelar</button></div></form></section>}
  </section>`,
})
export class AdminUsersPage {
  private readonly api = inject(AdminApiService); private readonly fb = inject(FormBuilder); private readonly notice = inject(NotificationService);
  readonly items = signal<AdminUser[]>([]); readonly loading = signal(true); readonly saving = signal(false); readonly busyUserId = signal<number | null>(null); readonly editing = signal<AdminUser | null>(null); readonly pendingPassword = signal<AdminUser | null>(null); readonly passwordUser = signal<AdminUser | null>(null);
  readonly form = this.fb.nonNullable.group({ nome: ['', Validators.required], email: ['', [Validators.required, Validators.email]], perfil: ['USER' as 'USER' | 'ADMIN'], senha: ['', Validators.required], confirmacaoSenha: ['', Validators.required] });
  readonly passwordForm = this.fb.nonNullable.group({ senha: ['', Validators.required], confirmacaoSenha: ['', Validators.required] });
  constructor() { this.load(); }
  load(): void { this.loading.set(true); this.api.users().pipe(finalize(() => this.loading.set(false))).subscribe({ next: users => this.items.set(users), error: () => this.notice.show('Não foi possível carregar os usuários.', 'error') }); }
  edit(item: AdminUser): void { this.editing.set(item); this.form.patchValue({ nome: item.nome, email: item.email, perfil: item.perfil }); this.form.controls.senha.clearValidators(); this.form.controls.confirmacaoSenha.clearValidators(); this.form.controls.senha.updateValueAndValidity(); this.form.controls.confirmacaoSenha.updateValueAndValidity(); }
  clear(): void { this.editing.set(null); this.form.reset({ nome: '', email: '', perfil: 'USER', senha: '', confirmacaoSenha: '' }); this.form.controls.senha.setValidators(Validators.required); this.form.controls.confirmacaoSenha.setValidators(Validators.required); this.form.controls.senha.updateValueAndValidity(); this.form.controls.confirmacaoSenha.updateValueAndValidity(); }
  save(): void { if (this.form.invalid || this.saving()) return; this.saving.set(true); const v = this.form.getRawValue(); const current = this.editing(); const request = current ? this.api.updateUser(current.id, { nome: v.nome, email: v.email, perfil: v.perfil }) : this.api.createUser({ nome: v.nome, email: v.email, senha: v.senha, confirmacaoSenha: v.confirmacaoSenha }); request.pipe(finalize(() => this.saving.set(false))).subscribe({ next: user => { this.items.update(items => current ? items.map(item => item.id === user.id ? user : item) : [user, ...items]); this.notice.show('Usuário salvo.', 'success'); this.clear(); }, error: () => this.notice.show('Não foi possível salvar o usuário.', 'error') }); }
  requestPassword(item: AdminUser): void { this.pendingPassword.set(item); }
  openPasswordForm(): void { this.passwordUser.set(this.pendingPassword()); this.pendingPassword.set(null); this.passwordForm.reset({ senha: '', confirmacaoSenha: '' }); }
  passwordsMatch(): boolean { const value = this.passwordForm.getRawValue(); return value.senha === value.confirmacaoSenha; }
  changePassword(): void { const user = this.passwordUser(); if (!user || this.passwordForm.invalid || !this.passwordsMatch() || this.saving()) return; this.saving.set(true); this.api.changePassword(user.id, this.passwordForm.getRawValue()).pipe(finalize(() => this.saving.set(false))).subscribe({ next: () => { this.passwordUser.set(null); this.notice.show('Senha alterada.', 'success'); }, error: () => this.notice.show('Não foi possível alterar a senha.', 'error') }); }
  toggleStatus(item: AdminUser): void { if (this.busyUserId()) return; this.busyUserId.set(item.id); this.api.setUserStatus(item.id, !item.ativo).pipe(finalize(() => this.busyUserId.set(null))).subscribe({ next: user => { this.items.update(items => items.map(current => current.id === user.id ? user : current)); this.notice.show('Status atualizado.', 'success'); }, error: () => this.notice.show('Não foi possível atualizar o status.', 'error') }); }
}
