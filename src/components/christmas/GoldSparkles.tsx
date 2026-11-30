'use client';

import { useEffect } from 'react';

/**
 * Micro-interaction: clicking any element marked `data-sparkle` releases 12–15 tiny gold sparks
 * that pop up, fall with gravity and fade (no confetti). Pointer-events none, reduced-motion safe.
 */
export function GoldSparkles() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layer = document.createElement('div');
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:90;overflow:hidden';
    document.body.appendChild(layer);

    const COLORS = ['#FFD86B', '#FFC233', '#F5B301', '#FFF1B8', '#E8A317'];

    const burst = (x: number, y: number) => {
      const n = 12 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) {
        const s = document.createElement('span');
        const size = 3 + Math.random() * 3.5;
        const star = Math.random() < 0.35;
        s.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:-${size / 2}px 0 0 -${size / 2}px;background:${COLORS[i % COLORS.length]};border-radius:${star ? '1px' : '50%'};box-shadow:0 0 6px 1px rgba(255,200,60,.75);${star ? 'transform:rotate(45deg)' : ''}`;
        layer.appendChild(s);
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
        const v = 40 + Math.random() * 55;
        const dx = Math.cos(ang) * v;
        const up = Math.sin(ang) * v; // negative = upwards
        const fall = 70 + Math.random() * 60; // gravity pull
        const dur = 750 + Math.random() * 450;
        s.animate(
          [
            { transform: `translate(0,0) scale(1) ${star ? 'rotate(45deg)' : ''}`, opacity: 1 },
            { transform: `translate(${dx * 0.6}px, ${up * 0.8}px) scale(1) ${star ? 'rotate(90deg)' : ''}`, opacity: 1, offset: 0.35 },
            { transform: `translate(${dx}px, ${up + fall}px) scale(.3) ${star ? 'rotate(160deg)' : ''}`, opacity: 0 },
          ],
          { duration: dur, easing: 'cubic-bezier(.25,.6,.4,1)', fill: 'forwards' },
        ).onfinish = () => s.remove();
      }
    };

    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-sparkle]');
      if (!el) return;
      let { clientX: x, clientY: y } = e;
      if (!x && !y) { const r = el.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
      burst(x, y);
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => { document.removeEventListener('click', onClick, { capture: true }); layer.remove(); };
  }, []);
  return null;
}
