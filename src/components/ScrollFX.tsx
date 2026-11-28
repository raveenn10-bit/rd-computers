'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Site-wide GSAP 3D scroll motion. Elements opt in with data-fx:
 *  - rise3d    : section tilts up from below in 3D, reverses when scrolling back up
 *  - stagger3d : children flip in one after another (rotateY + depth)
 *  - parallax  : first <img> inside drifts with scroll
 *  - hero-out  : hero tilts back and recedes as you scroll past it
 *  - float3d   : continuous scrubbed 3D tilt while crossing the viewport
 * All <h2> inside <main> get a light reveal too. Disabled with prefers-reduced-motion.
 */
export function ScrollFX() {
  const pathname = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          const toggle = 'play reverse play reverse';

          gsap.utils.toArray<HTMLElement>('[data-fx="rise3d"]').forEach((el) => {
            gsap.fromTo(
              el,
              { autoAlpha: 0, y: 90, rotateX: -18, scale: 0.96, transformPerspective: 1200, transformOrigin: '50% 100%' },
              {
                autoAlpha: 1, y: 0, rotateX: 0, scale: 1, duration: 1.1, ease: 'power3.out',
                scrollTrigger: { trigger: el, start: 'top 90%', end: 'bottom 5%', toggleActions: toggle },
              }
            );
          });

          gsap.utils.toArray<HTMLElement>('[data-fx="stagger3d"]').forEach((el) => {
            const kids = Array.from(el.children) as HTMLElement[];
            gsap.fromTo(
              kids,
              { autoAlpha: 0, y: 60, z: -220, rotateY: -28, rotateX: 12, transformPerspective: 1000 },
              {
                autoAlpha: 1, y: 0, z: 0, rotateY: 0, rotateX: 0, duration: 0.9, ease: 'back.out(1.3)',
                stagger: { each: 0.08, from: 'start' },
                scrollTrigger: { trigger: el, start: 'top 88%', end: 'bottom 5%', toggleActions: toggle },
              }
            );
          });

          gsap.utils.toArray<HTMLElement>('[data-fx="parallax"]').forEach((el) => {
            const img = el.querySelector('img');
            if (!img) return;
            gsap.fromTo(
              img,
              { yPercent: -8, scale: 1.18 },
              { yPercent: 8, scale: 1.18, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } }
            );
          });

          gsap.utils.toArray<HTMLElement>('[data-fx="float3d"]').forEach((el) => {
            gsap.fromTo(
              el,
              { rotateX: 14, rotateY: -6, y: 40, transformPerspective: 1400 },
              { rotateX: -10, rotateY: 6, y: -40, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1 } }
            );
          });

          gsap.utils.toArray<HTMLElement>('[data-fx="hero-out"]').forEach((el) => {
            gsap.to(el, {
              rotateX: 14, scale: 0.9, yPercent: 12, autoAlpha: 0.35, borderRadius: 32,
              transformPerspective: 1200, transformOrigin: '50% 0%', ease: 'none',
              scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
            });
          });

          gsap.utils.toArray<HTMLElement>('main h2:not([data-fx-skip])').forEach((el) => {
            if (el.closest('[data-fx]') || el.closest('[aria-label="Christmas Mega Sale"]')) return;
            gsap.fromTo(
              el,
              { autoAlpha: 0, y: 30, rotateX: -50, transformPerspective: 600, transformOrigin: '50% 100%' },
              { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', toggleActions: toggle } }
            );
          });
        });
        ScrollTrigger.refresh();
      });
    });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('load', onLoad);
      mm.revert();
    };
  }, [pathname]);

  return null;
}
