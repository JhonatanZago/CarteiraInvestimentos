import { flushSync } from 'react-dom';

export type Theme = 'light' | 'dark';
type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => { finished: Promise<void> } };

let transitioning = false;

export async function transitionTheme(event: React.MouseEvent<HTMLButtonElement>, nextTheme: Theme, applyTheme: (theme: Theme) => void) {
  if (transitioning) return;
  const rect = event.currentTarget.getBoundingClientRect();
  const x = event.detail === 0 ? rect.left + rect.width / 2 : event.clientX;
  const y = event.detail === 0 ? rect.top + rect.height / 2 : event.clientY;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (reducedMotion) { applyTheme(nextTheme); return; }

  const root = document.documentElement;
  root.style.setProperty('--theme-reveal-x', `${x}px`);
  root.style.setProperty('--theme-reveal-y', `${y}px`);
  root.style.setProperty('--theme-reveal-radius', `${radius + 2}px`);
  transitioning = true;
  try {
    const documentWithTransition = document as ViewTransitionDocument;
    if (!documentWithTransition.startViewTransition) { applyTheme(nextTheme); return; }
    const transition = documentWithTransition.startViewTransition(() => flushSync(() => applyTheme(nextTheme)));
    await transition.finished;
  } finally {
    root.style.removeProperty('--theme-reveal-x');
    root.style.removeProperty('--theme-reveal-y');
    root.style.removeProperty('--theme-reveal-radius');
    transitioning = false;
  }
}
