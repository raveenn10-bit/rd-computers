'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';

// Decorative effects load after the page is interactive (own JS chunks, no SSR) so they never block first paint.
const SnowFall = dynamic(() => import('@/components/christmas/SnowFall').then((m) => m.SnowFall), { ssr: false });
const SantaFlight = dynamic(() => import('@/components/christmas/SantaFlight').then((m) => m.SantaFlight), { ssr: false });
const GoldSparkles = dynamic(() => import('@/components/christmas/GoldSparkles').then((m) => m.GoldSparkles), { ssr: false });
const SmoothScroll = dynamic(() => import('@/components/motion/SmoothScroll').then((m) => m.SmoothScroll), { ssr: false });

export function DeferredDecor() {
  return (
    <>
      <Suspense><SnowFall /></Suspense>
      <SantaFlight />
      <GoldSparkles />
      <SmoothScroll />
    </>
  );
}
