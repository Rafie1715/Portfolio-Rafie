import { useEffect, useRef, useState } from 'react';

const createNodes = (count, width, height) =>
  Array.from({ length: count }, (_, index) => {
    const depth = 0.45 + ((index * 17) % 100) / 140;
    const angle = ((index * 137.5) % 360) * (Math.PI / 180);
    const speed = (0.14 + ((index * 29) % 10) * 0.022) * depth;
    return {
      x: ((index * 73.13) % 100) * 0.01 * width,
      y: ((index * 41.77) % 100) * 0.01 * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 1.6 + depth * 1.6,
      depth,
      phase: index * 0.65,
    };
  });

export default function HeroWaveMesh3D({ active = true }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: -9999, y: -9999, active: false });
  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : true,
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = (event) => setReducedMotion(event.matches);
    mq.addEventListener('change', updateMotion);
    return () => mq.removeEventListener('change', updateMotion);
  }, []);

  useEffect(() => {
    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const hero = containerRef.current?.parentElement;
    if (!hero) return undefined;

    const handlePointerMove = (event) => {
      const rect = hero.getBoundingClientRect();
      pointerRef.current.x = event.clientX - rect.left;
      pointerRef.current.y = event.clientY - rect.top;
      pointerRef.current.active = true;
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
      pointerRef.current.x = -9999;
      pointerRef.current.y = -9999;
    };

    hero.addEventListener('pointermove', handlePointerMove, { passive: true });
    hero.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      hero.removeEventListener('pointermove', handlePointerMove);
      hero.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || 560;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const isMobile = width < 768;
    const nodeCount = isMobile ? 28 : 56;
    const connectionRadius = isMobile ? 128 : 165;
    const queryRadius = isMobile ? 150 : 220;

    let nodes = createNodes(nodeCount, width, height);
    let pulses = [];
    let rafId = 0;
    let tick = 0;

    const resize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || 560;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      nodes = createNodes(width < 768 ? 28 : 56, width, height);
      pulses = [];
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    const neuralRgb = isDark ? '34, 211, 238' : '8, 145, 178';
    const liveRgb = isDark ? '52, 211, 153' : '5, 150, 105';
    const baseRgb = isDark ? '148, 163, 184' : '15, 23, 42';

    const drawFrame = () => {
      const motionDisabled = reducedMotion || document.documentElement.hasAttribute('data-motion-off');
      ctx.clearRect(0, 0, width, height);
      tick += 0.016;

      const pointer = pointerRef.current;

      if (!motionDisabled) {
        for (const node of nodes) {
          node.x += node.vx;
          node.y += node.vy;
          if (node.x < -20) node.x = width + 20;
          if (node.x > width + 20) node.x = -20;
          if (node.y < -20) node.y = height + 20;
          if (node.y > height + 20) node.y = -20;
        }
      }

      const activeEdges = [];

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        const aPointerDist = pointer.active ? Math.hypot(a.x - pointer.x, a.y - pointer.y) : Infinity;
        const aAttention = pointer.active ? Math.max(0, 1 - aPointerDist / queryRadius) : 0;

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist > connectionRadius) continue;

          const bPointerDist = pointer.active ? Math.hypot(b.x - pointer.x, b.y - pointer.y) : Infinity;
          const bAttention = pointer.active ? Math.max(0, 1 - bPointerDist / queryRadius) : 0;
          const attention = Math.max(aAttention, bAttention);
          const proximity = 1 - dist / connectionRadius;

          if (attention > 0.15) {
            ctx.strokeStyle = `rgba(${neuralRgb}, ${(proximity * (0.18 + attention * 0.45)).toFixed(3)})`;
            ctx.lineWidth = 0.8 + attention * 0.85;
            activeEdges.push([a, b, attention]);
          } else {
            ctx.strokeStyle = `rgba(${baseRgb}, ${(proximity * (isDark ? 0.15 : 0.12)).toFixed(3)})`;
            ctx.lineWidth = 0.75;
          }

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      if (!motionDisabled && pulses.length < 18) {
        if (activeEdges.length > 0 && Math.random() < 0.22) {
          const [from, to] = activeEdges[Math.floor(Math.random() * activeEdges.length)];
          pulses.push({
            from,
            to,
            progress: 0,
            speed: 0.022 + Math.random() * 0.018,
            emerald: Math.random() > 0.65,
          });
        } else if (nodes.length > 2 && Math.random() < 0.045) {
          const from = nodes[Math.floor(Math.random() * nodes.length)];
          const neighbor = nodes.find(
            (candidate) => candidate !== from && Math.hypot(candidate.x - from.x, candidate.y - from.y) < connectionRadius,
          );
          if (neighbor) {
            pulses.push({
              from,
              to: neighbor,
              progress: 0,
              speed: 0.014 + Math.random() * 0.012,
              emerald: Math.random() > 0.55,
            });
          }
        }
      }

      const nextPulses = [];
      for (const pulse of pulses) {
        if (!motionDisabled) pulse.progress += pulse.speed;
        if (pulse.progress >= 1) continue;

        const px = pulse.from.x + (pulse.to.x - pulse.from.x) * pulse.progress;
        const py = pulse.from.y + (pulse.to.y - pulse.from.y) * pulse.progress;
        const rgb = pulse.emerald ? liveRgb : neuralRgb;
        const alpha = Math.sin(pulse.progress * Math.PI);

        ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.9).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.22).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fill();

        nextPulses.push(pulse);
      }
      pulses = nextPulses;

      for (const node of nodes) {
        const pointerDist = pointer.active ? Math.hypot(node.x - pointer.x, node.y - pointer.y) : Infinity;
        const attention = pointer.active ? Math.max(0, 1 - pointerDist / queryRadius) : 0;
        const breathe = motionDisabled ? 0 : Math.sin(tick * 1.8 + node.phase) * 0.25;

        if (attention > 0.1) {
          ctx.fillStyle = `rgba(${neuralRgb}, ${(attention * 0.2).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.radius + 5 + attention * 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = attention > 0.1
          ? `rgba(${neuralRgb}, ${(0.55 + attention * 0.45).toFixed(3)})`
          : `rgba(${baseRgb}, ${(isDark ? 0.34 : 0.28) + breathe * 0.15})`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, Math.max(1.2, node.radius + attention * 1.1 + breathe), 0, Math.PI * 2);
        ctx.fill();
      }

      if (active && !motionDisabled) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [active, isDark, reducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
      style={{
        maskImage: 'radial-gradient(ellipse 74% 66% at 50% 45%, rgba(0,0,0,0.92) 20%, rgba(0,0,0,0.35) 68%, transparent 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 74% 66% at 50% 45%, rgba(0,0,0,0.92) 20%, rgba(0,0,0,0.35) 68%, transparent 100%)',
      }}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
