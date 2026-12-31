import { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const canHoverFinePointer = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const SpotlightCard = ({ children, className = '', featured = false, tilt = true }) => {
  const cardRef = useRef(null);
  const frameRef = useRef(0);
  const shouldReduceMotion = useReducedMotion();

  const handleMouseMove = (event) => {
    const node = cardRef.current;
    if (!node || !canHoverFinePointer()) return;

    const rect = node.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      node.style.setProperty('--mouse-x', `${x}px`);
      node.style.setProperty('--mouse-y', `${y}px`);

      if (tilt && !shouldReduceMotion && !document.documentElement.hasAttribute('data-motion-off')) {
        const rotateY = ((x / rect.width) - 0.5) * 6;
        const rotateX = (0.5 - (y / rect.height)) * 6;
        node.style.transform = `perspective(960px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
      }
    });
  };

  const handleMouseLeave = () => {
    const node = cardRef.current;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    if (!node) return;
    node.style.transform = '';
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: featured ? 'var(--border-active)' : 'var(--border-subtle)',
      }}
      className={`group/card relative overflow-hidden rounded-2xl border shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[border-color,transform,box-shadow] duration-200 ease-out hover:border-[var(--border-active)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)] dark:shadow-none dark:hover:shadow-[0_14px_32px_rgba(0,0,0,0.34)] ${
        featured ? 'laser-border-beam' : ''
      } ${className}`}
    >
      <div
        aria-hidden="true"
        className="hud-spotlight-layer pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200 group-hover/card:opacity-100"
      />

      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-2 top-2 z-20 size-2 border-l border-t border-[var(--border-subtle)] opacity-65 transition-all duration-200 group-hover/card:border-[var(--accent-neural)] group-hover/card:opacity-100"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2 top-2 z-20 size-2 border-r border-t border-[var(--border-subtle)] opacity-65 transition-all duration-200 group-hover/card:border-[var(--accent-neural)] group-hover/card:opacity-100"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2 z-20 size-2 border-b border-l border-[var(--border-subtle)] opacity-65 transition-all duration-200 group-hover/card:border-[var(--accent-neural)] group-hover/card:opacity-100"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 z-20 size-2 border-b border-r border-[var(--border-subtle)] opacity-65 transition-all duration-200 group-hover/card:border-[var(--accent-neural)] group-hover/card:opacity-100"
      />

      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </div>
  );
};

export default SpotlightCard;
