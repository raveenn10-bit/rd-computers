'use client';
import { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

type Mode = 'system' | 'light' | 'dark';
const apply = (m: Mode) => {
  if (document.documentElement.classList.contains('admin-light')) return;
  const d = m === 'dark' || (m === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', d);
};

/** Small Auto / Light / Dark switch for the side menu. Auto follows the phone or computer setting live. */
export function ThemeSwitch() {
  const [mode, setMode] = useState<Mode>('system');
  useEffect(() => {
    let m: Mode = 'system';
    try { m = (localStorage.getItem('rd-theme') as Mode) || 'system'; } catch {}
    setMode(m);
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const on = () => { try { if ((localStorage.getItem('rd-theme') || 'system') === 'system') apply('system'); } catch { apply('system'); } };
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const set = (m: Mode) => { setMode(m); try { localStorage.setItem('rd-theme', m); } catch {} apply(m); };
  const opts: [Mode, typeof Sun, string][] = [['system', Monitor, 'Auto'], ['light', Sun, 'Light'], ['dark', Moon, 'Dark']];
  return (
    <div className="mt-3 mx-3 flex items-center justify-between gap-2">
      <span className="text-xs text-gray-500">Theme</span>
      <div className="flex rounded-full border border-gray-200 p-0.5" role="radiogroup" aria-label="Colour theme">
        {opts.map(([id, Icon, label]) => (
          <button key={id} type="button" role="radio" aria-checked={mode === id} aria-label={label} title={label} onClick={() => set(id)}
            className={`grid h-7 w-8 place-items-center rounded-full transition ${mode === id ? 'bg-[#D71920] text-white' : 'text-gray-500'}`}>
            <Icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>
    </div>
  );
}

/** Compact one-tap light/dark button for the header. */
export function ThemeToggleButton() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const sync = () => setDark(document.documentElement.classList.contains('dark'));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);
  const toggle = () => { const m: Mode = dark ? 'light' : 'dark'; try { localStorage.setItem('rd-theme', m); } catch {} apply(m); };
  return (
    <button type="button" onClick={toggle} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}
      className="p-2 rounded-xl hover:bg-[#F4F5F7] text-[#101114]">
      {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}
