import type { Metadata } from 'next';
import { BUSINESS_INFO } from '@/data/catalog';
import { Space_Grotesk, Inter } from 'next/font/google';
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

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  // Vercel's production domain (rd-computers.vercel.app now, rdcomputers.lk once the domain is attached)
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'https://rdcomputers.lk'
  ),
  title: {
    default: 'RD Computers Minuwangoda | Laptops, Printers & Computer Accessories Sri Lanka',
    template: '%s | RD Computers Minuwangoda',
  },
  description:
    'RD Computer Services Minuwangoda — brand new ASUS, Dell & HP laptops, HP, Epson & Canon printers and PC components. Call or WhatsApp 077 393 5750.',
  openGraph: {
    title: 'RD Computers Minuwangoda — Best Price Computer Store',
    description:
      'Christmas laptop offers from Rs. 189,000. Shop online or visit 21/A, Siriwardhana Road, Minuwangoda.',
    url: 'https://rdcomputers.lk',
    siteName: 'RD Computers',
    locale: 'en_LK',
    type: 'website',
  },
};

const ORG_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'ComputerStore',
  name: BUSINESS_INFO.name,
  url: `https://${BUSINESS_INFO.domain}`,
  logo: `https://${BUSINESS_INFO.domain}/images/rd-logo.webp`,
  telephone: '+94773935750',
  email: BUSINESS_INFO.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: '21/A, Siriwardhana Road',
    addressLocality: 'Minuwangoda',
    postalCode: '11550',
    addressCountry: 'LK',
  },
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', opens: '09:30', closes: '18:30' }],
  paymentAccepted: 'Cash, Credit Card, Bank Transfer, KOKO',
  currenciesAccepted: 'LKR',
  sameAs: [BUSINESS_INFO.facebook, BUSINESS_INFO.instagram, BUSINESS_INFO.tiktok],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="min-h-screen overflow-x-clip bg-white text-[#101114] antialiased pb-16 md:pb-0">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }} />
        <XmasDefs />
        <Header />
        <main className="overflow-x-clip">{children}</main>
        <CompareBar />
        <Footer />
        <MobileBottomNav />
        <WhatsAppFloat />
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
