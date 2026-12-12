'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MOTION_EASE } from '@/lib/motion/system';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';
import { RasmanAnimatedSketchLogo } from '@/components/motion/rasman-animated-sketch-logo';

const LOADER_DURATION_MS = 5000;
const COMPLETION_HOLD_MS = 160;

/** Module-level guard so the 5-second entry loader plays once per site entry, never on internal route changes */
let hasPlayedEntryLoader = false;

/**
 * Full-screen 5-second architectural SVG sketch preloader on initial site entry:
 * - Delegates drawing choreography to RasmanAnimatedSketchLogo with progress bar enabled.
 * - Dissolves calmly with Rasman silk easing upon completion.
 */
export function RasmanEntryLoader() {
  const [isVisible, setIsVisible] = useState<boolean>(
    () => !hasPlayedEntryLoader
  );
  const holdTimerRef = useRef<number | null>(null);

  useBodyScrollLock(isVisible);

  useEffect(() => {
    if (!isVisible) return;
    const safetyTimer = window.setTimeout(() => {
      hasPlayedEntryLoader = true;
      setIsVisible(false);
    }, LOADER_DURATION_MS + COMPLETION_HOLD_MS + 1200);

    return () => {
      window.clearTimeout(safetyTimer);
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
      }
    };
  }, [isVisible]);

  const handleComplete = useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
    }
    holdTimerRef.current = window.setTimeout(() => {
      hasPlayedEntryLoader = true;
      setIsVisible(false);
    }, COMPLETION_HOLD_MS);
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="rasman-entry-loader"
          role="status"
          aria-live="polite"
          aria-label="RASMAN Architecture & Design"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.015,
            transition: {
              duration: 0.48,
              ease: MOTION_EASE.silk,
            },
          }}
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)]"
        >
          <div className="flex w-[min(58vw,232px)] flex-col items-center justify-center select-none desktop:w-[min(28vw,272px)]">
            <RasmanAnimatedSketchLogo
              showProgress
              durationMs={LOADER_DURATION_MS}
              onComplete={handleComplete}
              className="h-auto w-full"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
