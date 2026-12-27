import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const HOLD_DURATION_MS = 3400;

export default function TypewriterLine({
  phrases,
  prefix = '',
  active = true,
  once = false,
  onComplete,
  summary = false,
  staticText,
}) {
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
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
          ? `hero-typewriter grid min-h-11 w-full max-w-2xl items-center text-sm sm:text-base ${
              reducedMotion ? 'grid-cols-[0_minmax(0,1fr)_0]' : 'grid-cols-[40px_minmax(0,1fr)_40px] gap-2'
            }`
          : 'hero-typewriter flex min-h-8 max-w-full items-center justify-center text-sm font-medium text-[var(--text-secondary)] sm:text-base'
      }
    >
      <span className="sr-only">{staticText || `${prefix} ${phrases[0]}`}</span>
      <span aria-hidden="true" className={`grid min-w-0 text-center leading-6 ${summary ? 'col-start-2' : ''}`}>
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
      {!once && !reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-recessed)' }}
          className="col-start-3 flex size-8 shrink-0 items-center justify-center rounded-full border text-[var(--text-muted)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--text-primary)]"
          aria-label={t(paused ? 'common.motion_resume' : 'common.motion_pause')}
        >
          {paused ? <Play size={11} aria-hidden="true" /> : <Pause size={11} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}
