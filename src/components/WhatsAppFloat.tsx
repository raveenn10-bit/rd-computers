'use client';

import { useEffect, useState } from 'react';
import { BUSINESS_INFO } from '@/data/catalog';

/** Floating WhatsApp chat button with pulse rings, festive hat and a tooltip bubble. */
export function WhatsAppFloat() {
  const [showBubble, setShowBubble] = useState(false);

  useEffect(() => {
    const show = setTimeout(() => setShowBubble(true), 3500);
    const hide = setTimeout(() => setShowBubble(false), 11000);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, []);

  const href = `${BUSINESS_INFO.whatsapp}?text=${encodeURIComponent(
    'Hi RD Computers! I would like to know about your Christmas offers.'
  )}`;

  return (
    <div className="fixed right-4 bottom-[5.5rem] md:right-6 md:bottom-6 z-[60] flex items-end gap-3">
      <div
        className={`hidden sm:block max-w-[220px] rounded-2xl rounded-br-sm bg-white text-[#101114] text-xs font-medium px-4 py-3 shadow-2xl border border-gray-100 transition-all duration-500 ${
          showBubble ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        🎄 Christmas deals! Chat with us on WhatsApp for the best price.
      </div>

      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with RD Computers on WhatsApp"
        onMouseEnter={() => setShowBubble(true)}
        onMouseLeave={() => setShowBubble(false)}
        className="wa-float group relative grid place-items-center w-14 h-14 md:w-16 md:h-16 rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-5px_rgba(37,211,102,0.65)]"
      >
        <span className="wa-pulse absolute inset-0 rounded-full bg-[#25D366]" aria-hidden />
        <span className="wa-pulse wa-pulse-delay absolute inset-0 rounded-full bg-[#25D366]" aria-hidden />
        <svg viewBox="0 0 32 32" className="relative w-7 h-7 md:w-8 md:h-8 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-[-8deg]" fill="currentColor" aria-hidden>
          <path d="M16.004 3C8.82 3 3 8.82 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.94 12.94 0 0 0 16.004 29C23.18 29 29 23.18 29 16S23.18 3 16.004 3Zm0 23.6c-2.03 0-4.02-.55-5.75-1.58l-.41-.25-3.96 1.04 1.06-3.86-.27-.4A10.56 10.56 0 0 1 5.4 16c0-5.85 4.76-10.6 10.6-10.6 5.85 0 10.6 4.75 10.6 10.6 0 5.85-4.75 10.6-10.6 10.6Zm5.81-7.94c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.1-.21.05-.4-.03-.56-.08-.16-.71-1.71-.98-2.34-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65s1.14 3.08 1.3 3.29c.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.14-1.51.27-.74.27-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z" />
        </svg>
        {/* Festive Santa-style hat */}
        <svg viewBox="0 0 40 32" className="absolute -top-4 -right-2 w-9 h-7 rotate-[18deg] drop-shadow" aria-hidden>
          <path d="M4 26 C10 6, 26 0, 34 10 L30 12 C26 8, 18 10, 14 26 Z" fill="#D71920" />
          <rect x="2" y="24" width="20" height="6" rx="3" fill="#fff" />
          <circle cx="34" cy="10" r="4" fill="#fff" />
        </svg>
        <span className="absolute -top-1 -left-1 w-4 h-4 rounded-full bg-[#D71920] border-2 border-white text-[9px] font-bold grid place-items-center">1</span>
      </a>
    </div>
  );
}
