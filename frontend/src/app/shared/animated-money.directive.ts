import { isPlatformBrowser } from '@angular/common';
import { Directive, ElementRef, Input, NgZone, OnDestroy, PLATFORM_ID, inject } from '@angular/core';
import { formatMoney } from './money.util';

@Directive({ selector: '[appAnimatedMoney]', standalone: true })
export class AnimatedMoneyDirective implements OnDestroy {
  private readonly element = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly zone = inject(NgZone);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private frame = 0;
  private current = 0;

  @Input() set appAnimatedMoney(value: number | null | undefined) {
    if (this.browser) cancelAnimationFrame(this.frame);
    const finalText = formatMoney(value);
    this.element.setAttribute('aria-label', finalText);
    if (!this.browser || value == null || !Number.isFinite(value) || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      this.element.textContent = finalText;
      this.current = typeof value === 'number' && Number.isFinite(value) ? value : 0;
      return;
    }
    const start = this.current;
    this.zone.runOutsideAngular(() => {
      const started = performance.now();
      const render = (time: number) => {
        const progress = Math.min(1, Math.max(0, (time - started) / 450));
        this.current = start + (value - start) * progress;
        this.element.textContent = progress === 1 ? finalText : formatMoney(this.current);
        if (progress < 1) this.frame = requestAnimationFrame(render);
      };
      this.frame = requestAnimationFrame(render);
    });
  }
  ngOnDestroy(): void { if (this.browser) cancelAnimationFrame(this.frame); }
}
