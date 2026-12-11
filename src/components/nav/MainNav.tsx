'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { MAIN_NAV, type NavItem, type NavLink } from '@/data/nav';
import { CategoryIcon } from '@/components/CategoryIcon';
import { SocialIcon } from '@/components/BrandLogo';

/** True when a nav link points at the page/tab currently shown. */
function useIsCurrent() {
  const pathname = usePathname();
  const params = useSearchParams();
  return (href: string, exact = false) => {
    if (href.startsWith('http')) return false;
    const [path, query] = href.split('?');
    if (path === '/') return pathname === '/';
    if (!pathname.startsWith(path)) return false;
    const wantTab = new URLSearchParams(query ?? '').get('tab');
    if (wantTab) return params.get('tab') === wantTab;
    return exact ? !params.get('tab') : true;
  };
}

function DropdownLink({ link, onNavigate, current }: { link: NavLink; onNavigate: () => void; current: boolean }) {
  const cls = `group/item flex items-start gap-3 rounded-xl px-3 py-2.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] ${
    current ? 'bg-red-50' : 'hover:bg-[#F4F5F7]'
  }`;
  const inner = (
    <>
      <span className={`mt-0.5 grid place-items-center w-8 h-8 shrink-0 rounded-lg ${current ? 'bg-[#D71920] text-white' : 'bg-[#D71920]/10 text-[#D71920]'}`}>
        {link.icon === 'whatsapp' ? <SocialIcon name="whatsapp" className="w-4 h-4" /> : <CategoryIcon name={link.icon} className="w-4 h-4" />}
      </span>
      <span className="min-w-0">
        <span className={`block text-sm font-semibold ${current ? 'text-[#D71920]' : 'text-[#101114] group-hover/item:text-[#D71920]'}`}>{link.label}</span>
        {link.note && <span className="block text-xs text-gray-500 mt-0.5">{link.note}</span>}
      </span>
    </>
  );
  return link.external ? (
    <a role="menuitem" href={link.href} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={cls}>{inner}</a>
  ) : (
    <Link role="menuitem" href={link.href} onClick={onNavigate} aria-current={current ? 'page' : undefined} className={cls}>{inner}</Link>
  );
}

function NavDropdown({ item, isCurrent }: { item: NavItem; isCurrent: (h: string, exact?: boolean) => boolean }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = isCurrent(item.href);

  const show = () => { if (timer.current) clearTimeout(timer.current); setOpen(true); };
  const hide = () => { timer.current = setTimeout(() => setOpen(false), 140); };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onDown = (e: MouseEvent) => !wrapRef.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onDown); };
  }, [open]);

  const base = `inline-flex items-center gap-1 h-11 px-1 whitespace-nowrap transition hover:text-[#D71920] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] rounded ${
    active ? 'text-[#D71920] font-semibold' : ''
  }`;

  if (!item.items) {
    return <Link href={item.href} aria-current={active ? 'page' : undefined} className={base}>{item.label}</Link>;
  }

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={show}
      onMouseLeave={hide}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); } }}
        className={base}
      >
        {item.label}
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <div
        className={`absolute left-1/2 -translate-x-1/2 top-full pt-1 z-50 transition duration-200 ease-out ${
          open ? 'opacity-100 translate-y-0 visible' : 'opacity-0 -translate-y-1 invisible pointer-events-none'
        }`}
      >
        <div role="menu" aria-label={item.label}
          className={`${item.columns === 2 ? 'w-[460px] grid grid-flow-col grid-rows-6 gap-x-6 px-5 py-3' : 'w-72 p-2'} rounded-2xl border border-gray-200 bg-white shadow-[0_24px_60px_-20px_rgba(16,17,20,0.4)]`}>
          {item.items.map((l) => item.columns === 2 ? (
            <Link key={l.label} role="menuitem" href={l.href} onClick={() => setOpen(false)}
              className={`group/c flex items-center gap-2 h-10 text-[13px] font-semibold uppercase tracking-[0.06em] whitespace-nowrap transition hover:text-[#D71920] ${isCurrent(l.href, true) ? 'text-[#D71920]' : 'text-[#101114]'}`}>
              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-gray-400 transition group-hover/c:translate-x-0.5 group-hover/c:text-[#D71920]" aria-hidden />
              {l.label}
            </Link>
          ) : (
            <DropdownLink key={l.label} link={l} current={isCurrent(l.href, true)} onNavigate={() => setOpen(false)} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Desktop main navigation: five main pages, each with a dropdown of its sections. */
export function MainNav() {
  const isCurrent = useIsCurrent();
  return (
    <div className="flex items-center gap-6">
      {MAIN_NAV.map((item) => <NavDropdown key={item.label} item={item} isCurrent={isCurrent} />)}
    </div>
  );
}

/** Mobile drawer: the same five pages as expandable groups. */
export function MobileMainNav({ onNavigate }: { onNavigate: () => void }) {
  const isCurrent = useIsCurrent();
  const [openLabel, setOpenLabel] = useState<string | null>(null);
  return (
    <ul className="space-y-1">
      {MAIN_NAV.map((item) => {
        const active = isCurrent(item.href);
        if (!item.items) {
          return (
            <li key={item.label}>
              <Link href={item.href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
                className={`flex items-center h-11 px-3 rounded-lg font-semibold ${active ? 'bg-red-50 text-[#D71920]' : 'hover:bg-gray-100'}`}>
                {item.label}
              </Link>
            </li>
          );
        }
        const expanded = openLabel === item.label;
        return (
          <li key={item.label}>
            <button type="button" aria-expanded={expanded} onClick={() => setOpenLabel(expanded ? null : item.label)}
              className={`w-full flex items-center justify-between h-11 px-3 rounded-lg font-semibold ${active ? 'text-[#D71920]' : ''} hover:bg-gray-100`}>
              {item.label}
              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`} aria-hidden />
            </button>
            <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${expanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <ul className="overflow-hidden pl-2">
                {item.items.map((l) => {
                  const cur = isCurrent(l.href, true);
                  const cls = `flex items-center gap-2.5 h-11 px-3 rounded-lg text-sm ${cur ? 'bg-red-50 text-[#D71920] font-semibold' : 'text-gray-700 hover:bg-gray-100'}`;
                  const content = (<>{l.icon === 'whatsapp' ? <SocialIcon name="whatsapp" className="w-4 h-4 text-[#25D366]" /> : <CategoryIcon name={l.icon} className="w-4 h-4 text-[#D71920]" />}{l.label}</>);
                  return (
                    <li key={l.label}>
                      {l.external ? (
                        <a href={l.href} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={cls} tabIndex={expanded ? 0 : -1}>{content}</a>
                      ) : (
                        <Link href={l.href} onClick={onNavigate} className={cls} tabIndex={expanded ? 0 : -1}>{content}</Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
