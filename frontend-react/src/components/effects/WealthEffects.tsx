import type { PointerEvent, ReactNode } from 'react';

function trackPointer(event: PointerEvent<HTMLElement>) {
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
  event.currentTarget.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
}

export function WealthBentoSurface({ children, className = '' }: { children: ReactNode; className?: string }) { return <section className={`wealth-panel wealth-bento-surface ${className}`} onPointerMove={trackPointer}>{children}</section>; }
export function WealthReflectiveCard({ children, className = '' }: { children: ReactNode; className?: string }) { return <article className={`wealth-metric wealth-reflective-card ${className}`} onPointerMove={trackPointer} onPointerLeave={event => { event.currentTarget.style.removeProperty('--mouse-x'); event.currentTarget.style.removeProperty('--mouse-y'); }}>{children}</article>; }
export function WealthGlassSurface({ children, className = '' }: { children: ReactNode; className?: string }) { return <div className={`wealth-glass-surface ${className}`}>{children}</div>; }
export function WealthAnimatedList({ children, className = '' }: { children: ReactNode; className?: string }) { return <div className={`wealth-animated-list ${className}`}>{children}</div>; }
