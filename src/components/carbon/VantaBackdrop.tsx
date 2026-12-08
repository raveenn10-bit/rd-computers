'use client';
import { useEffect, useRef } from 'react';

type VantaEffect = { destroy: () => void };

/**
 * Dark-only decorative Vanta NET layer. Desktop + motion-allowed + visible tab + WebGL only;
 * otherwise the static carbon gradient underneath stays. Pointer interaction off, low density.
 */
export function VantaBackdrop({ active }: { active: boolean }) {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!active || !el.current) return;
    const mq = matchMedia('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
    let disposed = false;
    let generation = 0;
    let effect: VantaEffect | undefined;
    let inView = false;

    const webgl = (() => {
      try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
    })();

    const stop = () => { generation++; try { effect?.destroy(); } catch {} effect = undefined; };
    const sync = async () => {
      if (!mq.matches || document.hidden || !inView || !webgl || !el.current) { stop(); return; }
      if (effect) return;
      const ticket = ++generation;
      try {
        const [THREE, net] = await Promise.all([import('three'), import('vanta/dist/vanta.net.min')]);
        if (disposed || ticket !== generation || !el.current) return;
        const NET = (net as { default: (o: Record<string, unknown>) => VantaEffect }).default;
        effect = NET({
          el: el.current, THREE, mouseControls: false, touchControls: false, gyroControls: false,
          color: 0xb7202a, backgroundColor: 0x09090c, points: 6, maxDistance: 18, spacing: 22,
          showDots: true, scale: Math.min(window.devicePixelRatio || 1, 1.5), scaleMobile: 1,
        });
      } catch { /* static fallback remains */ }
    };

    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; void sync(); }, { rootMargin: '100px' });
    io.observe(el.current);
    mq.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      disposed = true; stop(); io.disconnect();
      mq.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [active]);

  return <div ref={el} aria-hidden="true" className="carbon-vanta" />;
}
