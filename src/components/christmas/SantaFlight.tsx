'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SITE } from '@/data/site';

const QUIET_PATHS = ['/admin', '/cart', '/checkout', '/product/', '/q/'];

function Reindeer({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path d="M7 31 Q-3 27 -5 20 M7 31 L10 17 M10 17 L4 9 M10 17 L16 8 M10 17 L13 4" stroke="#87542c" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M42 30 Q48 16 61 20 L69 27 L65 35 L51 36 L46 43 L34 40 Z" fill="#965c35" />
      <path d="M46 29 Q29 25 24 35 Q20 48 38 49 L52 43 L49 37 Z" fill="#a96c3d" />
      <path d="M50 42 L59 55 M39 44 L40 58 M29 44 L21 55 M35 39 L28 52" stroke="#744226" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M59 55 l5 2 M40 58 l5 2 M21 55 l-5 2 M28 52 l-4 3" stroke="#42291d" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M60 25 Q69 13 78 21 Q84 28 76 34 L67 32 Z" fill="#b87949" />
      <path d="M77 22 L82 14 L84 23 M68 23 L67 15 L73 20" fill="#a96c3d" stroke="#744226" strokeWidth="1" />
      <circle cx="75" cy="26" r="1.5" fill="#281a14" />
      <circle cx="82" cy="30" r="2.5" fill="#dc3b35" />
      <path d="M28 32 Q49 29 62 33" stroke="#f3cf86" strokeWidth="2" fill="none" />
    </g>
  );
}

function SleighScene() {
  return (
    <svg viewBox="0 0 500 170" role="presentation" className="block w-full h-auto overflow-visible drop-shadow-[0_8px_8px_rgba(0,0,0,.25)]">
      <defs>
        <linearGradient id="rd-sleigh-red" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#F0443B" />
          <stop offset="1" stopColor="#9F1120" />
        </linearGradient>
        <linearGradient id="rd-sleigh-gold" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#FFDEA1" />
          <stop offset="1" stopColor="#B68132" />
        </linearGradient>
      </defs>
      <g fill="#f8dfa9" opacity=".8">
        <circle cx="25" cy="130" r="1.5" /><circle cx="47" cy="116" r="2" /><circle cx="66" cy="141" r="1" />
        <circle cx="95" cy="129" r="1.7" /><circle cx="121" cy="147" r="1" /><circle cx="454" cy="14" r="1.5" />
      </g>
      <g transform="translate(4 29)">
        <path d="M26 71 Q13 42 45 35 L76 34 L93 66 Z" fill="#8D1D28" />
        <path d="M30 75 Q25 63 39 57 L75 54 L79 79 Z" fill="url(#rd-sleigh-red)" />
        <path d="M45 54 Q61 32 68 34 Q78 39 74 55" fill="#C5202D" stroke="#F6C674" strokeWidth="2" />
        <rect x="32" y="56" width="17" height="18" rx="2" fill="#27805b" /><path d="M40 56 v18 M32 64 h17" stroke="#f6cc71" strokeWidth="2" />
        <path d="M83 54 L105 50 L116 78 L79 83 Z" fill="#eee7dc" />
        <ellipse cx="99" cy="49" rx="13" ry="15" fill="#f8d5b0" />
        <path d="M85 52 Q98 61 111 49 Q115 68 99 71 Q87 66 85 52 Z" fill="#fffdf8" />
        <path d="M84 38 Q93 18 104 25 Q113 32 114 42 Q98 36 84 43 Z" fill="#cf2331" />
        <path d="M83 42 Q98 36 115 43" stroke="#fffdf8" strokeWidth="7" strokeLinecap="round" />
        <circle cx="111" cy="28" r="5" fill="#fffdf8" />
        <circle cx="102" cy="48" r="1.5" fill="#423024" />
        <path d="M110 56 Q119 47 123 53 L129 61" stroke="#cf2331" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M74 63 Q110 75 132 64 L126 97 Q99 112 62 99 L49 78 Z" fill="url(#rd-sleigh-red)" stroke="#f0be68" strokeWidth="2.5" />
        <path d="M63 96 Q81 116 122 102 M56 107 Q104 126 144 102" stroke="url(#rd-sleigh-gold)" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M129 59 Q142 64 148 54" stroke="#e6c281" strokeWidth="2" fill="none" />
      </g>
      <path d="M151 83 Q230 62 284 71 Q334 81 391 76" stroke="#ebd0a3" strokeWidth="1.7" fill="none" opacity=".85" />
      <Reindeer x={196} y={45} size={1.05} />
      <Reindeer x={301} y={34} size={1.05} />
      <Reindeer x={401} y={22} size={.92} />
    </svg>
  );
}

/** A single quiet pass after page load, then one pass per minute while the tab is visible. */
export function SantaFlight() {
  const pathname = usePathname();
  const [reduced, setReduced] = useState(true);
  const [active, setActive] = useState(false);
  const enabled = Object.values(SITE.christmas).some(Boolean) && !QUIET_PATHS.some((path) => pathname.startsWith(path));

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!enabled || reduced) return;
    const launch = () => {
      if (document.visibilityState === 'visible') setActive(true);
    };
    let repeats: number | undefined;
    const first = window.setTimeout(() => {
      launch();
      repeats = window.setInterval(launch, 60000);
    }, 10000);
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') setActive(false);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearTimeout(first);
      if (repeats !== undefined) window.clearInterval(repeats);
      document.removeEventListener('visibilitychange', onVisibility);
      setActive(false);
    };
  }, [enabled, reduced]);

  if (!enabled || reduced || !active) return null;
  return (
    <div className="santa-flight pointer-events-none fixed bottom-0 left-0 z-[46] w-[min(74vw,480px)] sm:w-[min(48vw,520px)]" aria-hidden="true" onAnimationEnd={() => setActive(false)}>
      <SleighScene />
    </div>
  );
}
