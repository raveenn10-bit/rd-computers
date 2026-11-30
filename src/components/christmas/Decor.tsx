import { SITE } from '@/data/site';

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
  if (!SITE.christmas.lights) return null;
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
  if (!SITE.christmas.bokeh) return null;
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
  if (!SITE.christmas.gifts) return null;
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
  if (!SITE.christmas.snow) return null;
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

/* ───────────────────────── Christmas tree ───────────────────────── */

const ORNAMENTS = [
  { x: 50, y: 40, c: '#F5C542' }, { x: 38, y: 62, c: '#C8102E' }, { x: 62, y: 70, c: '#F4EFE6' },
  { x: 30, y: 92, c: '#F5C542' }, { x: 55, y: 96, c: '#C8102E' }, { x: 72, y: 104, c: '#F5C542' },
  { x: 24, y: 124, c: '#C8102E' }, { x: 46, y: 128, c: '#F4EFE6' }, { x: 66, y: 134, c: '#C8102E' }, { x: 80, y: 126, c: '#F5C542' },
];
const TWINKLES = [
  { x: 44, y: 52 }, { x: 58, y: 56 }, { x: 34, y: 80 }, { x: 64, y: 86 }, { x: 46, y: 108 },
  { x: 28, y: 112 }, { x: 74, y: 118 }, { x: 36, y: 140 }, { x: 58, y: 146 }, { x: 18, y: 146 }, { x: 84, y: 146 },
];

/** A decorated pine tree with a glowing star, baubles and softly twinkling lights. */
export function ChristmasTree({ className = '', snow = true }: { className?: string; snow?: boolean }) {
  if (!SITE.christmas.trees) return null;
  return (
    <svg viewBox="0 0 100 180" className={`xmas-tree ${className}`} aria-hidden>
      <ellipse cx="50" cy="176" rx="34" ry="3.5" fill="rgba(0,0,0,.22)" />
      <rect x="44" y="154" width="12" height="20" rx="2" fill="#6b3f1f" />
      <rect x="44" y="154" width="4" height="20" fill="#8a5a33" opacity=".6" />
      {/* three tiers */}
      <path d="M50 92 L92 158 Q50 168 8 158 Z" fill="url(#treeG)" />
      <path d="M50 58 L84 120 Q50 130 16 120 Z" fill="url(#treeG)" />
      <path d="M50 22 L74 80 Q50 88 26 80 Z" fill="url(#treeG)" />
      {snow && (
        <g fill="#fff" opacity=".92">
          <path d="M26 80 Q50 88 74 80 Q66 86 58 84 Q50 90 42 85 Q34 87 26 80Z" />
          <path d="M16 120 Q50 130 84 120 Q74 127 64 124 Q54 131 44 126 Q30 129 16 120Z" />
          <path d="M8 158 Q50 168 92 158 Q80 166 68 163 Q56 170 44 165 Q26 168 8 158Z" />
        </g>
      )}
      {/* garland */}
      <path d="M30 70 Q50 78 68 64" stroke="#F5C542" strokeWidth="1.3" fill="none" opacity=".8" />
      <path d="M22 108 Q50 118 78 100" stroke="#F5C542" strokeWidth="1.3" fill="none" opacity=".8" />
      <path d="M14 146 Q50 156 86 138" stroke="#F5C542" strokeWidth="1.3" fill="none" opacity=".8" />
      {ORNAMENTS.map((o, i) => (
        <g key={i}>
          <circle cx={o.x} cy={o.y} r="3.6" fill={o.c} />
          <circle cx={o.x - 1.1} cy={o.y - 1.2} r="1" fill="#fff" opacity=".7" />
        </g>
      ))}
      {TWINKLES.map((t, i) => (
        <circle key={i} className="tree-twinkle" cx={t.x} cy={t.y} r="1.6" fill="#fff4c2" style={{ animationDelay: `${(i * 0.43) % 2.6}s` }} />
      ))}
      {/* star */}
      <circle className="tree-star-glow" cx="50" cy="18" r="13" fill="url(#starGlow)" />
      <path d="M50 6 L53.2 14.4 L62 14.6 L55 20 L57.6 28.6 L50 23.6 L42.4 28.6 L45 20 L38 14.6 L46.8 14.4 Z" fill="#FFD34D" stroke="#E8A317" strokeWidth=".8" />
    </svg>
  );
}

/* ───────────────────────── Jingle bells ───────────────────────── */

function Bell({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 0) ${flip ? 'scale(-1 1)' : ''}`}>
      <path d="M0 -20 C -11 -20 -15 -8 -15 4 C -15 10 -18 13 -21 15 L 21 15 C 18 13 15 10 15 4 C 15 -8 11 -20 0 -20 Z" fill="url(#bellG)" stroke="#a87412" strokeWidth=".8" />
      <path d="M -8 -12 C -11 -6 -11 2 -10 8" stroke="#fff6cf" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity=".7" />
      <rect x="-21" y="13" width="42" height="4" rx="2" fill="#d79a1f" />
      <circle cx="0" cy="20" r="4" fill="#c98a16" />
      <circle cx="-1" cy="19" r="1.3" fill="#fff3c4" opacity=".8" />
    </g>
  );
}

/**
 * A pair of golden bells tied with a red bow, gently swinging. Hang it from the top of a section.
 */
export function Bells({ className = '', delay = 0 }: { className?: string; delay?: number }) {
  if (!SITE.christmas.bells) return null;
  return (
    <div className={`pointer-events-none ${className}`} aria-hidden>
      <svg viewBox="-40 -48 80 80" className="xmas-bells w-full h-auto overflow-visible" style={{ animationDelay: `${delay}s` }}>
        <line x1="0" y1="-48" x2="0" y2="-36" stroke="#8b0f1f" strokeWidth="2" />
        <g className="xmas-bell-l"><Bell x={-11} /></g>
        <g className="xmas-bell-r"><Bell x={11} flip /></g>
        {/* bow */}
        <path d="M0 -34 C -14 -46 -22 -30 -6 -30 Z" fill="#C8102E" />
        <path d="M0 -34 C 14 -46 22 -30 6 -30 Z" fill="#C8102E" />
        <path d="M-3 -31 L -12 -14 L -6 -16 Z M3 -31 L 12 -14 L 6 -16 Z" fill="#a10c24" />
        <circle cx="0" cy="-32" r="4" fill="#e0213f" />
      </svg>
    </div>
  );
}

/**
 * Shared SVG gradients for the tree and bells — rendered once in the layout so every instance
 * (including ones hidden on small screens) can reference them. Not display:none on purpose.
 */
export function XmasDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden focusable="false">
      <defs>
        <linearGradient id="treeG" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#0d5a34" /><stop offset=".55" stopColor="#13804a" /><stop offset="1" stopColor="#0a4a2b" />
        </linearGradient>
        <radialGradient id="starGlow"><stop offset="0" stopColor="#fff3c4" stopOpacity=".95" /><stop offset="1" stopColor="#ffd34d" stopOpacity="0" /></radialGradient>
        <linearGradient id="bellG" x1="0" x2="1">
          <stop offset="0" stopColor="#f7d36a" /><stop offset=".45" stopColor="#ffe9a3" /><stop offset="1" stopColor="#c98a16" />
        </linearGradient>
      </defs>
    </svg>
  );
}
