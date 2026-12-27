import { useRef } from 'react';

const canHoverFinePointer = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const SpotlightCard = ({ children, className = '', featured = false }) => {
  const cardRef = useRef(null);
  const frameRef = useRef(0);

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
    });
  };

  const handleMouseLeave = () => {
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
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
      className={`group/card relative overflow-hidden rounded-2xl border shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-[border-color,transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--border-active)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.08)] dark:shadow-none dark:hover:shadow-[0_14px_32px_rgba(0,0,0,0.3)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="hud-spotlight-layer pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-200 group-hover/card:opacity-100"
      />
      <div className="relative z-10 flex h-full flex-col">{children}</div>
    </div>
  );
};

export default SpotlightCard;
