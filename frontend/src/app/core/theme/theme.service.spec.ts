import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { describe, beforeEach, expect, it, vi } from 'vitest';
import { ThemeService } from './theme.service';

function createService(prefersDark = false): ThemeService {
  Object.defineProperty(window, 'matchMedia', { configurable: true, value: vi.fn(() => ({ matches: prefersDark })) });
  TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });
  return TestBed.inject(ThemeService);
}

describe('ThemeService', () => {
  beforeEach(() => {
    TestBed.resetTestingModule();
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('uses the reference dark theme on the first visit even when the system is light', () => {
    expect(createService().theme()).toBe('dark');
  });

  it('uses the system dark preference on the first visit', () => {
    expect(createService(true).theme()).toBe('dark');
  });

  it('prioritizes the saved preference over the system preference', () => {
    localStorage.setItem('carteira-investimento-theme-v2', 'light');
    expect(createService(true).theme()).toBe('light');
  });

  it('toggles light to dark, saves it and applies it to html', () => {
    localStorage.setItem('carteira-investimento-theme-v2', 'light');
    const service = createService();
    service.toggleTheme();
    expect(service.theme()).toBe('dark');
    expect(localStorage.getItem('carteira-investimento-theme-v2')).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });

  it('toggles dark to light', () => {
    const service = createService(true);
    service.toggleTheme();
    expect(service.theme()).toBe('light');
    expect(localStorage.getItem('carteira-investimento-theme-v2')).toBe('light');
    expect(document.documentElement.dataset['theme']).toBe('light');
  });

  it('restores the saved choice when the service is recreated', () => {
    const service = createService(true);
    service.toggleTheme();
    TestBed.resetTestingModule();
    expect(createService(true).theme()).toBe('light');
  });

  it('uses the dark theme during server rendering without touching browser storage', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const service = TestBed.inject(ThemeService);
    service.toggleTheme();
    expect(service.theme()).toBe('light');
    expect(localStorage.getItem('carteira-investimento-theme-v2')).toBeNull();
  });

  it('starts with the new reference theme even if the old design saved light', () => {
    localStorage.setItem('carteira-investimento-theme', 'light');
    expect(createService().theme()).toBe('dark');
  });
});
