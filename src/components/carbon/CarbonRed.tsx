'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperType } from 'swiper';
import { A11y, Autoplay, Keyboard, Navigation, Pagination } from 'swiper/modules';
import { ArrowRight, Pause, Play, Wrench } from 'lucide-react';
import { HERO_SLIDES, TOP_LEVEL_CATEGORIES } from '@/data/catalog';
import { useIsDark, usePrefersReducedMotion } from './useIsDark';
import { VantaBackdrop } from './VantaBackdrop';

const base = '/images/carbon-red';
export const CARBON = {
  heroGaming: `${base}/hero-gaming.webp`,
  heroOffice: `${base}/hero-office.webp`,
  heroComponents: `${base}/hero-components.webp`,
  pcBuilder: `${base}/pc-builder.webp`,
  repairLab: `${base}/repair-lab.webp`,
} as const;

/** Existing HERO_SLIDES (real copy + routes) paired with the Carbon Red showcase visuals. */
const HERO_ART: Record<string, { src: string; alt: string }> = {
  'christmas-laptops': { src: CARBON.heroGaming, alt: 'Laptops and gaming hardware on a dark showroom stage' },
  printers: { src: CARBON.heroOffice, alt: 'Ink tank printers and office equipment on a dark showroom stage' },
  'pc-builder': { src: CARBON.heroComponents, alt: 'PC components including graphics card, motherboard and memory' },
};

/** Catalogue slug → category art. Unmatched categories fall back to their existing image. */
const CATEGORY_ART: Record<string, string> = {
  laptops: `${base}/category-laptops.webp`,
  printers: `${base}/category-printers.webp`,
  'computer-components': `${base}/category-components.webp`,
  cctv: `${base}/category-security.webp`,
  'network-accessories': `${base}/category-networking.webp`,
  'accessories-cables': `${base}/category-networking.webp`,
};

/** Dark-only cinematic three-slide showcase. Rendered inside .carbon-only so light mode never shows or fetches it. */
export function CarbonHero() {
  const dark = useIsDark();
  const reduced = usePrefersReducedMotion();
  const swiper = useRef<SwiperType | null>(null);
  const [paused, setPaused] = useState(false);
  const slides = HERO_SLIDES.filter((s) => HERO_ART[s.id]).slice(0, 3);

  const autoplayOn = dark && !reduced && !paused;
  useEffect(() => {
    const a = swiper.current?.autoplay;
    if (!a) return;
    if (autoplayOn) a.start(); else a.stop();
  }, [autoplayOn]);

  if (!slides.length) return null;
  return (
    <section className="carbon-pro carbon-hero" aria-roledescription="carousel" aria-label="Featured at RD Computers">
      <VantaBackdrop active={dark} />
      <Swiper
        modules={[A11y, Autoplay, Keyboard, Navigation, Pagination]}
        onSwiper={(s) => { swiper.current = s; s.autoplay?.stop(); }}
        autoplay={{ delay: 6500, disableOnInteraction: false, pauseOnMouseEnter: true }}
        keyboard={{ enabled: true, onlyInViewport: true }}
        pagination={{ clickable: true }}
        navigation
        observer
        observeParents
        loop
        speed={reduced ? 0 : 800}
        a11y={{ prevSlideMessage: 'Previous slide', nextSlideMessage: 'Next slide' }}
        className="relative z-[1]"
      >
        {slides.map((slide, i) => {
          const art = HERO_ART[slide.id];
          const external = slide.secondaryHref.startsWith('http');
          return (
            <SwiperSlide key={slide.id}>
              <div className="carbon-hero-slide">
                <div className="carbon-hero-art">
                  <Image src={art.src} alt={art.alt} fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover object-center" />
                </div>
                <div className="carbon-hero-copy">
                  <span className="carbon-eyebrow">{String(i + 1).padStart(2, '0')} · {slide.badge}</span>
                  <h2 className="font-heading">{slide.title}</h2>
                  <p>{slide.subtitle}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link href={slide.ctaHref} className="carbon-btn">{slide.ctaLabel} <ArrowRight className="h-4 w-4" aria-hidden /></Link>
                    <Link href={slide.secondaryHref} className="carbon-btn-ghost" {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      {slide.secondaryLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
      {!reduced && (
        <button type="button" className="carbon-hero-pause" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} aria-pressed={paused}>
          {paused ? <Play className="h-4 w-4" aria-hidden /> : <Pause className="h-4 w-4" aria-hidden />}
        </button>
      )}
    </section>
  );
}

/** Dark-only wide photographic category cards. Keeps every visible category, its count and link. */
export function CarbonCategoryGrid() {
  return (
    <div className="carbon-cat-grid">
      {TOP_LEVEL_CATEGORIES.map((cat) => {
        const art = CATEGORY_ART[cat.slug];
        return (
          <Link key={cat.slug} href={`/category/${cat.slug}`} className={`carbon-cat ${art ? 'has-art' : 'no-art'}`}>
            <div className="carbon-cat-media">
              {art
                ? <Image src={art} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                : <Image src={cat.image} alt="" fill sizes="160px" className="object-contain p-4" />}
            </div>
            <div className="carbon-cat-body">
              <p className="font-heading">{cat.name}</p>
              <span>{cat.count} items <ArrowRight className="h-3.5 w-3.5" aria-hidden /></span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

/** Dark-only editorial panel beside the existing PC configurator. */
export function CarbonBuilderVisual() {
  return (
    <aside className="carbon-only carbon-builder-visual" aria-label="Custom PC build service">
      <div className="relative aspect-[4/3] lg:aspect-[4/5]">
        <Image src={CARBON.pcBuilder} alt="Custom gaming PC build with RGB components" fill sizes="(min-width: 1024px) 34vw, 100vw" className="object-cover" />
      </div>
      <div className="p-5">
        <span className="carbon-eyebrow">Built in Minuwangoda</span>
        <p className="mt-2 font-heading text-xl font-bold text-white">Pick parts. Send the list. We confirm compatibility.</p>
        <p className="mt-2 text-sm text-[#C9CCD3]">Your selection goes to our team on WhatsApp for a confirmed quotation.</p>
      </div>
    </aside>
  );
}

/** Dark-only lead visual for the services section. */
export function CarbonRepairLead() {
  return (
    <div className="carbon-only carbon-repair-lead">
      <div className="relative min-h-[220px] md:min-h-[300px]">
        <Image src={CARBON.repairLab} alt="RD Computers repair lab workbench with laptop and diagnostic tools" fill sizes="(min-width: 768px) 55vw, 100vw" className="object-cover" />
      </div>
      <div className="p-6 md:p-8 flex flex-col justify-center">
        <span className="carbon-eyebrow"><Wrench className="inline h-3.5 w-3.5 mr-1" aria-hidden />Technical Lab</span>
        <p className="mt-2 font-heading text-2xl font-bold text-white">Repairs, upgrades, CCTV & networking</p>
        <p className="mt-2 text-sm text-[#C9CCD3]">Laptop and desktop service, installations and on-site support. Contact us for a quotation.</p>
        <Link href="/services" className="carbon-btn mt-5 self-start">Book a Service <ArrowRight className="h-4 w-4" aria-hidden /></Link>
      </div>
    </div>
  );
}
