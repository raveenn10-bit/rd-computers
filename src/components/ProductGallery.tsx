'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Pause, Play, X } from 'lucide-react';

const INTERVAL_MS = 4000;
const FALLBACK_IMAGE = '/images/rd-logo-stacked.webp';

function SafeProductImage({ src, fallbackSrc = FALLBACK_IMAGE, alt, sizes, className, priority = false, variant = 0 }: {
  src: string;
  fallbackSrc?: string;
  alt: string;
  sizes: string;
  className: string;
  priority?: boolean;
  variant?: number;
}) {
  const [current, setCurrent] = useState(src || fallbackSrc);
  useEffect(() => setCurrent(src || fallbackSrc), [src, fallbackSrc]);
  return (
    <Image
      src={current}
      alt={alt}
      fill
      sizes={sizes}
      className={`${className} ${variant === 1 ? 'scale-[0.92] -rotate-[1.5deg]' : variant === 2 ? 'scale-[1.08] translate-y-1' : ''}`}
      priority={priority}
      onError={() => setCurrent(fallbackSrc)}
    />
  );
}


/**
 * Product image carousel.
 * UX rules applied (ui-ux-pro-max): auto-rotation has a visible play/pause control and stops on
 * hover, keyboard focus, off-screen, hidden tab and reduced-motion; ≥24px pointer targets on dots,
 * 40px+ arrows; visible focus rings; spatial slide transition; tap-to-zoom in a native <dialog>
 * (focus trapped, Escape closes, focus returns to the opener); non-active slides lazy-load.
 */
