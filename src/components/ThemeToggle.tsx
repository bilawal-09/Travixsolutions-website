import { AnimatePresence, motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useMotionPreferences } from './InteractiveMotion';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { theme, isDark, toggleTheme } = useTheme();
  const { reduced } = useMotionPreferences();
  const nextLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      data-testid="theme-toggle"
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        toggleTheme({
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        });
      }}
      aria-label={nextLabel}
      aria-pressed={isDark}
      title={nextLabel}
      className={`group relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--card-shadow)] hover:border-[#7C3AED]/60 hover:text-[#7C3AED] dark:hover:border-[#A78BFA]/60 dark:hover:text-[#A78BFA] focus-visible:outline-[#7C3AED] dark:focus-visible:outline-[#A78BFA] transition-colors ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200 group-hover:opacity-100 bg-gradient-to-br from-[#7C3AED]/10 via-transparent to-[#3B82F6]/10"
      />
      <AnimatePresence mode="wait" initial={false}>
        {theme === 'light' ? (
          <motion.span
            key="sun"
            initial={reduced ? false : { rotate: -75, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={reduced ? undefined : { rotate: 75, scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 inline-flex items-center justify-center text-[#7C3AED]"
          >
            <Sun className="h-[18px] w-[18px]" strokeWidth={2} />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            initial={reduced ? false : { rotate: 75, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={reduced ? undefined : { rotate: -75, scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 inline-flex items-center justify-center text-[#A78BFA]"
          >
            <Moon className="h-[18px] w-[18px]" strokeWidth={2} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
