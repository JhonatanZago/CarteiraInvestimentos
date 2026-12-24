import { describe, expect, it } from 'vitest';
import { resolveDashboardState, resolveDashboardTone } from './DashboardPage';

describe('Dashboard financial indicator semantics', () => {
  it('maps positive, negative and neutral results to semantic tones', () => {
    expect(resolveDashboardTone(10)).toBe('positive');
    expect(resolveDashboardTone(-10)).toBe('negative');
    expect(resolveDashboardTone(0)).toBe('neutral');
    expect(resolveDashboardTone(null)).toBe('neutral');
  });

  it('distinguishes loading, API errors, unavailable values and valid zero', () => {
    expect(resolveDashboardState(10, { isLoading: true, isError: false })).toBe('loading');
    expect(resolveDashboardState(10, { isLoading: false, isError: true })).toBe('error');
    expect(resolveDashboardState(null, { isLoading: false, isError: false })).toBe('unavailable');
    expect(resolveDashboardState(0, { isLoading: false, isError: false })).toBe('normal');
    expect(resolveDashboardState(10, { isLoading: false, isError: false }, true)).toBe('unavailable');
  });
});
