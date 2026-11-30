'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Pause, Play, ArrowRight, FileText, Clock, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '@/data/catalog';
import { FairyLights } from '@/components/christmas/Decor';

const SOURCES = {
  desktop: { src: '/videos/rd-promo-desktop.mp4', poster: '/videos/rd-promo-desktop-poster.webp' },
  mobile: { src: '/videos/rd-promo-mobile.mp4', poster: '/videos/rd-promo-mobile-poster.webp' },
};

/**
 * Full-bleed brand video at the top of the homepage.
 * Landscape (16:9) cut on tablets/desktops, portrait (9:16) cut on phones — only the
 * matching file is downloaded. Muted autoplay loop, sound toggle, pauses off-screen.
 */
export function PromoVideoHero() {
  const wrapRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [variant, setVariant] = useState<'desktop' | 'mobile' | null>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);

  // Pick the cut for this screen (and switch on rotation / resize across the breakpoint)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setVariant(mq.matches ? 'mobile' : 'desktop');
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Play only while visible; respect reduced motion and the user's own pause
  useEffect(() => {
    const v = videoRef.current;
    const el = wrapRef.current;
    if (!v || !el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      v.pause();
      setPaused(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused) v.play().catch(() => setPaused(true));
        else v.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [variant, userPaused]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      setUserPaused(false);
      v.play().catch(() => undefined);
    } else {
      setUserPaused(true);
      v.pause();
    }
  };

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) {
      setUserPaused(false);
      v.play().catch(() => undefined);
    }
  };

  const current = variant ? SOURCES[variant] : null;

  return (
    <section
      ref={wrapRef}
      aria-label="RD Computers brand video"
      className="relative w-full overflow-hidden bg-[#06070a] h-[calc(100svh-206px)] min-h-[500px] md:h-auto md:min-h-0 md:aspect-video md:max-h-[calc(100svh-150px)]"
    >
      <FairyLights count={32} />
      {/* Poster shown instantly (also the no-JS fallback) */}
      <picture>
        <source media="(max-width: 767px)" srcSet={SOURCES.mobile.poster} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SOURCES.desktop.poster} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" />
      </picture>

      {current && (
        <video
          key={current.src}
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          src={current.src}
          poster={current.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (progressRef.current && v.duration) progressRef.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
          }}
          aria-label="RD Computers promotional video"
        />
      )}

      {/* Shading for legibility: vignette, left (desktop) / bottom (mobile) fade */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_60%_45%,transparent_35%,rgba(0,0,0,0.55)_100%)]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070a] from-[18%] via-[#06070a]/55 via-[45%] to-transparent to-[70%] md:from-0% md:via-50% md:to-100% md:bg-gradient-to-r md:from-[#06070a]/90 md:via-[#06070a]/35 md:to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/70 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#06070a] to-transparent" />

      {/* Headline */}
      <div className="absolute inset-0 z-10 flex items-end md:items-center">
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-8 pb-8 md:pb-10">
          <div className="max-w-xl">
            <p className="hero-rise inline-flex items-center gap-2 rounded-md bg-[#D71920] px-2.5 py-1 text-xs font-semibold text-white" style={{ animationDelay: '0.1s' }}>
              Christmas offers are on
            </p>
            <h1 className="mt-4 font-heading font-bold text-white leading-[1.02] tracking-tight text-[2.1rem] sm:text-5xl lg:text-6xl">
              <span className="hero-line"><span className="hero-rise" style={{ animationDelay: '0.2s' }}>Laptops, printers</span></span>
              <span className="hero-line"><span className="hero-rise" style={{ animationDelay: '0.3s' }}>and PC parts in</span></span>
              <span className="hero-line"><span className="hero-rise" style={{ animationDelay: '0.4s' }}>Minuwangoda.</span></span>
            </h1>
            <p className="hero-rise mt-5 max-w-md hidden sm:block text-base text-white/80 leading-relaxed" style={{ animationDelay: '0.55s' }}>
              Brand new ASUS, Dell and HP laptops from Rs. 189,000. Ink tank printers from Rs. 47,500. Repairs and upgrades done in our shop.
            </p>
            <div className="hero-rise mt-5 sm:mt-7 flex gap-2.5 sm:gap-3" style={{ animationDelay: '0.65s' }}>
              <Link data-sparkle href="/shop?tab=offers"
                className="group inline-flex items-center gap-2 h-11 sm:h-12 px-4 sm:px-5 rounded-lg bg-[#D71920] whitespace-nowrap text-[13px] sm:text-sm text-white font-semibold hover:bg-[#B01218] transition">
                See the offers <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link href="/services?tab=quotation"
                className="inline-flex items-center gap-2 h-11 sm:h-12 px-4 sm:px-5 rounded-lg whitespace-nowrap text-[13px] sm:text-sm bg-white text-[#101114] font-semibold hover:bg-gray-100 transition">
                <FileText className="w-4 h-4" /> Get a quotation
              </Link>
            </div>
            <ul className="hero-rise mt-7 hidden sm:flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/70" style={{ animationDelay: '0.75s' }}>
              <li className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-white/60" /> Open daily {BUSINESS_INFO.openingHours}</li>
              <li className="flex items-center gap-1.5"><Phone className="w-4 h-4 text-white/60" /> {BUSINESS_INFO.telephone}</li>
              <li>Cash · Card · Bank Transfer · KOKO</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Video controls (top-right, clear of the headline and floating buttons) */}
      <div className="absolute right-3 top-12 md:right-6 md:top-14 z-20 flex gap-2">
        <button type="button" onClick={togglePlay} aria-label={paused ? 'Play video' : 'Pause video'}
          className="w-10 h-10 rounded-full bg-black/35 hover:bg-black/60 border border-white/20 backdrop-blur text-white grid place-items-center transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
          {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </button>
        <button type="button" onClick={toggleSound} aria-label={muted ? 'Turn sound on' : 'Mute'}
          className="h-10 px-3.5 rounded-full bg-black/35 hover:bg-black/60 border border-white/20 backdrop-blur text-white text-xs font-semibold flex items-center gap-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span className="hidden sm:inline">{muted ? 'Sound on' : 'Mute'}</span>
        </button>
      </div>

      {/* Video timeline */}
      <div className="absolute inset-x-0 bottom-0 z-20 h-[2px] bg-white/10" aria-hidden>
        <div ref={progressRef} className="h-full origin-left bg-[#D71920]" style={{ transform: 'scaleX(0)' }} />
      </div>
    </section>
  );
}
