import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `<section class="page admin-page"><header class="page-header"><div><span class="eyebrow">CONTROLE E GOVERNANÇA</span><h1>Painel administrativo</h1><p class="muted">Gerencie acessos e dados de referência do investimento.</p></div></header><section class="admin-grid"><a class="panel admin-card" routerLink="/admin/usuarios"><span class="admin-card-icon">♙</span><strong>Usuários</strong><span>Cadastro, status, perfil e credenciais administrativas.</span></a><a class="panel admin-card" routerLink="/admin/corretoras"><span class="admin-card-icon">▦</span><strong>Corretoras</strong><span>Cadastre, edite, revalide e remova corretoras.</span></a></section></section>`,
})
export class AdminPage {}
