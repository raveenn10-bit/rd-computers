/**
 * Static, CSS-animated Christmas decor (server components — no JS cost).
 * Everything is aria-hidden + pointer-events:none and calms down under prefers-reduced-motion (see globals.css).
 */

/* ───────────────────────── Warm fairy lights ───────────────────────── */

/**
 * A sagging string of warm-white and gold glass bulbs with a soft staggered "bloom".
 * Hover the string and the bulbs sway a little, as if a breeze passed.
 * Place at the top edge of a section (it is NOT sticky).
 */
export function FairyLights({ count = 28, className = '' }: { count?: number; className?: string }) {
  const sags = Math.ceil(count / 4);
  const seg = 100 / sags;
  let d = 'M0 2';
  for (let i = 0; i < sags; i++) d += ` Q ${seg * i + seg / 2} 13 ${seg * (i + 1)} 2`;
  return (
    <div className={`fairy pointer-events-auto absolute inset-x-0 top-0 h-9 z-20 ${className}`} aria-hidden>
      <svg className="absolute inset-x-0 top-0 w-full h-4" preserveAspectRatio="none" viewBox="0 0 100 14">
        <path d={d} stroke="#1f2a1f" strokeWidth="1.3" fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      <ul className="absolute inset-x-0 top-0 h-full">
        {Array.from({ length: count }).map((_, i) => {
          // position each bulb on the sag curve
          const x = ((i + 0.5) / count) * 100;
          const local = ((x % seg) / seg) * 2 - 1; // -1..1 within a sag
          const y = 2 + (1 - local * local) * 9.5; // parabola, matches the path depth
          const gold = i % 3 === 1;
          return (
            <li
              key={i}
              className={`fairy-bulb ${gold ? 'fairy-gold' : ''} ${i % 2 ? 'hidden sm:block' : ''}`}
              style={{ left: `${x}%`, top: `${(y / 14) * 16}px`, animationDelay: `${(i * 0.37) % 3.2}s`, ['--sway' as string]: `${(i % 5) * 0.12}s` }}
            />
          );
        })}
      </ul>
    </div>
  );
}

/* ───────────────────────── Out-of-focus bokeh ───────────────────────── */

const BOKEH = [
  { x: 8, y: 22, s: 120, c: 'gold', d: 22 },
  { x: 22, y: 70, s: 70, c: 'crimson', d: 18 },
  { x: 38, y: 12, s: 46, c: 'gold', d: 26 },
  { x: 55, y: 78, s: 140, c: 'crimson', d: 30 },
  { x: 68, y: 30, s: 64, c: 'gold', d: 20 },
  { x: 82, y: 64, s: 110, c: 'gold', d: 28 },
  { x: 92, y: 16, s: 54, c: 'crimson', d: 24 },
  { x: 46, y: 46, s: 34, c: 'gold', d: 16 },
];

/** Soft warm-gold and crimson light orbs drifting slowly behind content (holiday-photo background). */
export function Bokeh({ tone = 'dark', className = '' }: { tone?: 'dark' | 'light'; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {BOKEH.map((b, i) => (
        <span
          key={i}
          className={`bokeh-orb bokeh-${b.c} ${tone === 'light' ? 'bokeh-light' : ''} ${i > 5 ? 'hidden md:block' : ''}`}
          style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.s, height: b.s, animationDuration: `${b.d}s`, animationDelay: `${-i * 3}s` }}
        />
      ))}
    </div>
  );
}

/* ───────────────────────── Wrapped gifts ───────────────────────── */

type GiftSpec = { w: number; h: number; box: string; boxDark: string; ribbon: string; x: number };

