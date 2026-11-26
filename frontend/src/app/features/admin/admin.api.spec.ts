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
});
