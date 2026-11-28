import type { Metadata } from 'next';
import { Space_Grotesk, Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { CompareBar } from '@/components/CompareBar';
import { WhatsAppFloat } from '@/components/WhatsAppFloat';
import { ScrollFX } from '@/components/ScrollFX';
import { SnowFall } from '@/components/christmas/SnowFall';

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
  metadataBase: new URL('https://rdcomputers.lk'),
  title: {
    default: 'RD Computers Minuwangoda | Laptops, Gaming PCs & IT Solutions Sri Lanka',
    template: '%s | RD Computers Minuwangoda',
  },
  description:
    'RD Computer Services Minuwangoda — Brand-new & certified used laptops, custom gaming PCs, PC components, monitors, printers, CCTV & networking solutions in Sri Lanka.',
  openGraph: {
    title: 'RD Computers Minuwangoda — Best Price Computer Store',
    description:
      'Christmas Mega Laptop Offers starting from Rs. 183,000 with Free Backpack & Genuine Windows 11. Shop online or visit 21/A, Siriwardhana Road, Minuwangoda.',
    url: 'https://rdcomputers.lk',
    siteName: 'RD Computers',
    locale: 'en_LK',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <body className="min-h-screen overflow-x-clip bg-white text-[#101114] antialiased pb-16 md:pb-0">
        <Header />
        <main>{children}</main>
        <CompareBar />
        <Footer />
        <MobileBottomNav />
        <WhatsAppFloat />
        <SnowFall />
        <ScrollFX />
      </body>
    </html>
  );
}
