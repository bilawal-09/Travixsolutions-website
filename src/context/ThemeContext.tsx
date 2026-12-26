import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  THEME_STORAGE_KEY,
  getNextTheme,
  isValidTheme,
  resolveInitialTheme,
  type ThemeMode,
} from '../utils/theme';

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredTheme(): string | null {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  const stored = readStoredTheme();
  const systemDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
  return resolveInitialTheme(stored, systemDark);
}

function applyThemeToDocument(theme: ThemeMode, animate: boolean) {
  const root = document.documentElement;
  if (animate) {
    root.classList.add('theme-transitioning');
  }
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#09090B' : '#F8FAFC');
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const transitionTimerRef = useRef<number | null>(null);

  const triggerTransitionWindow = useCallback(() => {
    const root = document.documentElement;
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }
    root.classList.add('theme-transitioning');
    transitionTimerRef.current = window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
      transitionTimerRef.current = null;
    }, 420);
  }, []);

  useEffect(() => {
    applyThemeToDocument(theme, false);
  }, [theme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mediaQuery) return;
    const handleSystemChange = (event: MediaQueryListEvent) => {
      // Only auto-follow system changes when the visitor has not saved an explicit choice.
      if (!isValidTheme(readStoredTheme())) {
        triggerTransitionWindow();
        setThemeState(event.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleSystemChange);
    return () => {
      mediaQuery.removeEventListener('change', handleSystemChange);
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, [triggerTransitionWindow]);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors (e.g., private browsing quota)
      }
      triggerTransitionWindow();
      setThemeState(next);
    },
    [triggerTransitionWindow],
  );

  const toggleTheme = useCallback(() => {
    setTheme(getNextTheme(theme));
  }, [setTheme, theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        setTheme,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