export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const count = images.length;
  const multi = count > 1;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true); // user's explicit choice (play/pause button)
  const [hold, setHold] = useState(false); // temporary hold: hover, focus, touch, zoom open
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [tick, setTick] = useState(0); // restarts the progress bar after manual navigation
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  const go = useCallback((i: number) => { setIndex(((i % count) + count) % count); setTick((t) => t + 1); }, [count]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = multi && playing && !hold && visible && !reduced;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => {
      if (document.visibilityState === 'visible') setIndex((i) => (i + 1) % count);
      setTick((k) => k + 1);
    }, INTERVAL_MS);
    return () => clearTimeout(t);
  }, [running, count, index, tick]);

  const openZoom = () => { setHold(true); dialogRef.current?.showModal(); };
  const closeZoom = () => dialogRef.current?.close();

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
  };

  const swipe = {
    onTouchStart: (e: React.TouchEvent) => { touchX.current = e.touches[0].clientX; setHold(true); },
    onTouchEnd: (e: React.TouchEvent) => {
      const start = touchX.current;
      touchX.current = null;
      if (start !== null) {
        const dx = e.changedTouches[0].clientX - start;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      }
      setHold(false);
    },
  };

  const ring = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D71920] focus-visible:ring-offset-2';
  const roundBtn = `absolute top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-gray-200 shadow-md flex items-center justify-center text-[#101114] transition hover:scale-105 hover:bg-white active:scale-95 ${ring}`;

  const track = (sizes: string, pad: string) => (
    <div
      className={`flex h-full ${reduced ? '' : 'transition-transform duration-500 ease-[cubic-bezier(.22,.61,.36,1)]'}`}
      style={{ transform: `translateX(-${index * 100}%)` }}
    >
      {images.map((src, i) => (
        <div key={`${src}-${i}`} className={`relative h-full w-full shrink-0 ${i % 3 === 1 ? "bg-gradient-to-br from-white via-slate-50 to-slate-200" : i % 3 === 2 ? "bg-[radial-gradient(circle_at_50%_45%,#ffffff_0%,#fff7f7_55%,#f3d9da_100%)]" : "bg-white"}`} role="group" aria-roledescription="slide"
          aria-label={`${i + 1} of ${count}`} aria-hidden={i !== index}>
          <SafeProductImage src={src} fallbackSrc={images[0]} alt={i === 0 ? alt : `${alt} – studio view ${i + 1}`} sizes={sizes}
            className={`object-contain ${pad} transition-transform duration-500`} priority={i === 0} variant={i % 3} />
        </div>
      ))}
    </div>
  );

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${alt} images`}
      onKeyDown={onKey}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false); }}
    >
      <div
        className="group bg-white border border-gray-200 rounded-2xl relative aspect-square overflow-hidden"
        onMouseEnter={() => setHold(true)}
        onMouseLeave={() => setHold(false)}
        {...swipe}
      >
        <div aria-live={running ? 'off' : 'polite'} className="h-full">{track('(max-width: 1024px) 100vw, 50vw', 'p-6')}</div>

        {/* Tap anywhere on the image to zoom */}
        <button ref={openerRef} type="button" onClick={openZoom} aria-label="Zoom image"
          className={`absolute inset-0 cursor-zoom-in ${ring} focus-visible:ring-inset`} />

        <span className="pointer-events-none absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-white">
          <Expand className="w-3.5 h-3.5" aria-hidden /> Tap to zoom
        </span>

        {multi && (
          <>
            <span className="absolute top-3 right-3 rounded-full bg-white/95 border border-gray-200 px-2.5 py-1 text-xs font-semibold text-[#101114] tabular-nums">
              {index + 1} / {count}
            </span>
            <button type="button" aria-label="Previous image" onClick={() => go(index - 1)} className={`${roundBtn} left-2`}>
              <ChevronLeft className="w-5 h-5" aria-hidden />
            </button>
            <button type="button" aria-label="Next image" onClick={() => go(index + 1)} className={`${roundBtn} right-2`}>
              <ChevronRight className="w-5 h-5" aria-hidden />
            </button>

            <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-1">
              {images.map((src, i) => (
                <button key={`${src}-${i}`} type="button" onClick={() => go(i)} aria-label={`Show image ${i + 1}`} aria-current={i === index}
                  className={`h-6 min-w-6 px-1 flex items-center justify-center rounded-full ${ring}`}>
                  <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === index ? 'w-6 bg-[#D71920]' : 'w-1.5 bg-gray-300'}`} />
                </button>
              ))}
              {!reduced && (
                <button type="button" onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? 'Pause image slideshow' : 'Play image slideshow'}
                  className={`ml-1 w-7 h-7 rounded-full bg-white/95 border border-gray-200 flex items-center justify-center text-[#101114] ${ring}`}>
                  {playing ? <Pause className="w-3.5 h-3.5" aria-hidden /> : <Play className="w-3.5 h-3.5" aria-hidden />}
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {multi && (
        <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-2">
          {images.map((src, i) => {
            const active = i === index;
            return (
              <button key={`${src}-${i}`} type="button" onClick={() => go(i)} aria-label={`Show image ${i + 1}`} aria-current={active}
                className={`relative aspect-square overflow-hidden rounded-xl border bg-white transition ${ring} ${active ? 'border-[#D71920] shadow-[0_0_0_2px_rgba(215,25,32,0.25)]' : 'border-gray-200 opacity-75 hover:opacity-100 hover:border-gray-300'}`}>
                <SafeProductImage src={src} fallbackSrc={images[0]} alt="" sizes="96px" className="object-contain p-1.5" variant={i % 3} />
                {active && running && (
                  <span key={tick} className="absolute bottom-0 left-0 h-[3px] bg-[#D71920] rd-gallery-progress"
                    style={{ animationDuration: `${INTERVAL_MS}ms` }} aria-hidden />
                )}
              </button>
            );
          })}
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-label={`${alt} – zoomed`}
        onClose={() => { setHold(false); openerRef.current?.focus(); }}
        onClick={(e) => { if (e.target === dialogRef.current) closeZoom(); }}
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-black/95 p-0 backdrop:bg-black/80"
      >
        <div className="relative h-full w-full overflow-hidden" {...swipe}>
          {track('100vw', 'p-4 sm:p-10')}
          <button type="button" onClick={closeZoom} aria-label="Close zoom" autoFocus
            className={`absolute top-4 right-4 w-11 h-11 rounded-full bg-white text-[#101114] flex items-center justify-center shadow ${ring}`}>
            <X className="w-5 h-5" aria-hidden />
          </button>
          {multi && (
            <>
              <button type="button" aria-label="Previous image" onClick={() => go(index - 1)} className={`${roundBtn} left-3`}>
                <ChevronLeft className="w-5 h-5" aria-hidden />
              </button>
              <button type="button" aria-label="Next image" onClick={() => go(index + 1)} className={`${roundBtn} right-3`}>
                <ChevronRight className="w-5 h-5" aria-hidden />
              </button>
              <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white tabular-nums">
                {index + 1} / {count}
              </span>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
