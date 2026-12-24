import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, authApi, getAccessToken, setAccessToken } from './api-client';

describe('api client',()=>{
  afterEach(()=>{vi.restoreAllMocks();setAccessToken(null)});
  it('sends bearer token and parses JSON',async()=>{setAccessToken('token');vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response('{"ok":true}',{status:200}));await expect(apiRequest<{ok:boolean}>('/x')).resolves.toEqual({ok:true});expect(fetch).toHaveBeenCalledWith('/api/v1/x',expect.objectContaining({credentials:'include',headers:expect.any(Headers)}));});
  it('logs in and keeps only the access token in memory',async()=>{vi.spyOn(globalThis,'fetch').mockResolvedValue(new Response('{"accessToken":"abc","expiresInSeconds":60,"usuario":{"id":1,"nome":"A","email":"a@a","perfil":"USER"}}',{status:200}));await authApi.login({email:'a@a',senha:'x',manterConectado:false});expect(getAccessToken()).toBe('abc');});
  it('refreshes once after an unauthorized response',async()=>{const spy=vi.spyOn(globalThis,'fetch').mockResolvedValueOnce(new Response('',{status:401})).mockResolvedValueOnce(new Response('{"accessToken":"new","expiresInSeconds":60,"usuario":{"id":1,"nome":"A","email":"a@a","perfil":"USER"}}',{status:200})).mockResolvedValueOnce(new Response('{"value":1}',{status:200}));await expect(apiRequest<{value:number}>('/private')).resolves.toEqual({value:1});expect(spy).toHaveBeenCalledTimes(3);});
});
