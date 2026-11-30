'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Pause, Play, ChevronDown } from 'lucide-react';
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
      className="relative w-full overflow-hidden bg-[#06070a] aspect-[9/16] max-h-[82svh] md:aspect-video md:max-h-[calc(100svh-150px)]"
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
          aria-label="RD Computers promotional video"
        />
      )}

      {/* Soft edge fade into the page */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#101114] to-transparent" />

      <div className="absolute left-3 bottom-4 md:left-6 md:bottom-6 flex gap-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={paused ? 'Play video' : 'Pause video'}
          className="w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 backdrop-blur text-white grid place-items-center transition"
        >
          {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? 'Turn sound on' : 'Mute'}
          className="h-10 pl-3 pr-3.5 rounded-full bg-black/45 hover:bg-black/70 border border-white/20 backdrop-blur text-white text-xs font-semibold flex items-center gap-1.5 transition"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span className="hidden sm:inline">{muted ? 'Sound on' : 'Mute'}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => window.scrollTo({ top: (wrapRef.current?.getBoundingClientRect().bottom ?? 0) + window.scrollY - 80, behavior: 'smooth' })}
        aria-label="Scroll to offers"
        className="absolute left-1/2 -translate-x-1/2 bottom-4 md:bottom-6 text-white/70 hover:text-white animate-bounce"
      >
        <ChevronDown className="w-7 h-7" />
      </button>
    </section>
  );
}