function GiftBox({ g, delay }: { g: GiftSpec; delay: number }) {
  const lid = Math.max(8, g.h * 0.2);
  return (
    <g className="gift-bob" style={{ animationDelay: `${delay}s` }} transform={`translate(${g.x} ${100 - g.h})`}>
      {/* bow */}
      <path d={`M${g.w / 2} 2 C ${g.w / 2 - 14} -12, ${g.w / 2 - 24} 2, ${g.w / 2} 2 Z`} fill={g.ribbon} stroke="rgba(0,0,0,.18)" strokeWidth=".6" transform="translate(0 0)" />
      <path d={`M${g.w / 2} 2 C ${g.w / 2 + 14} -12, ${g.w / 2 + 24} 2, ${g.w / 2} 2 Z`} fill={g.ribbon} stroke="rgba(0,0,0,.18)" strokeWidth=".6" />
      {/* body */}
      <rect x="3" y={lid} width={g.w - 6} height={g.h - lid} rx="2" fill={g.box} />
      <rect x={g.w - 3 - (g.w - 6) * 0.28} y={lid} width={(g.w - 6) * 0.28} height={g.h - lid} fill={g.boxDark} opacity=".55" />
      {/* lid */}
      <rect x="0" y="2" width={g.w} height={lid} rx="2" fill={g.box} />
      <rect x="0" y={lid - 2} width={g.w} height="3" fill="rgba(0,0,0,.18)" />
      {/* ribbons */}
      <rect x={g.w / 2 - 3.5} y="2" width="7" height={g.h - 2} fill={g.ribbon} />
      <rect x="3" y={lid + (g.h - lid) * 0.42} width={g.w - 6} height="6" fill={g.ribbon} opacity=".9" />
      {/* glossy highlight */}
      <rect x="6" y={lid + 4} width="4" height={(g.h - lid) * 0.5} rx="2" fill="#fff" opacity=".18" />
    </g>
  );
}

const SETS: Record<'left' | 'right', GiftSpec[]> = {
  left: [
    { w: 62, h: 58, box: '#C8102E', boxDark: '#7d0a1c', ribbon: '#F5C542', x: 4 },
    { w: 42, h: 40, box: '#1F7A4D', boxDark: '#0f4429', ribbon: '#E8E1D3', x: 70 },
    { w: 34, h: 74, box: '#F4EFE6', boxDark: '#b9ad97', ribbon: '#C8102E', x: 116 },
  ],
  right: [
    { w: 38, h: 46, box: '#F5C542', boxDark: '#a6801c', ribbon: '#C8102E', x: 4 },
    { w: 66, h: 66, box: '#14365D', boxDark: '#0a1d33', ribbon: '#F5C542', x: 46 },
    { w: 40, h: 36, box: '#C8102E', boxDark: '#7d0a1c', ribbon: '#F4EFE6', x: 116 },
  ],
};

/** Two to three wrapped presents sitting at a section's bottom corner. */
export function GiftStack({ side, className = '' }: { side: 'left' | 'right'; className?: string }) {
  return (
    <div className={`pointer-events-none absolute bottom-0 z-0 ${side === 'left' ? 'left-1 sm:left-3' : 'right-1 sm:right-3'} ${className}`} aria-hidden>
      <svg viewBox="0 -14 160 114" className="w-[104px] sm:w-[150px] lg:w-[180px] h-auto drop-shadow-[0_10px_14px_rgba(0,0,0,0.28)] overflow-visible">
        <ellipse cx="80" cy="99" rx="78" ry="3.5" fill="rgba(0,0,0,.18)" />
        {SETS[side].map((g, i) => <GiftBox key={i} g={g} delay={i * 0.6 + (side === 'right' ? 0.3 : 0)} />)}
      </svg>
    </div>
  );
}

/* ───────────────────────── Snow drift (footer top edge) ───────────────────────── */

/** Soft snow piled along the top edge of a dark section (used on the footer). */
export function SnowDrift({ className = '' }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-x-0 -top-px h-10 sm:h-14 ${className}`} aria-hidden>
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="w-full h-full">
        <defs>
          <linearGradient id="drift" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".75" stopColor="#f2f6fb" />
            <stop offset="1" stopColor="#dfe7f1" />
          </linearGradient>
        </defs>
        <path
          d="M0 0 H1440 V18 C1390 30 1350 42 1290 34 C1230 26 1200 46 1130 44 C1060 42 1040 24 970 28 C900 32 880 52 800 50 C720 48 700 26 630 30 C560 34 540 50 470 46 C400 42 380 22 310 28 C240 34 220 50 150 46 C90 42 50 26 0 30 Z"
          fill="url(#drift)"
        />
        <path
          d="M0 30 C50 26 90 42 150 46 C220 50 240 34 310 28 C380 22 400 42 470 46 C540 50 560 34 630 30 C700 26 720 48 800 50 C880 52 900 32 970 28 C1040 24 1060 42 1130 44 C1200 46 1230 26 1290 34 C1350 42 1390 30 1440 18"
          fill="none" stroke="rgba(160,185,215,.55)" strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
