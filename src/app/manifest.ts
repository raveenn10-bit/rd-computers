import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'RD Computers Minuwangoda',
    short_name: 'RD Computers',
    description: 'Laptops, printers, PC parts and repairs in Minuwangoda, Sri Lanka.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#D71920',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
