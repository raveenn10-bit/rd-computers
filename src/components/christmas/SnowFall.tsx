'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Snowflake } from 'lucide-react';
import { SITE } from '@/data/site';

/**
 * Depth-of-field snowfall on one lightweight <canvas>:
 *  - background: tiny, slow flakes with a subtle mouse parallax
 *  - midground: regular flakes drifting on a gentle sine wind
 *  - foreground: a few large, soft "bokeh" flakes falling faster
 * Flakes fade out as they reach the footer's top edge (the snow drift).
 * pointer-events: none · pauses on hidden tab · off for reduced motion · user toggle (remembered).
 * Kept off the focused shopping flows (product, PC builder, quotation, cart, checkout).
 */

type Layer = 'bg' | 'mid' | 'fg';
type Flake = { layer: Layer; x: number; y: number; r: number; vy: number; amp: number; freq: number; phase: number; o: number };

const STORAGE_KEY = 'rd-snow';
const QUIET_PATHS = ['/product/', '/cart', '/checkout', '/q/', '/admin'];

function sprite(size: number, soft: boolean) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  if (soft) {
    grd.addColorStop(0, 'rgba(255,255,255,0.55)');
    grd.addColorStop(0.45, 'rgba(255,255,255,0.28)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
  } else {
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.55, 'rgba(255,255,255,0.85)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
  }
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return c;
}

export function SnowFall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const params = useSearchParams();
  const [enabled, setEnabled] = useState(true);
  const [ready, setReady] = useState(false);
  const [reduced, setReduced] = useState(false);
  const enabledRef = useRef(true);
  enabledRef.current = enabled;

  const tab = params.get('tab');
  const quiet =
    QUIET_PATHS.some((p) => pathname.startsWith(p)) ||
    (pathname === '/shop' && tab === 'pc-builder') ||
    (pathname === '/services' && tab === 'quotation');

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === 'off') setEnabled(false);
    } catch {}
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    setReady(true);
  }, []);

  const toggle = () => {
    setEnabled((e) => {
      try { localStorage.setItem(STORAGE_KEY, e ? 'off' : 'on'); } catch {}
      window.dispatchEvent(new CustomEvent('rd-snow-state', { detail: !e }));
      return !e;
    });
  };

  // The mobile menu has its own switch; it talks to us through window events.
  useEffect(() => {
    const onToggle = () => toggle();
    const onAsk = () => window.dispatchEvent(new CustomEvent('rd-snow-state', { detail: enabledRef.current }));
    window.addEventListener('rd-snow-toggle', onToggle);
    window.addEventListener('rd-snow-ask', onAsk);
    return () => { window.removeEventListener('rd-snow-toggle', onToggle); window.removeEventListener('rd-snow-ask', onAsk); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const running = SITE.christmas.snow && ready && enabled && !quiet && !reduced;

  useEffect(() => {
    if (!running) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const small = window.innerWidth < 768;
    const crisp = sprite(32, false);
    const soft = sprite(64, true);
    let w = 0, h = 0, raf = 0, t = 0;
    let mouseX = 0, parallax = 0;
    let flakes: Flake[] = [];
    const footer = document.querySelector('footer');

    const make = (layer: Layer, randomY: boolean): Flake => {
      const base = { x: Math.random() * w, y: randomY ? Math.random() * h : -20, phase: Math.random() * Math.PI * 2 };
      if (layer === 'bg') return { ...base, layer, r: Math.random() * 0.8 + 0.6, vy: Math.random() * 0.25 + 0.22, amp: 0.15, freq: 0.004, o: Math.random() * 0.35 + 0.35 };
      if (layer === 'mid') return { ...base, layer, r: Math.random() * 1.3 + 1.5, vy: Math.random() * 0.45 + 0.6, amp: Math.random() * 0.6 + 0.35, freq: Math.random() * 0.01 + 0.008, o: Math.random() * 0.3 + 0.6 };
      return { ...base, layer, r: Math.random() * 4 + 5, vy: Math.random() * 0.6 + 1.1, amp: 0.35, freq: 0.006, o: Math.random() * 0.16 + 0.22 };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const k = Math.min(1, (w * h) / (1440 * 900));
      const counts: Record<Layer, number> = { bg: Math.round((small ? 30 : 60) * Math.max(k, 0.5)), mid: Math.round((small ? 22 : 42) * Math.max(k, 0.5)), fg: small ? 2 : 4 };
      flakes = (['bg', 'mid', 'fg'] as Layer[]).flatMap((l) => Array.from({ length: counts[l] }, () => make(l, true)));
    };

    const onMove = (e: PointerEvent) => { mouseX = e.clientX / Math.max(w, 1) - 0.5; };

    const draw = () => {
      t += 1;
      parallax += (mouseX * 14 - parallax) * 0.04;
      ctx.clearRect(0, 0, w, h);
      const fTop = footer ? footer.getBoundingClientRect().top : Infinity;

      for (const f of flakes) {
        f.y += f.vy;
        f.x += Math.sin(t * f.freq + f.phase) * f.amp;
        if (f.y - f.r > h || f.y > fTop + 6) Object.assign(f, make(f.layer, false));
        if (f.x > w + 20) f.x = -20;
        if (f.x < -20) f.x = w + 20;

        // fade into the footer's snow drift
        const toFooter = fTop - f.y;
        const fade = toFooter < 60 ? Math.max(0, toFooter / 60) : 1;
        const x = f.layer === 'bg' ? f.x + parallax : f.layer === 'fg' ? f.x - parallax * 0.6 : f.x;
        const size = f.r * 2 * (f.layer === 'fg' ? 2.2 : 2);
        ctx.globalAlpha = f.o * fade;
        ctx.drawImage(f.layer === 'fg' ? soft : crisp, x - size / 2, f.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (document.visibilityState === 'visible') raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      ctx.clearRect(0, 0, w, h);
    };
  }, [running]);

  return (
    <>
      {running && <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-[45]" aria-hidden />}
      {SITE.christmas.snow && ready && !quiet && !reduced && (
        <button
          type="button"
          onClick={toggle}
          aria-pressed={enabled}
          aria-label={enabled ? 'Turn snowfall off' : 'Turn snowfall on'}
          title={enabled ? 'Snow: on' : 'Snow: off'}
          className="group fixed left-3 bottom-24 z-[60] hidden md:grid place-items-center w-10 h-10 rounded-full bg-white/90 backdrop-blur border border-gray-200 shadow-md hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920]"
        >
          <Snowflake className={`w-5 h-5 transition ${enabled ? 'text-sky-500' : 'text-gray-400'}`} aria-hidden />
          {!enabled && <span className="absolute w-6 h-0.5 bg-gray-400 rotate-45 rounded" aria-hidden />}
          <span className="pointer-events-none absolute left-12 whitespace-nowrap rounded-md bg-[#101114] px-2 py-1 text-[11px] font-semibold text-white opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition">
            {enabled ? 'Snow on — tap to stop' : 'Snow off — tap to start'}
          </span>
        </button>
      )}
    </>
  );
}
