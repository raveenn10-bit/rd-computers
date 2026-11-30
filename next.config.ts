import type { NextConfig } from 'next';
import redirectsData from './data/url-redirects.json';

/** 301s from the old WordPress/WooCommerce URLs (data/url-redirects.json). Entries without a target are skipped. */
const legacyRedirects = redirectsData
  .filter((r): r is typeof r & { to: string } => typeof r.to === 'string')
  .map((r) => ({ source: r.from.replace(/\/$/, '') || '/', destination: r.to, permanent: true }))
  .filter((r) => r.source !== r.destination);

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    unoptimized: false,
    // Original product photos are served from the live WordPress media library.
    remotePatterns: [{ protocol: 'https', hostname: 'rdcomputers.lk', pathname: '/wp-content/uploads/**' }],
  },
  // The quotation preview image reads the logo from disk at request time
  outputFileTracingIncludes: {
    '/q/[data]/opengraph-image': ['./public/images/rd-logo-quote.png'],
  },
  async redirects() {
    return legacyRedirects;
  },
};

export default nextConfig;
