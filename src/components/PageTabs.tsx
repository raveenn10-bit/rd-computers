import Link from 'next/link';
import { CategoryIcon } from '@/components/CategoryIcon';

export type PageTab = { id: string; label: string; icon: string; note?: string };

/**
 * Section switcher for the five main pages (Shop / Services / About).
 * Each tab is a real link (`?tab=`) so it is shareable, crawlable and works without JS.
 * Mobile: horizontal snap rail; desktop: segmented pill bar.
 */
export function PageTabs({ base, tabs, active, label }: { base: string; tabs: PageTab[]; active: string; label: string }) {
  return (
    <nav aria-label={label} className="max-w-7xl mx-auto px-4 pt-6">
      <ul className="flex gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-1.5 sm:py-1.5 sm:inline-flex sm:rounded-2xl sm:bg-[#F4F5F7] sm:border sm:border-gray-200">
        {tabs.map((t, i) => {
          const isActive = t.id === active;
          const href = i === 0 ? base : `${base}?tab=${t.id}`;
          return (
            <li key={t.id} className="snap-start shrink-0">
              <Link
                href={href}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex items-center gap-2 h-11 px-4 rounded-xl text-sm font-semibold whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] focus-visible:ring-offset-2 ${
                  isActive
                    ? 'bg-[#101114] text-white shadow-sm'
                    : 'bg-[#F4F5F7] sm:bg-transparent text-[#101114] border border-gray-200 sm:border-transparent hover:bg-white hover:text-[#D71920]'
                }`}
              >
                <CategoryIcon name={t.icon} className={`w-4 h-4 ${isActive ? 'text-[#FFB800]' : 'text-[#D71920]'}`} />
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Pick a valid tab id from searchParams (falls back to the first tab). */
export function resolveTab(tabs: PageTab[], value: string | string[] | undefined) {
  const v = Array.isArray(value) ? value[0] : value;
  return tabs.find((t) => t.id === v)?.id ?? tabs[0].id;
}
