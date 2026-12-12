'use client';

import { AnimatePresence, motion } from 'motion/react';
import { MOTION_VARIANTS } from '@/lib/motion/system';
import { useAppContext } from '@/components/providers/app-provider';
import { cn } from '@/lib/utils';

function LightModeGlyph() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37a.996.996 0 0 0-1.41 0 .996.996 0 0 0 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0a.996.996 0 0 0 0-1.41l-1.06-1.06zm1.06-10.96a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36a.996.996 0 0 0 0-1.41.996.996 0 0 0-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z" />
    </svg>
  );
}

function DarkModeGlyph() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
    </svg>
  );
}

/**
 * Full-radius filled Material Design sun/moon dark & light mode toggle button.
 * Optically tight width (w-6) ensures equal visual spacing between language switcher and CTA button.
 */
export function ThemeToggle() {
  const { isDark, dictionary, toggleTheme } = useAppContext();

  const ariaLabel = isDark
    ? dictionary.header.themeToggleToLightLabel
    : dictionary.header.themeToggleToDarkLabel;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={cn(
        'relative inline-flex h-full w-full cursor-pointer items-center justify-center rounded-none',
        'text-[var(--ink-primary)] transition-colors duration-200',
        'hover:bg-[var(--surface-hover)]'
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun"
            variants={MOTION_VARIANTS.iconSwap}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="flex items-center justify-center"
          >
            <LightModeGlyph />
          </motion.span>
        ) : (
          <motion.span
            key="moon"
            variants={MOTION_VARIANTS.iconSwap}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="flex items-center justify-center"
          >
            <DarkModeGlyph />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
