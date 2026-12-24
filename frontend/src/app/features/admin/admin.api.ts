import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../core/api/api-url.token';
import { Corretora, CorretoraCreateRequest, CorretoraUpdateRequest } from '../../core/api/api.models';

export interface AdminUser { id: number; nome: string; email: string; perfil: 'USER' | 'ADMIN'; ativo: boolean; }
export interface AdminCreateUserRequest { nome: string; email: string; senha: string; confirmacaoSenha: string; }
export interface AdminUpdateUserRequest { nome: string; email: string; perfil: 'USER' | 'ADMIN'; }
export interface AdminPasswordRequest { senha: string; confirmacaoSenha: string; }

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  users(): Observable<AdminUser[]> { return this.http.get<AdminUser[]>(`${this.baseUrl}/admin/usuarios`); }
  user(id: number): Observable<AdminUser> { return this.http.get<AdminUser>(`${this.baseUrl}/admin/usuarios/${id}`); }
  createUser(request: AdminCreateUserRequest): Observable<AdminUser> { return this.http.post<AdminUser>(`${this.baseUrl}/admin/usuarios`, request); }
  updateUser(id: number, request: AdminUpdateUserRequest): Observable<AdminUser> { return this.http.put<AdminUser>(`${this.baseUrl}/admin/usuarios/${id}`, request); }
  setUserStatus(id: number, ativo: boolean): Observable<AdminUser> { return this.http.patch<AdminUser>(`${this.baseUrl}/admin/usuarios/${id}/status`, { ativo }); }
  changePassword(id: number, request: AdminPasswordRequest): Observable<void> { return this.http.put<void>(`${this.baseUrl}/admin/usuarios/${id}/senha`, request); }
  brokers(page = 0, size = 20): Observable<{ content: Corretora[]; page: number; size: number; totalElements: number; totalPages: number }> {
    return this.http.get<{ content: Corretora[]; page: number; size: number; totalElements: number; totalPages: number }>(`${this.baseUrl}/corretoras?page=${page}&size=${size}`);
  }
  createBroker(request: CorretoraCreateRequest): Observable<Corretora> { return this.http.post<Corretora>(`${this.baseUrl}/corretoras`, request); }
  updateBroker(id: number, request: CorretoraUpdateRequest): Observable<Corretora> { return this.http.put<Corretora>(`${this.baseUrl}/corretoras/${id}`, request); }
  revalidateBroker(id: number): Observable<Corretora> { return this.http.post<Corretora>(`${this.baseUrl}/corretoras/${id}/revalidacao-empresarial`, {}); }
  deleteBroker(id: number): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/corretoras/${id}`); }
}
