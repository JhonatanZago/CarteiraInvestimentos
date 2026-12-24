import { AfterViewInit, Directive, ElementRef, NgZone, OnDestroy, inject } from '@angular/core';

@Directive({ selector: '[appSpotlight]', standalone: true })
export class SpotlightDirective implements AfterViewInit, OnDestroy {
  private readonly element = inject(ElementRef<HTMLElement>).nativeElement;
  private readonly zone = inject(NgZone);
  private frame = 0;
  private active: HTMLElement | null = null;
  private readonly move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const card = (event.target as HTMLElement).closest<HTMLElement>('.panel, .metric, .hero-card, .login-card, .register-card');
    if (!card || !this.element.contains(card)) return;
    if (this.active !== card) { this.active?.classList.remove('spotlight-active'); this.active = card; }
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${event.clientX - bounds.left}px`);
      card.style.setProperty('--mouse-y', `${event.clientY - bounds.top}px`);
      card.classList.add('spotlight-active');
    });
  };
  private readonly leave = (event: PointerEvent) => {
    if (this.active && !this.active.contains(event.relatedTarget as Node | null)) {
      cancelAnimationFrame(this.frame); this.active.classList.remove('spotlight-active'); this.active = null;
    }
  };
  private readonly leaveRoot = () => { cancelAnimationFrame(this.frame); this.active?.classList.remove('spotlight-active'); this.active = null; };
  ngAfterViewInit(): void { this.zone.runOutsideAngular(() => { this.element.addEventListener('pointermove', this.move); this.element.addEventListener('pointerout', this.leave); this.element.addEventListener('pointerleave', this.leaveRoot); }); }
  ngOnDestroy(): void { this.leaveRoot(); this.element.removeEventListener('pointermove', this.move); this.element.removeEventListener('pointerout', this.leave); this.element.removeEventListener('pointerleave', this.leaveRoot); }
}
