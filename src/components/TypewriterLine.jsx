import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const HOLD_DURATION_MS = 3400;

export default function TypewriterLine({
  phrases,
  prefix = '',
  active = true,
  paused = false,
  once = false,
  onComplete,
  summary = false,
  staticText,
}) {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const phrase = phrases[index] || '';
  const running = active && !paused && !reducedMotion && !once && phrases.length > 1;

  useEffect(() => {
    if (!once || !active) return undefined;
    const timer = window.setTimeout(() => onComplete?.(), reducedMotion ? 0 : 220);
    return () => window.clearTimeout(timer);
  }, [once, active, reducedMotion, onComplete]);

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % phrases.length);
    }, HOLD_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [running, index, phrases.length]);

  const renderedText = reducedMotion ? (staticText || phrases[0] || '') : phrase;

  return (
    <div
      data-typewriter={once ? 'greeting' : 'summary'}
      className={
        summary
          ? 'hero-typewriter flex min-h-8 w-full max-w-2xl items-center justify-center text-sm sm:text-base'
          : 'hero-typewriter flex min-h-8 max-w-full items-center justify-center text-sm font-medium text-[var(--text-secondary)] sm:text-base'
      }
    >
      <span className="sr-only">{staticText || `${prefix} ${phrases[0]}`}</span>
      <span aria-hidden="true" className="grid min-w-0 text-center leading-6">
        {phrases.map((text) => (
          <span key={text} className="invisible col-start-1 row-start-1">
            {prefix} {text}
          </span>
        ))}
        <span className="col-start-1 row-start-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={renderedText}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
              className={`inline-block ${
                summary
                  ? 'text-sm font-medium text-[var(--accent-neural)] sm:text-base'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {prefix}
              {prefix && ' '}
              <span data-typed-text>{renderedText}</span>
            </motion.span>
          </AnimatePresence>
        </span>
      </span>
    </div>
  );
}
