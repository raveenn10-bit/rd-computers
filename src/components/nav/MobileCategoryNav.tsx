'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { TOP_LEVEL_CATEGORIES, getSubcategories, type Category } from '@/data/catalog';
import { CategoryIcon } from '@/components/CategoryIcon';

/** Expandable (accordion) category tree for the mobile drawer. */
export function MobileCategoryNav({ onNavigate }: { onNavigate: () => void }) {
  return (
    <ul className="space-y-0.5" aria-label="Categories">
      {TOP_LEVEL_CATEGORIES.map((c) => (
        <Node key={c.slug} cat={c} depth={0} onNavigate={onNavigate} />
      ))}
    </ul>
  );
}

function Node({ cat, depth, onNavigate }: { cat: Category; depth: number; onNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  const subs = getSubcategories(cat.slug);
  const id = `mcat-${cat.slug}`;
  return (
    <li>
      <div className="flex items-center">
        <Link
          href={`/category/${cat.slug}`}
          onClick={onNavigate}
          className={`flex-1 flex items-center gap-2.5 rounded-lg py-2 ${depth === 0 ? 'px-3 font-medium text-[#101114]' : 'px-2 text-[13px] text-gray-600'} hover:bg-gray-100`}
        >
          {depth === 0 && <CategoryIcon name={cat.icon} className="w-4 h-4 text-gray-500" />}
          <span className="flex-1">{depth === 0 ? cat.navLabel : cat.name}</span>
          {cat.count > 0 && <span className="text-[10px] font-bold text-[#D71920]">{cat.count}</span>}
        </Link>
        {subs.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls={id}
            aria-label={`${open ? 'Collapse' : 'Expand'} ${cat.name}`}
            className="p-2.5 rounded-lg text-gray-500 hover:bg-gray-100"
          >
            <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
      {subs.length > 0 && (
        <div
          id={id}
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
        >
          <ul className={`overflow-hidden ${depth === 0 ? 'ml-6 border-l border-gray-200 pl-2' : 'ml-3 pl-2'}`}>
            {subs.map((s) => (
              <Node key={s.slug} cat={s} depth={depth + 1} onNavigate={onNavigate} />
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}
