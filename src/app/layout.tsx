import { SITE } from '@/data/site';
import type { Metadata } from 'next';
import { BUSINESS_INFO } from '@/data/catalog';
import { Space_Grotesk, Sora, Manrope, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { CompareBar } from '@/components/CompareBar';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { ScrollFX } from '@/components/ScrollFX';
import { SmoothScroll } from '@/components/motion/SmoothScroll';
import { ScrollProgress } from '@/components/motion/ScrollProgress';
import { SnowFall } from '@/components/christmas/SnowFall';
import { SantaFlight } from '@/components/christmas/SantaFlight';
import { GoldSparkles } from '@/components/christmas/GoldSparkles';
import { XmasDefs } from '@/components/christmas/Decor';
import { Suspense } from 'react';
import { SEO_KEYWORDS, SITE_URL } from '@/lib/seo';
import { LiveCatalogProvider } from '@/components/LiveCatalogProvider';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const inter = Manrope({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const sora = Sora({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' as const };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'RD Computers Minuwangoda | Laptops, Printers & PC Parts Price in Sri Lanka',
    template: '%s | RD Computers Minuwangoda',
  },
  description:
    'Computer shop in Minuwangoda, Sri Lanka: brand new ASUS, Dell & HP laptops, Canon, Epson & HP ink tank printers, PC parts, cables, CCTV and repairs. Cash, card, bank transfer & KOKO. Call 077 393 5750.',
  keywords: SEO_KEYWORDS,
  applicationName: 'RD Computers',
  authors: [{ name: 'RD Computer Services Minuwangoda' }],
  creator: 'RD Computer Services Minuwangoda',
  publisher: 'RD Computer Services Minuwangoda',
  category: 'shopping',
  formatDetection: { telephone: true, address: true, email: true },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  openGraph: {
    title: 'RD Computers Minuwangoda — Laptops, Printers & PC Parts',
    description: 'Brand new laptops from Rs. 189,000 and ink tank printers from Rs. 47,500. Visit 21/A, Siriwardhana Road, Minuwangoda or order online.',
    url: SITE_URL,
    siteName: 'RD Computers',
    locale: 'en_LK',
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: 'RD Computers Minuwangoda', description: 'Laptops, printers, PC parts and repairs in Minuwangoda, Sri Lanka.' },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || 'D0hnB2qxnWtcC8TNXWiCk3yPgmBnsst-gohuXKj3IMw',
    other: process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } : undefined,
  },
  icons: {
    icon: [{ url: '/favicon.ico', sizes: 'any' }, { url: '/icon.png', type: 'image/png' }],
    apple: '/apple-icon.png',
  },
  manifest: '/manifest.webmanifest',
};

const ORG_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['ComputerStore', 'ElectronicsStore'],
      '@id': `${SITE_URL}/#store`,
      name: BUSINESS_INFO.name,
      alternateName: ['RD Computers', 'RD Computer Services'],
      url: SITE_URL,
      logo: `${SITE_URL}/images/rd-logo.webp`,
      image: `${SITE_URL}/images/rd-logo-stacked.webp`,
      description: 'Computer shop in Minuwangoda, Sri Lanka selling laptops, printers, PC components, cables, UPS and CCTV, with repairs and custom PC builds.',
      telephone: '+94773935750',
      email: BUSINESS_INFO.email,
      priceRange: 'Rs. 350 – Rs. 250,000',
      address: { '@type': 'PostalAddress', streetAddress: '21/A, Siriwardhana Road', addressLocality: 'Minuwangoda', addressRegion: 'Western Province', postalCode: '11550', addressCountry: 'LK' },
      areaServed: [{ '@type': 'City', name: 'Minuwangoda' }, { '@type': 'AdministrativeArea', name: 'Gampaha District' }, { '@type': 'Country', name: 'Sri Lanka' }],
      hasMap: BUSINESS_INFO.mapsUrl,
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', opens: '09:30', closes: '18:30' }],
      paymentAccepted: 'Cash, Credit Card, Bank Transfer, KOKO',
      currenciesAccepted: 'LKR',
      sameAs: [BUSINESS_INFO.facebook, BUSINESS_INFO.instagram, BUSINESS_INFO.tiktok],
      contactPoint: { '@type': 'ContactPoint', telephone: '+94773935750', contactType: 'sales', areaServed: 'LK', availableLanguage: ['en', 'si'] },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'RD Computers',
      inLanguage: 'en-LK',
      publisher: { '@id': `${SITE_URL}/#store` },
      potentialAction: { '@type': 'SearchAction', target: `${SITE_URL}/search?q={search_term_string}`, 'query-input': 'required name=search_term_string' },
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-LK" suppressHydrationWarning data-palette={SITE.darkPalette} className={`${spaceGrotesk.variable} ${inter.variable} ${sora.variable} ${mono.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: "(function(){try{var t=localStorage.getItem('rd-theme')||'system';var d=location.pathname.indexOf('/admin')!==0&&(t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches));document.documentElement.classList.toggle('dark',d);}catch(e){}})()" }} /></head>
      <body className="min-h-screen overflow-x-clip bg-white text-[#101114] antialiased pb-16 md:pb-0">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }} />
        <XmasDefs />
        <LiveCatalogProvider>
          <Header />
          <main className="overflow-x-clip">{children}</main>
          <CompareBar />
          <Footer />
          <MobileBottomNav />
          <WhatsAppFloat />
        </LiveCatalogProvider>
        <Suspense>
          <SnowFall />
        </Suspense>
        <SantaFlight />
        <GoldSparkles />
        <ScrollFX />
        <SmoothScroll />
        <ScrollProgress />
      </body>
    </html>
  );
}
