import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { SpotlightDirective } from './spotlight.directive';

@Component({ standalone: true, imports: [SpotlightDirective], template: '<div appSpotlight><article class="panel"><button>Ativo</button></article><p>Fora</p></div>' })
class SpotlightHost {}

describe('SpotlightDirective', () => {
  it('tracks mouse position and clears the highlight on exit', async () => {
    const fixture = TestBed.createComponent(SpotlightHost);
    fixture.detectChanges();
    const panel = fixture.nativeElement.querySelector('.panel') as HTMLElement;
    panel.getBoundingClientRect = () => ({ left: 10, top: 20 } as DOMRect);
    panel.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: 35, clientY: 60 }));
    await new Promise(requestAnimationFrame);
    expect(panel.style.getPropertyValue('--mouse-x')).toBe('25px');
    expect(panel.style.getPropertyValue('--mouse-y')).toBe('40px');
    expect(panel.classList.contains('spotlight-active')).toBe(true);
    panel.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, relatedTarget: fixture.nativeElement.querySelector('p') }));
    expect(panel.classList.contains('spotlight-active')).toBe(false);
    panel.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', clientX: 50, clientY: 70 }));
    await new Promise(requestAnimationFrame);
    fixture.nativeElement.querySelector('[appSpotlight]').dispatchEvent(new PointerEvent('pointerleave'));
    expect(panel.classList.contains('spotlight-active')).toBe(false);
    fixture.destroy();
  });

  it('does not animate touch or reduced-motion pointers', async () => {
    const media = vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
    const fixture = TestBed.createComponent(SpotlightHost); fixture.detectChanges();
    const panel = fixture.nativeElement.querySelector('.panel') as HTMLElement;
    panel.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }));
    panel.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'touch' }));
    await new Promise(requestAnimationFrame);
    expect(panel.classList.contains('spotlight-active')).toBe(false);
    fixture.destroy(); media.mockRestore();
  });
});
