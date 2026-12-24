import { describe, expect, it } from 'vitest';
import { formatDate } from './date-format.util';

describe('formatDate', () => {
  it('formats calendar dates and timestamps for Brazilian users', () => {
    expect(formatDate('2026-12-06')).toBe('06/12/2026');
    expect(formatDate('2026-12-06T14:35:00', true)).toContain('06/12/2026');
    expect(formatDate('2026-12-06T14:35:00', true)).toContain('14:35');
  });
  it('handles missing and invalid dates', () => {
    expect(formatDate(null)).toBe('Data não informada');
    expect(formatDate('invalid')).toBe('Data não informada');
  });
});
