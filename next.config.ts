import type { NextConfig } from 'next';
import redirectsData from './data/url-redirects.json';

/** 301s from the old WordPress/WooCommerce URLs (data/url-redirects.json). Entries without a target are skipped. */
const legacyRedirects = redirectsData
  .filter((r): r is typeof r & { to: string } => typeof r.to === 'string')
  .map((r) => ({ source: r.from.replace(/\/$/, '') || '/', destination: r.to, permanent: true }))
  .filter((r) => r.source !== r.destination);

/** Old standalone pages now live as sections of the five main pages (Shop / Services / About). */
const mergedPageRedirects = [
  { source: '/special-offers', destination: '/shop?tab=offers', permanent: true },
  { source: '/pc-builder', destination: '/shop?tab=pc-builder', permanent: true },
  { source: '/quotation', destination: '/services?tab=quotation', permanent: true },
  { source: '/warranty', destination: '/about?tab=warranty', permanent: true },
  { source: '/privacy-policy', destination: '/about?tab=privacy', permanent: true },
  { source: '/terms', destination: '/about?tab=terms', permanent: true },
];

const nextConfig: NextConfig = {
  images: {
    // Vercel Hobby image-optimisation quota is exhausted (402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED),
    // so serve the already-compressed files directly instead of through /_next/image.
    unoptimized: true,
    // Original product photos are served from the live WordPress media library.
    remotePatterns: [
      { protocol: 'https', hostname: 'rdcomputers.lk', pathname: '/wp-content/uploads/**' },
      { protocol: 'https', hostname: 'jolly-king-ba5erd-computers-api.rdcomputerservicesinfo.workers.dev', pathname: '/images/**' },
    ],
  },
  // The quotation preview image reads the logo from disk at request time
  outputFileTracingIncludes: {
    '/q/[data]/opengraph-image': ['./public/images/rd-logo-quote.png'],
  },
  async redirects() {
    // One canonical host: www → apex (all canonicals, schema and the sitemap use https://rdcomputers.lk).
    const wwwToApex = { source: '/:path*', has: [{ type: 'host' as const, value: 'www.rdcomputers.lk' }], destination: 'https://rdcomputers.lk/:path*', permanent: true };
    return [wwwToApex, ...mergedPageRedirects, ...legacyRedirects];
  },
};

export default nextConfig;
