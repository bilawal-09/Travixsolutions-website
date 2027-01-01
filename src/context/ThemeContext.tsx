import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { InkTransitionOverlay } from '../components/InkTransitionOverlay';
import {
  INK_TRANSITION_DURATION_MS,
  buildInkClipKeyframes,
  buildInkOuterCutoutKeyframes,
  computeMaxInkRadius,
  type InkDirection,
  type InkOrigin,
  type InkTransitionState,
} from '../utils/inkTransition';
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
  setTheme: (next: ThemeMode, origin?: InkOrigin) => void;
  toggleTheme: (origin?: InkOrigin) => void;
}

type ViewTransitionLike = {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionLike;
};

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

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function resolveDefaultOrigin(): InkOrigin {
  const toggleBtn = document.querySelector<HTMLElement>('[data-testid="theme-toggle"]');
  if (toggleBtn) {
    const rect = toggleBtn.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }
  return {
    x: window.innerWidth - 48,
    y: 42,
  };
}

function applyThemeToDocument(theme: ThemeMode) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.theme = theme;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#09090B' : '#F8FAFC');
  }
}

function clearInkRootStyles() {
  const root = document.documentElement;
  root.classList.remove('ink-transition-active');
  delete root.dataset.inkDirection;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [inkTransition, setInkTransition] = useState<InkTransitionState | null>(null);

  const transitionTimerRef = useRef<number | null>(null);
  const activeViewTransitionRef = useRef<ViewTransitionLike | null>(null);
  const activeAnimationsRef = useRef<Animation[]>([]);
  const transitionSeqRef = useRef(0);
  const themeRef = useRef<ThemeMode>(theme);
  themeRef.current = theme;

  const stopActiveInkTransition = useCallback(() => {
    for (const anim of activeAnimationsRef.current) {
      try {
        anim.cancel();
      } catch {
        // Ignore already-finished animation cancellation errors
      }
    }
    activeAnimationsRef.current = [];
    if (activeViewTransitionRef.current) {
      try {
        activeViewTransitionRef.current.skipTransition?.();
      } catch {
        // Ignore already-skipped view transition errors
      }
      activeViewTransitionRef.current = null;
    }
    clearInkRootStyles();
    setInkTransition(null);
  }, []);

  const triggerSystemFadeWindow = useCallback(() => {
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
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    const mediaQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mediaQuery) return;
    const handleSystemChange = (event: MediaQueryListEvent) => {
      // Only auto-follow system changes when the visitor has not saved an explicit choice.
      if (!isValidTheme(readStoredTheme())) {
        triggerSystemFadeWindow();
        setThemeState(event.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleSystemChange);
    return () => {
      mediaQuery.removeEventListener('change', handleSystemChange);
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
      stopActiveInkTransition();
    };
  }, [stopActiveInkTransition, triggerSystemFadeWindow]);

  const handleFallbackOverlayComplete = useCallback((id: number) => {
    setInkTransition((current) => (current && current.id === id ? null : current));
  }, []);

  const persistTheme = useCallback((next: ThemeMode) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors (e.g., private browsing quota)
    }
  }, []);

  const setTheme = useCallback(
    (next: ThemeMode, origin?: InkOrigin) => {
      const current = themeRef.current;
      persistTheme(next);

      if (next === current) return;

      // Cancel any soft crossfade or prior ink animation cleanly so rapid clicks never glitch.
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
        transitionTimerRef.current = null;
      }
      document.documentElement.classList.remove('theme-transitioning');
      stopActiveInkTransition();

      if (prefersReducedMotion() || typeof document === 'undefined') {
        themeRef.current = next;
        applyThemeToDocument(next);
        setThemeState(next);
        return;
      }

      const direction: InkDirection = next === 'dark' ? 'to-dark' : 'to-light';
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const resolvedOrigin = origin ?? resolveDefaultOrigin();
      const x = Math.max(0, Math.min(viewportWidth, resolvedOrigin.x));
      const y = Math.max(0, Math.min(viewportHeight, resolvedOrigin.y));
      const maxRadius = computeMaxInkRadius(x, y, viewportWidth, viewportHeight);
      const seqId = ++transitionSeqRef.current;

      const docWithVT = document as DocumentWithViewTransition;
      if (typeof docWithVT.startViewTransition === 'function') {
        const root = document.documentElement;
        root.dataset.inkDirection = direction;
        root.classList.add('ink-transition-active');

        const viewTransition = docWithVT.startViewTransition(() => {
          themeRef.current = next;
          flushSync(() => {
            setThemeState(next);
          });
          applyThemeToDocument(next);
        });
        activeViewTransitionRef.current = viewTransition;

        viewTransition.ready
          .then(() => {
            if (transitionSeqRef.current !== seqId) return;

            const innerPseudo =
              direction === 'to-dark'
                ? '::view-transition-new(root)'
                : '::view-transition-old(root)';
            const outerPseudo =
              direction === 'to-dark'
                ? '::view-transition-old(root)'
                : '::view-transition-new(root)';

            const innerFrames = buildInkClipKeyframes(direction, x, y, maxRadius, 32);
            const outerFrames = buildInkOuterCutoutKeyframes(
              direction,
              x,
              y,
              viewportWidth,
              viewportHeight,
              maxRadius,
              32,
            );

            const innerAnim = document.documentElement.animate(innerFrames, {
              duration: INK_TRANSITION_DURATION_MS,
              easing: 'linear',
              fill: 'both',
              pseudoElement: innerPseudo,
            });
            const outerAnim = document.documentElement.animate(outerFrames, {
              duration: INK_TRANSITION_DURATION_MS,
              easing: 'linear',
              fill: 'both',
              pseudoElement: outerPseudo,
            });

            activeAnimationsRef.current = [innerAnim, outerAnim];
          })
          .catch(() => {
            if (transitionSeqRef.current === seqId) {
              clearInkRootStyles();
            }
          });

        const safetyCleanupId = window.setTimeout(() => {
          if (transitionSeqRef.current === seqId) {
            stopActiveInkTransition();
          }
        }, INK_TRANSITION_DURATION_MS + 900);

        viewTransition.finished
          .catch(() => {
            // Safe cleanup even if skipped by a subsequent rapid click
          })
          .finally(() => {
            window.clearTimeout(safetyCleanupId);
            if (transitionSeqRef.current === seqId) {
              activeViewTransitionRef.current = null;
              activeAnimationsRef.current = [];
              clearInkRootStyles();
            }
          });

        return;
      }

      // Fallback for browsers without View Transitions API support.
      setInkTransition({
        id: seqId,
        direction,
        x,
        y,
        viewportWidth,
        viewportHeight,
        maxRadius,
        mode: 'fallback',
        onMidpoint: () => {
          themeRef.current = next;
          applyThemeToDocument(next);
          setThemeState(next);
        },
      });
    },
    [persistTheme, stopActiveInkTransition],
  );

  const toggleTheme = useCallback(
    (origin?: InkOrigin) => {
      setTheme(getNextTheme(themeRef.current), origin);
    },
    [setTheme],
  );

  const contextValue = useMemo(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme,
    }),
    [theme, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
      <InkTransitionOverlay
        transition={inkTransition}
        onComplete={handleFallbackOverlayComplete}
      />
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
