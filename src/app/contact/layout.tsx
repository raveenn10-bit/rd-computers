import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Contact & Directions — Computer Shop in Minuwangoda',
  description: 'Visit RD Computers at 21/A, Siriwardhana Road, Minuwangoda. Open 9.30 AM – 6.30 PM. Call or WhatsApp 077 393 5750 for prices, stock and repairs.',
  alternates: { canonical: '/contact' },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
