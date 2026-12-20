import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { AnimatedMoneyDirective } from './animated-money.directive';

@Component({ standalone: true, imports: [AnimatedMoneyDirective], template: '<strong [appAnimatedMoney]="value()"></strong>' })
class MoneyHost { value = signal<number | null>(123.45); }

describe('AnimatedMoneyDirective', () => {
  it('finishes with the exact formatted amount', () => {
    const frames: FrameRequestCallback[] = [];
    const raf = vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => { frames.push(callback); return frames.length; });
    const clock = vi.spyOn(performance, 'now').mockReturnValue(100);
    const fixture = TestBed.createComponent(MoneyHost); fixture.detectChanges();
    const value = fixture.nativeElement.querySelector('strong') as HTMLElement;
    frames.shift()!(325);
    expect(value.textContent).not.toBe('R$ 123,45');
    frames.shift()!(550);
    expect(value.textContent).toBe('R$ 123,45');
    expect(value.getAttribute('aria-label')).toBe('R$ 123,45');
    fixture.componentInstance.value.set(null); fixture.detectChanges();
    expect(value.textContent).toBe('Indisponível');
    fixture.destroy(); raf.mockRestore(); clock.mockRestore();
  });

  it('shows the exact value immediately when reduced motion is requested', () => {
    const media = vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
    const fixture = TestBed.createComponent(MoneyHost); fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('R$ 123,45');
    fixture.destroy(); media.mockRestore();
  });
});
