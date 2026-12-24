import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, afterEach } from 'vitest';
import { API_BASE_URL } from '../../core/api/api-url.token';
import { AdminApiService } from './admin.api';

describe('AdminApiService', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('uses the backend administrative contracts', () => {
    TestBed.configureTestingModule({ providers: [AdminApiService, provideHttpClient(), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api/v1' }] });
    const api = TestBed.inject(AdminApiService); const http = TestBed.inject(HttpTestingController);
    api.updateBroker(7, { numero: '10', complemento: 'Sala 2' }).subscribe();
    const request = http.expectOne('/api/v1/corretoras/7');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ numero: '10', complemento: 'Sala 2' });
    request.flush({ id: 7 });
  });

  it('covers user administration and broker lifecycle endpoints', () => {
    TestBed.configureTestingModule({ providers: [AdminApiService, provideHttpClient(), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: '/api/v1' }] });
    const api = TestBed.inject(AdminApiService); const http = TestBed.inject(HttpTestingController);
    api.users().subscribe(); const users = http.expectOne('/api/v1/admin/usuarios'); expect(users.request.method).toBe('GET'); users.flush([]);
    api.user(2).subscribe(); const user = http.expectOne('/api/v1/admin/usuarios/2'); expect(user.request.method).toBe('GET'); user.flush({});
    api.createUser({ nome: 'User', email: 'user@example.com', senha: 'x', confirmacaoSenha: 'x' }).subscribe(); const createUser = http.expectOne('/api/v1/admin/usuarios'); expect(createUser.request.method).toBe('POST'); createUser.flush({});
    api.updateUser(2, { nome: 'Updated', email: 'user@example.com', perfil: 'USER' }).subscribe(); const updateUser = http.expectOne('/api/v1/admin/usuarios/2'); expect(updateUser.request.method).toBe('PUT'); updateUser.flush({});
    api.setUserStatus(2, false).subscribe(); const status = http.expectOne('/api/v1/admin/usuarios/2/status'); expect(status.request.method).toBe('PATCH'); expect(status.request.body).toEqual({ ativo: false }); status.flush({});
    api.changePassword(2, { senha: 'new', confirmacaoSenha: 'new' }).subscribe(); const password = http.expectOne('/api/v1/admin/usuarios/2/senha'); expect(password.request.method).toBe('PUT'); password.flush(null);
    api.brokers(3, 4).subscribe(); const brokers = http.expectOne('/api/v1/corretoras?page=3&size=4'); expect(brokers.request.method).toBe('GET'); brokers.flush({ content: [] });
    api.createBroker({ cnpj: '1', cep: '2', numero: '3', complemento: '' } as any).subscribe(); const createBroker = http.expectOne('/api/v1/corretoras'); expect(createBroker.request.method).toBe('POST'); createBroker.flush({});
    api.revalidateBroker(5).subscribe(); const revalidate = http.expectOne('/api/v1/corretoras/5/revalidacao-empresarial'); expect(revalidate.request.method).toBe('POST'); revalidate.flush({});
    api.deleteBroker(5).subscribe(); const deletion = http.expectOne('/api/v1/corretoras/5'); expect(deletion.request.method).toBe('DELETE'); deletion.flush(null);
  });
});
