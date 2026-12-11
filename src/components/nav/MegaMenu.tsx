'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronRight, Percent } from 'lucide-react';
import { TOP_LEVEL_CATEGORIES, getSubcategories } from '@/data/catalog';
import { CategoryIcon } from '@/components/CategoryIcon';

// Client's order (same as the Games Street style list): left column first, then right.
const SUB_ORDER: Record<string, string[]> = {
  'computer-components': ['processors', 'cpu-coolers', 'motherboards', 'memory-ram', 'optical-disk-drives', 'monitors-displays', 'hard-disk-drives', 'solid-state-drives', 'power-supplies', 'computer-casing', 'graphics-cards'],
};
function sortSubs<T extends { slug: string }>(parent: string, list: T[]): T[] {
  const order = SUB_ORDER[parent];
  if (!order) return list;
  const rank = (s: string) => { const i = order.indexOf(s); return i < 0 ? order.length : i; };
  return [...list].sort((a, b) => rank(a.slug) - rank(b.slug));
}

/** Desktop "All Categories" mega menu: top-level rail on the left, sub-categories of the hovered item on the right. */
export function MegaMenu() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(TOP_LEVEL_CATEGORIES[0]?.slug);
  const wrapRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onClick = (e: MouseEvent) => !wrapRef.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  const activeCat = TOP_LEVEL_CATEGORIES.find((c) => c.slug === active) ?? TOP_LEVEL_CATEGORIES[0];
  const subs = activeCat ? sortSubs(activeCat.slug, getSubcategories(activeCat.slug)) : [];

  return (
    <div ref={wrapRef} className="relative" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D71920] text-white font-semibold text-xs uppercase tracking-wider"
      >
        All Categories <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>

      <div
        className={`absolute left-0 top-full pt-2 z-50 transition-all duration-200 ease-out origin-top ${
          open ? 'opacity-100 translate-y-0 visible' : 'opacity-0 -translate-y-1 invisible pointer-events-none'
        }`}
      >
        <div className="w-[860px] bg-white border border-gray-200 rounded-2xl shadow-[0_30px_70px_-25px_rgba(16,17,20,0.45)] overflow-hidden grid grid-cols-[250px_1fr]">
          <ul className="bg-[#F6F7F9] py-2 border-r border-gray-100" role="menu" aria-label="Categories">
            {TOP_LEVEL_CATEGORIES.map((c) => {
              const isActive = c.slug === activeCat?.slug;
              return (
                <li key={c.slug} role="none">
                  <Link
                    role="menuitem"
                    href={`/category/${c.slug}`}
                    onMouseEnter={() => setActive(c.slug)}
                    onFocus={() => setActive(c.slug)}
                    onClick={() => setOpen(false)}
                    className={`group flex items-center gap-3 px-4 py-2.5 text-sm transition ${
                      isActive ? 'bg-white text-[#D71920] font-semibold shadow-[inset_3px_0_0_#D71920]' : 'text-[#101114] hover:text-[#D71920]'
                    }`}
                  >
                    <CategoryIcon name={c.icon} className="w-4 h-4 shrink-0" />
                    <span className="flex-1 truncate">{c.navLabel}</span>
                    {c.count > 0 && <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#D71920]">{c.count}</span>}
                    {getSubcategories(c.slug).length > 0 && <ChevronRight className="w-3.5 h-3.5 text-gray-300" />}
                  </Link>
                </li>
              );
            })}
            <li role="none" className="mt-1 border-t border-gray-200/70 pt-1">
              <Link role="menuitem" href="/shop?tab=offers" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm font-bold text-[#D71920]">
                <Percent className="w-4 h-4" /> Special Offers
              </Link>
            </li>
          </ul>

          <div className="p-6 min-h-[360px]">
            {activeCat && (
              <>
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-gray-100">
                  <div>
                    <p className="font-heading font-bold text-lg text-[#101114]">{activeCat.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{activeCat.description}</p>
                  </div>
                  <Link href={`/category/${activeCat.slug}`} onClick={() => setOpen(false)} className="shrink-0 inline-flex items-center gap-1 text-xs font-semibold text-[#D71920] hover:gap-2 transition-all">
                    View all{activeCat.count > 0 ? ` (${activeCat.count})` : ''} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
                {subs.length > 0 ? (
                  <ul className="mt-4 columns-2 gap-10">
                    {subs.map((s) => (
                      <li key={s.slug} className="break-inside-avoid">
                        <Link
                          href={`/category/${s.slug}`}
                          onClick={() => setOpen(false)}
                          className="group flex items-center gap-2.5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.06em] text-[#101114] hover:text-[#D71920] transition"
                        >
                          <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-400 group-hover:text-[#D71920] group-hover:translate-x-0.5 transition" />
                          <span className="truncate">{s.name}</span>
                        </Link>
                        {activeCat.slug !== 'computer-components' && getSubcategories(s.slug).map((g) => (
                          <Link key={g.slug} href={`/category/${g.slug}`} onClick={() => setOpen(false)} className="block pl-6 pb-1.5 text-xs text-gray-500 hover:text-[#D71920]">
                            {g.name}
                          </Link>
                        ))}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-6 text-sm text-gray-500">
                    Browse all {activeCat.name.toLowerCase()} or{' '}
                    <a href="https://wa.me/94773935750" target="_blank" rel="noopener noreferrer" className="text-[#D71920] font-semibold">ask us on WhatsApp</a>.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
