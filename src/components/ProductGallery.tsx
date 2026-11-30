'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const INTERVAL_MS = 3500;

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const count = images.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  // Pause briefly after any manual interaction, then resume auto-sliding.
  const pauseThenResume = useCallback(() => {
    setPaused(true);
    if (resumeTimer.current) clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setPaused(false), INTERVAL_MS * 2);
  }, []);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') setIndex((i) => (i + 1) % count);
    }, INTERVAL_MS);
    return () => clearInterval(t);
  }, [count, paused]);

  useEffect(() => () => { if (resumeTimer.current) clearTimeout(resumeTimer.current); }, []);

  const select = (i: number) => { go(i); pauseThenResume(); };

  return (
    <div>
      <div
        className="bg-white border border-gray-200 rounded-2xl relative aspect-square overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; setPaused(true); }}
        onTouchEnd={(e) => {
          const start = touchX.current;
          touchX.current = null;
          if (start !== null) {
            const dx = e.changedTouches[0].clientX - start;
            if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
          }
          pauseThenResume();
        }}
      >
        <div
          className="flex h-full transition-transform duration-700 ease-[cubic-bezier(.22,.61,.36,1)]"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {images.map((src, i) => (
            <div key={src} className="relative h-full w-full shrink-0" aria-hidden={i !== index}>
              <Image
                src={src}
                alt={i === 0 ? alt : `${alt} image ${i + 1}`}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-6"
                priority={i === 0}
              />
            </div>
          ))}
        </div>

        {count > 1 && (
          <>
            <button type="button" aria-label="Previous image" onClick={() => select(index - 1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-gray-200 shadow flex items-center justify-center hover:bg-white">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button type="button" aria-label="Next image" onClick={() => select(index + 1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-gray-200 shadow flex items-center justify-center hover:bg-white">
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {images.map((src, i) => (
                <button key={src} type="button" aria-label={`Show image ${i + 1}`} onClick={() => select(i)}
                  className={`h-1.5 rounded-full transition-all ${i === index ? 'w-5 bg-[#D71920]' : 'w-1.5 bg-gray-300'}`} />
              ))}
            </div>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-2">
          {images.map((src, i) => (
            <button key={src} type="button" onClick={() => select(i)} aria-label={`Show image ${i + 1}`}
              className={`relative aspect-square rounded-lg border bg-white transition ${i === index ? 'border-[#D71920] ring-2 ring-[#D71920]/30' : 'border-gray-200 hover:border-[#D71920]'}`}>
              <Image src={src} alt="" fill sizes="96px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
