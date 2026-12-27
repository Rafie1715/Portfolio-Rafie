import { motion, useReducedMotion } from 'framer-motion';

export default function JourneyMilestone({ children, className = '' }) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={`journey-milestone relative flex flex-none items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] ${className}`}
      initial={reducedMotion ? false : 'waiting'}
      whileInView="arrived"
      viewport={{ once: true, amount: 0.6 }}
    >
      {children}
      <svg
        viewBox="0 0 60 60"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1 h-[calc(100%+8px)] w-[calc(100%+8px)] text-[var(--accent-neural)]"
      >
        <motion.rect
          x="2"
          y="2"
          width="56"
          height="56"
          rx="14"
          stroke="currentColor"
          strokeWidth="1.5"
          variants={{
            waiting: { pathLength: 0, opacity: 0 },
            arrived: { pathLength: 1, opacity: 0.65 },
          }}
          animate={reducedMotion ? 'arrived' : undefined}
          transition={{ duration: reducedMotion ? 0 : 0.7, ease: 'easeInOut' }}
        />
      </svg>
    </motion.div>
  );
}
