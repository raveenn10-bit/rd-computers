import type { Metadata } from 'next';
import Image from 'next/image';
import { Phone, MessageCircle, Clock, Wrench } from 'lucide-react';

export const metadata: Metadata = { title: 'Under Maintenance | RD Computers', robots: { index: false, follow: false } };

export default function MaintenancePage() {
  return (
    <div className="fixed inset-0 z-[200] overflow-y-auto bg-[#0B0C10] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_500px_at_80%_0%,rgba(215,25,32,.35),transparent_60%),radial-gradient(700px_400px_at_0%_100%,rgba(85,4,22,.5),transparent_60%)]" />
      <main className="relative mx-auto flex min-h-full max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
        <Image src="/images/rd-logo-stacked-light.webp" alt="RD Computers" width={640} height={317} className="h-24 w-auto" priority />
        <span className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#F5C542]">
          <Wrench className="h-3.5 w-3.5" /> Under maintenance
        </span>
        <h1 className="mt-5 font-heading text-4xl font-extrabold leading-tight sm:text-5xl">We&apos;re upgrading our website</h1>
        <p className="mt-4 text-base text-white/70">The site will be back shortly. Our Minuwangoda shop is open as usual — call or WhatsApp us for prices and orders.</p>
        <p className="mt-2 text-sm text-white/50">වෙබ් අඩවිය නඩත්තු කටයුතු සඳහා තාවකාලිකව වසා ඇත. ඉක්මනින් නැවත පැමිණේ.</p>
        <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
          <a href="https://wa.me/94773935750" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 font-bold text-white">
            <MessageCircle className="h-5 w-5" /> WhatsApp us
          </a>
          <a href="tel:0773935750" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#D71920] px-6 font-bold text-white">
            <Phone className="h-5 w-5" /> 077 393 5750
          </a>
        </div>
        <p className="mt-8 inline-flex items-center gap-2 text-sm text-white/60"><Clock className="h-4 w-4" /> Open 9.30 AM – 6.30 PM</p>
      </main>
    </div>
  );
}
