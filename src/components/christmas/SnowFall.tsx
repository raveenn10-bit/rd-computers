'use client';

import { useEffect, useRef } from 'react';

type Flake = { x: number; y: number; r: number; vy: number; vx: number; phase: number; o: number };

/** Lightweight full-screen canvas snowfall. Pointer-events none, honours reduced motion. */
export function SnowFall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let flakes: Flake[] = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const makeFlake = (randomY: boolean): Flake => ({
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -10,
      r: Math.random() * 2.4 + 0.8,
      vy: Math.random() * 0.8 + 0.4,
      vx: Math.random() * 0.4 - 0.2,
      phase: Math.random() * Math.PI * 2,
      o: Math.random() * 0.5 + 0.45,
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = w < 768 ? 55 : 120;
      flakes = Array.from({ length: count }, () => makeFlake(true));
    };

    let lastScroll = window.scrollY;
    let scrollWind = 0;
    const onScroll = () => {
      const d = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      scrollWind = Math.max(-4, Math.min(4, scrollWind + d * 0.02));
    };

    const tick = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      scrollWind *= 0.94;
      for (const f of flakes) {
        f.y += f.vy - scrollWind * f.r * 0.35;
        f.x += f.vx + Math.sin(t / 1400 + f.phase) * 0.35;
        if (f.y > h + 10) Object.assign(f, makeFlake(false));
        if (f.y < -20) f.y = h + 5;
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;
        ctx.beginPath();
        ctx.fillStyle = `rgba(235,244,255,${f.o})`;
        ctx.shadowColor = 'rgba(90,120,170,0.55)';
        ctx.shadowBlur = f.r * 1.6;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[45]"
    />
  );
}
