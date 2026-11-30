'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import { HERO_SLIDES } from '@/data/catalog';

export function HeroSlider() {
  return (
    <section className="relative bg-[#101114] overflow-hidden">
      <Swiper
        modules={[Autoplay, Pagination, Navigation]}
        autoplay={{ delay: 6000, disableOnInteraction: false }}
        speed={900}
        pagination={{ clickable: true }}
        navigation
        loop
        className="w-full"
      >
        {HERO_SLIDES.map((slide) => (
          <SwiperSlide key={slide.id}>
            <div className="relative w-full min-h-[420px] md:min-h-[480px] lg:min-h-[540px] flex items-center">
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority
                className="hero-img object-cover object-center opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#101114]/95 via-[#101114]/70 to-transparent" />
              <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full py-12">
                <div className="hero-copy max-w-xl">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#D71920] text-white text-xs font-bold tracking-wider uppercase mb-3">
                    {slide.badge}
                  </span>
                  <h2 className="font-heading font-bold text-3xl sm:text-4xl lg:text-5xl text-white leading-tight">
                    {slide.title}
                  </h2>
                  <p className="text-sm sm:text-base text-gray-200 mt-3 leading-relaxed">
                    {slide.subtitle}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href={slide.ctaHref}
                      className="btn-shine px-6 py-3 rounded-xl bg-[#D71920] hover:bg-[#B01218] text-white font-semibold text-sm transition shadow-lg shadow-red-900/30 hover:-translate-y-0.5"
                    >
                      {slide.ctaLabel}
                    </Link>
                    <Link
                      href={slide.secondaryHref}
                      className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 font-semibold text-sm backdrop-blur transition hover:-translate-y-0.5"
                    >
                      {slide.secondaryLabel}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>
    </section>
  );
}
