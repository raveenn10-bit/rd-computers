'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Gift, Sparkles, Truck } from 'lucide-react';
import { Bells, Bokeh, ChristmasTree, FairyLights, GiftStack } from '@/components/christmas/Decor';

const CAPTIONS = [
  {
    kicker: 'Season’s Greetings',
    title: 'A Merry Tech Christmas',
    body: 'This season’s laptop, gaming PC and component deals at RD Computers Minuwangoda.',
  },
  {
    kicker: 'Free on selected ASUS laptops',
    title: 'Free ASUS Backpack',
    body: 'Selected ASUS Vivobook models include a free backpack. Check each product for its warranty and inclusions.',
  },
  {
    kicker: 'Unwrap the savings',
    title: 'Christmas Mega Sale 2026',
    body: 'Brand new laptops from Rs. 189,000 and ink tank printers from Rs. 47,500 — while stocks last.',
  },
];

function useCountdown() {
  const [left, setLeft] = useState<{ d: number; h: number; m: number; s: number } | null>(null);
  useEffect(() => {
    const target = new Date('2026-12-25T00:00:00+05:30').getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff / 3600000) % 24),
        m: Math.floor((diff / 60000) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return left;
}

/**
 * Christmas Mega Sale band (replaces the old 3D tree scene): warm bokeh background,
 * fairy lights on the top edge, presents in both bottom corners and a live countdown.
 */
export function ChristmasSale() {
  const countdown = useCountdown();
  const [main, ...points] = [CAPTIONS[2], CAPTIONS[0], CAPTIONS[1]];
  return (
    <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_70%_20%,#1d2b55_0%,#0b1020_55%,#06080f_100%)] text-white pt-20 pb-36 sm:pb-44" aria-label="Christmas Mega Sale">
      <Bokeh tone="dark" />
      <FairyLights count={30} />
      <div className="relative z-10 max-w-7xl mx-auto px-4 grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D71920] text-white text-[11px] font-bold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5" /> {main.kicker}
          </span>
          <h2 className="mt-4 font-heading font-bold text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight">{main.title}</h2>
          <p className="mt-4 text-sm sm:text-base text-blue-100/80 leading-relaxed max-w-xl">{main.body}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link data-sparkle href="/shop?tab=offers" className="px-6 py-3 rounded-xl bg-[#D71920] hover:bg-[#B01218] text-white font-semibold text-sm shadow-lg shadow-red-900/40 inline-flex items-center gap-2">
              <Gift className="w-4 h-4" /> Shop Christmas Offers
            </Link>
            <Link href="/shop" className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm inline-flex items-center gap-2">
              <Truck className="w-4 h-4" /> Browse All
            </Link>
          </div>
          <div className="mt-8 flex gap-2 sm:gap-3" aria-label="Countdown to Christmas">
            {(['d', 'h', 'm', 's'] as const).map((k) => (
              <div key={k} className="w-16 sm:w-20 rounded-2xl bg-white/10 border border-white/15 backdrop-blur px-2 py-2.5 text-center">
                <div className="font-heading font-bold text-2xl sm:text-3xl tabular-nums">{countdown ? String(countdown[k]).padStart(2, '0') : '--'}</div>
                <div className="text-[10px] uppercase tracking-widest text-[#FFB800]">{{ d: 'Days', h: 'Hours', m: 'Mins', s: 'Secs' }[k]}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-4">
          {points.map((c) => (
            <div key={c.title} className="rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-sm p-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#FFB800]">{c.kicker}</p>
              <p className="mt-1 font-heading font-bold text-xl">{c.title}</p>
              <p className="mt-1.5 text-sm text-blue-100/75 leading-relaxed">{c.body}</p>
            </div>
          ))}
        </div>
      </div>
      <ChristmasTree className="pointer-events-none absolute bottom-0 left-[92px] sm:left-[140px] lg:left-[170px] z-0 h-[118px] sm:h-[150px] lg:h-[170px] w-auto" />
      <ChristmasTree className="pointer-events-none absolute bottom-0 right-[92px] sm:right-[140px] lg:right-[170px] z-0 h-[96px] sm:h-[130px] lg:h-[150px] w-auto" />
      <GiftStack side="left" />
      <GiftStack side="right" />
      <Bells className="absolute top-6 left-4 sm:left-8 w-12 sm:w-16 z-10" />
      <Bells className="absolute top-6 right-4 sm:right-8 w-12 sm:w-16 z-10" delay={1.2} />
    </section>
  );
}
