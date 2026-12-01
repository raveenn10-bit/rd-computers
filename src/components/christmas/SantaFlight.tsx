'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { SITE } from '@/data/site';

const QUIET_PATHS = ['/admin', '/cart', '/checkout', '/product/', '/q/'];

function ReindeerLeg({ x, phase, coat, rear }: { x: number; phase: string; coat: string; rear: boolean }) {
  const knee = rear ? -5 : 4;
  return (
    <g transform={`translate(${x} 43)`}>
      <g stroke={coat} strokeLinecap="round">
        <animateTransform attributeName="transform" type="rotate" values="-24;12;28;4;-24" dur=".84s" begin={phase} repeatCount="indefinite" />
        <path d={`M0 0 Q0 6 ${knee} 12`} strokeWidth="5" />
        <g transform={`translate(${knee} 12)`}>
          <g>
            <animateTransform attributeName="transform" type="rotate" values="8;40;23;-6;8" dur=".84s" begin={phase} repeatCount="indefinite" />
            <path d="M0 0 Q-2 6 1 12" strokeWidth="3.5" />
            <path d="M1 12 l3 1" stroke="#463128" strokeWidth="3" />
          </g>
        </g>
      </g>
    </g>
  );
}

function SleighScene() {
  return (
    <svg viewBox="0 0 540 175" fill="none" role="presentation" className="santa-sleigh-svg block h-auto w-full overflow-visible">
      <defs>
        <linearGradient id="rd-sleigh-red" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#ef4444" />
          <stop offset="1" stopColor="#991b1b" />
        </linearGradient>
        <linearGradient id="rd-sleigh-gold" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#fde047" />
          <stop offset=".5" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#fef08a" />
        </linearGradient>
        <radialGradient id="rd-nose-light"><stop stopColor="#ff3b3b" /><stop offset=".55" stopColor="#ef4444" stopOpacity=".55" /><stop offset="1" stopColor="#ef4444" stopOpacity="0" /></radialGradient>
        <linearGradient id="rd-trail" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#fde047" stopOpacity="0" /><stop offset="1" stopColor="#fef08a" stopOpacity=".8" /></linearGradient>
      </defs>

      <g fill="#f5faff">
        {Array.from({ length: 11 }, (_, i) => (
          <circle key={i} cx={112} cy={120 + (i % 4) * 2} r={1 + (i % 3) * .45}>
            <animateTransform attributeName="transform" type="translate" from="0 0" to={`${-72 - (i % 4) * 9} ${12 + (i % 5) * 5}`} dur="1.7s" begin={`-${i * .155}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;.8;.48;0" dur="1.7s" begin={`-${i * .155}s`} repeatCount="indefinite" />
          </circle>
        ))}
      </g>

      <path d="M214 82 Q270 99 320 82 Q378 98 437 77" stroke="#fde047" strokeWidth="1.8" strokeLinecap="round" opacity=".9" />
      <path d="M214 88 Q270 107 323 89 Q378 104 438 84" stroke="#f59e0b" strokeWidth="1.4" strokeLinecap="round" opacity=".75" />

      <g>
        <ellipse cx="144" cy="84" rx="23" ry="25" fill="#92400e" />
        <rect x="130" y="54" width="13" height="15" rx="2" fill="#22c55e" transform="rotate(-12 130 54)" />
        <path d="M136 54v14M130 61h13" stroke="#fde047" strokeWidth="2" transform="rotate(-12 130 54)" />
        <rect x="149" y="52" width="14" height="14" rx="2" fill="#3b82f6" transform="rotate(14 149 52)" />
        <path d="M156 52v14M149 59h14" stroke="#f87171" strokeWidth="2" transform="rotate(14 149 52)" />
        <path d="M162 96c0-25 37-25 37 0z" fill="#dc2626" /><rect x="163" y="88" width="35" height="5" rx="2" fill="#1e293b" /><rect x="176" y="87" width="8" height="7" rx="1.5" fill="#facc15" />
        <g className="santa-wave-arm"><path d="M192 80l17-16" stroke="#dc2626" strokeWidth="9" strokeLinecap="round" /><circle cx="211" cy="62" r="5" fill="#1e293b" /><circle cx="206" cy="67" r="4.5" fill="#fff" /></g>
        <circle cx="182" cy="64" r="11" fill="#fed7aa" /><circle cx="187" cy="65" r="2.1" fill="#fb7185" opacity=".7" /><circle cx="185" cy="61" r="1.4" fill="#0f172a" />
        <path d="M173 67c0 14 20 16 22 1-4-2-11 0-13-1-4-1-7-1-9 0z" fill="#fff" />
        <path d="M170 59c2-15 18-16 22-3z" fill="#dc2626" /><path d="M173 49c-8-3-15 2-18 8" stroke="#dc2626" strokeWidth="6" strokeLinecap="round" /><circle cx="154" cy="58" r="4.2" fill="#fff" /><rect x="169" y="55" width="25" height="5.5" rx="3" fill="#fff" />
      </g>

      <g>
        <path d="M98 128h128c16 0 22-11 18-20-3-5-9-4-10 1" stroke="url(#rd-sleigh-gold)" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M128 114l-4 14M202 114l4 14" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M110 80c-6 22 4 36 24 36h76c15 0 22-12 16-24-5-9-14-6-20 2h-42c-8 0-18-22-36-22-10 0-16 3-18 8z" fill="url(#rd-sleigh-red)" />
        <path d="M112 81c12-7 36-5 50 13h46c7-8 14-8 17-2" stroke="url(#rd-sleigh-gold)" strokeWidth="3.2" strokeLinecap="round" />
      </g>

      <g transform="translate(278 50)">
        <ReindeerLeg x={22} phase="-.41s" coat="#78350f" rear={true} /><ReindeerLeg x={28} phase="-.07s" coat="#92400e" rear={true} />
        <ReindeerLeg x={54} phase="-.62s" coat="#78350f" rear={false} /><ReindeerLeg x={60} phase="-.24s" coat="#92400e" rear={false} />
        <ellipse cx="40" cy="37" rx="25" ry="12" fill="#92400e" /><path d="M54 27q6 10 0 20" stroke="#dc2626" strokeWidth="4" /><circle cx="57" cy="45" r="2.6" fill="#fde047" />
        <path d="M56 32l12-14" stroke="#92400e" strokeWidth="9" strokeLinecap="round" /><ellipse cx="73" cy="17" rx="10" ry="6.5" fill="#92400e" transform="rotate(10 73 17)" /><circle cx="76" cy="15" r="1.4" fill="#0f172a" /><circle cx="83" cy="18" r="2.2" fill="#451a03" />
        <path d="M68 12L64 2m2 5l5-3m-6 7l-5-4M72 11l3-10m-1 5l5-2" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
      </g>

      <g transform="translate(392 42)">
        <ReindeerLeg x={22} phase="-.16s" coat="#78350f" rear={true} /><ReindeerLeg x={28} phase="-.56s" coat="#a16207" rear={true} />
        <ReindeerLeg x={54} phase="-.30s" coat="#78350f" rear={false} /><ReindeerLeg x={60} phase="-.71s" coat="#a16207" rear={false} />
        <ellipse cx="40" cy="37" rx="25" ry="12" fill="#a16207" /><path d="M54 27q6 10 0 20" stroke="#dc2626" strokeWidth="4.2" /><circle cx="57" cy="45" r="2.8" fill="#fde047" />
        <path d="M56 32l13-15" stroke="#a16207" strokeWidth="9" strokeLinecap="round" /><ellipse cx="74" cy="16" rx="10.5" ry="6.8" fill="#a16207" transform="rotate(8 74 16)" /><circle cx="77" cy="14" r="1.5" fill="#0f172a" />
        <circle className="rudolph-glow" cx="86" cy="17" r="11" fill="url(#rd-nose-light)" /><circle className="rudolph-glow" cx="85" cy="17" r="3.4" fill="#ff2a2a" />
        <path d="M69 11L65 1m2 5l5-3m-6 7l-5-4M73 10l3-10m-1 5l5-2" stroke="#d97706" strokeWidth="2" strokeLinecap="round" />
      </g>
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
    <div className="santa-flight pointer-events-none fixed bottom-0 left-0 z-[46] w-[min(88vw,460px)] sm:w-[min(44vw,540px)]" aria-hidden="true" onAnimationEnd={() => setActive(false)}>
      <div className="santa-flight-bob"><SleighScene /></div>
    </div>
  );
}
