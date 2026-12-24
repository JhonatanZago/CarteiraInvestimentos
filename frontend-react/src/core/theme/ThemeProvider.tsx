import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { transitionTheme, type Theme } from './theme-transition';

type ThemeContextValue = { theme: Theme; setTheme: (theme: Theme) => void; toggleTheme: (event: React.MouseEvent<HTMLButtonElement>) => Promise<void> };
const ThemeContext = createContext<ThemeContextValue | null>(null);

function readTheme(): Theme {
  const saved = localStorage.getItem('ci-theme');
  return saved === 'light' || saved === 'dark' ? saved : 'dark';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const applyTheme = useCallback((next: Theme) => setTheme(next), []);
  const toggleTheme = useCallback((event: React.MouseEvent<HTMLButtonElement>) =>
    transitionTheme(event, theme === 'dark' ? 'light' : 'dark', applyTheme), [applyTheme, theme]);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    localStorage.setItem('ci-theme', theme);
  }, [theme]);

  const value = useMemo(() => ({ theme, setTheme: applyTheme, toggleTheme }), [applyTheme, theme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used inside ThemeProvider');
  return value;
}
