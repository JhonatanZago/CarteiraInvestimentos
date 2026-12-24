import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';
import { adminGuard } from './admin.guard';

describe('adminGuard', () => {
  function run(user: { perfil: 'USER' | 'ADMIN' } | null, authenticated: boolean) {
    const router = { createUrlTree: (commands: unknown[], extras?: unknown) => ({ commands, extras }) };
    TestBed.configureTestingModule({ providers: [{ provide: AuthService, useValue: { user: signal(user), isAuthenticated: authenticated } }, { provide: Router, useValue: router }] });
    return TestBed.runInInjectionContext(() => adminGuard({} as never, { url: '/admin' } as never));
  }

  it('allows an authenticated ADMIN', () => expect(run({ perfil: 'ADMIN' }, true)).toBe(true));
  it('redirects an authenticated USER', () => expect(run({ perfil: 'USER' }, true)).toEqual({ commands: ['/visao-geral'], extras: undefined }));
  it('redirects an anonymous user to login with return URL', () => expect(run(null, false)).toEqual({ commands: ['/login'], extras: { queryParams: { returnUrl: '/admin' } } }));
});
