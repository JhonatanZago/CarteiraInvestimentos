import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  it('does not add duplicate visible message and tone pairs', () => {
    const service = TestBed.inject(NotificationService);
    service.show('Falha de rede', 'error'); service.show('Falha de rede', 'error');
    expect(service.notifications()).toHaveLength(1);
  });

  it('dismisses notifications individually and automatically after the timeout', () => {
    vi.useFakeTimers();
    try {
      const service = new NotificationService();
      service.show('Salvo', 'success');
      service.show('Aviso');
      const first = service.notifications()[0];
      service.dismiss(first.id);
      expect(service.notifications().map(item => item.message)).toEqual(['Aviso']);
      vi.advanceTimersByTime(4500);
      expect(service.notifications()).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });
});
