'use client';

import { useEffect, useState } from 'react';
import { Snowflake } from 'lucide-react';
import { SITE } from '@/data/site';

/** Snowfall on/off switch for the mobile menu (talks to <SnowFall> via window events). */
export function SnowSwitch() {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    const onState = (e: Event) => setOn(Boolean((e as CustomEvent<boolean>).detail));
    window.addEventListener('rd-snow-state', onState);
    window.dispatchEvent(new Event('rd-snow-ask'));
    return () => window.removeEventListener('rd-snow-state', onState);
  }, []);
  if (on === null || !SITE.christmas.snow) return null;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => window.dispatchEvent(new Event('rd-snow-toggle'))}
      className="mt-3 w-full flex items-center justify-between h-11 px-3 rounded-lg border border-gray-200 text-sm font-medium"
    >
      <span className="flex items-center gap-2"><Snowflake className={`w-4 h-4 ${on ? 'text-sky-500' : 'text-gray-400'}`} /> Snowfall effect</span>
      <span className={`relative w-10 h-6 rounded-full transition ${on ? 'bg-sky-500' : 'bg-gray-300'}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${on ? 'left-[18px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}
