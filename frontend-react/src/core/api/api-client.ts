import type { ApiErrorResponse, AuthUser, LoginResponse } from './models';

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
let accessToken: string | null = null;
let refreshPromise: Promise<LoginResponse> | null = null;
let onSessionCleared: (() => void) | undefined;

export function setAccessToken(token: string | null) { accessToken = token; }
export function setSessionClearHandler(handler: (() => void) | undefined) { onSessionCleared = handler; }
export function getAccessToken() { return accessToken; }

async function parseError(response: Response): Promise<Error & { details?: ApiErrorResponse; status?: number }> {
  let details: ApiErrorResponse | undefined;
  try { details = await response.json() as ApiErrorResponse; } catch { /* non-json error */ }
  const error = new Error(details?.message ?? `Erro ${response.status}`) as Error & { details?: ApiErrorResponse; status?: number };
  error.details = details; error.status = response.status; return error;
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (accessToken && !path.includes('/auth/')) headers.set('Authorization', `Bearer ${accessToken}`);
  headers.set('Content-Type', 'application/json');
  const response = await fetch(`${baseUrl}${path}`, { ...init, headers, credentials: 'include' });
  if (response.status === 401 && retry && !path.includes('/auth/')) {
    try { await refresh(); return request<T>(path, init, false); }
    catch (error) { accessToken = null; onSessionCleared?.(); throw error; }
  }
  if (!response.ok) throw await parseError(response);
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function apiRequest<T>(path: string, init?: RequestInit) { return request<T>(path, init); }

export async function refresh() {
  if (!refreshPromise) refreshPromise = request<LoginResponse>('/auth/refresh', { method: 'POST', body: '{}' }, false).then(result => { accessToken = result.accessToken; return result; }).finally(() => { refreshPromise = null; });
  return refreshPromise;
}

export const authApi = {
  login: (body: unknown) => request<LoginResponse>('/auth/login', { method: 'POST', body: JSON.stringify(body) }).then(result => { accessToken = result.accessToken; return result; }),
  register: (body: unknown) => request<AuthUser>('/auth/cadastro', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request<AuthUser>('/auth/me'),
  refresh,
  logout: () => request<void>('/auth/logout', { method: 'POST', body: '{}' }).catch(() => undefined).finally(() => { accessToken = null; onSessionCleared?.(); }),
  forgotPassword: (email: string) => request<void>('/auth/esqueci-minha-senha', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (body: { senha: string; confirmacaoSenha: string; token: string }) => request<void>('/auth/redefinir-senha', { method: 'POST', body: JSON.stringify(body) }),
};
