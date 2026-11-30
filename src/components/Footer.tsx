'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { MapPin, Phone, Mail, Send, Clock } from 'lucide-react';
import { BUSINESS_INFO, TOP_LEVEL_CATEGORIES } from '@/data/catalog';
import { PaymentLogos } from '@/components/PaymentLogos';
import { SocialIcon } from '@/components/BrandLogo';
import { Bells, Bokeh, SnowDrift } from '@/components/christmas/Decor';

const SOCIALS = [
  { name: 'Facebook', href: BUSINESS_INFO.facebook, icon: '/images/social/facebook.webp', handle: 'RD Computers' },
  { name: 'Instagram', href: BUSINESS_INFO.instagram, icon: '/images/social/instagram.webp', handle: BUSINESS_INFO.instagramHandle },
  { name: 'TikTok', href: BUSINESS_INFO.tiktok, icon: '/images/social/tiktok.webp', handle: BUSINESS_INFO.tiktokHandle },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="footer-glow relative overflow-hidden text-gray-300 pt-20 sm:pt-24 pb-10 md:pb-8">
      <SnowDrift />
      <Bells className="absolute top-8 left-4 sm:left-10 w-10 sm:w-14 z-10" />
      <Bells className="absolute top-8 right-4 sm:right-10 w-10 sm:w-14 z-10" delay={1.5} />
      <Bokeh tone="dark" className="opacity-60" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10">
        <div className="col-span-2 lg:col-span-1">
          <div className="mb-5">
            <Image
              src="/images/rd-logo-light.webp"
              alt="RD Computers"
              width={900}
              height={111}
              className="h-8 w-auto object-contain"
            />
          </div>
          <p className="text-sm text-gray-400 leading-relaxed mb-4">
            Brand new laptops, ink tank printers, PC components and computer services — RD Computers, Minuwangoda.
          </p>
          <div className="space-y-2 text-xs">
            <a href={BUSINESS_INFO.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 hover:text-white">
              <MapPin className="w-4 h-4 text-[#D71920] shrink-0 mt-0.5" />
              <span>{BUSINESS_INFO.address}</span>
            </a>
            <a href={`tel:${BUSINESS_INFO.telephone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-white">
              <Phone className="w-4 h-4 text-[#D71920]" /> {BUSINESS_INFO.telephone}
            </a>
            <a href={`mailto:${BUSINESS_INFO.email}`} className="flex items-center gap-2 hover:text-white">
              <Mail className="w-4 h-4 text-[#D71920]" /> {BUSINESS_INFO.email}
            </a>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#D71920]" /> Open daily {BUSINESS_INFO.openingHours}
            </p>
          </div>
        </div>

        <div>
          <h3 className="font-heading font-bold text-white text-sm uppercase tracking-wider mb-4">Shop Categories</h3>
          <ul className="space-y-2 text-sm">
            {TOP_LEVEL_CATEGORIES.map((cat) => (
              <li key={cat.slug}>
                <Link href={`/category/${cat.slug}`} className="hover:text-[#FFB800] transition">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-heading font-bold text-white text-sm uppercase tracking-wider mb-4">Quick Links</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/shop?tab=offers" className="hover:text-[#FFB800]">Christmas Special Offers</Link></li>
            <li><Link href="/shop?tab=pc-builder" className="hover:text-[#FFB800]">Custom PC Builder</Link></li>
            <li><Link href="/services?tab=quotation" className="hover:text-[#FFB800]">Get a Quotation</Link></li>
            <li><Link href="/services" className="hover:text-[#FFB800]">Repair & CCTV Services</Link></li>
            <li><Link href="/about" className="hover:text-[#FFB800]">About Us</Link></li>
            <li><Link href="/about?tab=warranty" className="hover:text-[#FFB800]">Warranty Information</Link></li>
            <li><Link href="/about?tab=privacy" className="hover:text-[#FFB800]">Privacy Policy</Link></li>
            <li><Link href="/about?tab=terms" className="hover:text-[#FFB800]">Terms & Conditions</Link></li>
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <h3 className="font-heading font-bold text-white text-sm uppercase tracking-wider mb-4">Deals & Support</h3>
          <p className="text-xs text-gray-400 mb-3">Subscribe for seasonal price drops and new stock alerts.</p>
          <form onSubmit={handleSubscribe} className="flex gap-2 mb-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              className="flex-1 px-3 py-2 rounded-lg bg-[#181A20] border border-gray-700 text-xs text-white focus:outline-none focus:border-[#D71920]"
            />
            <button type="submit" className="px-3 py-2 rounded-lg bg-[#D71920] text-white hover:bg-[#B01218]" aria-label="Subscribe">
              <Send className="w-4 h-4" />
            </button>
          </form>
          {subscribed && <p className="text-xs text-emerald-400 mb-3">Subscribed to RD Computers alerts!</p>}
          <a
            href={BUSINESS_INFO.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-[#25D366] text-[#0b1a10] text-sm font-bold hover:brightness-105 transition"
          >
            <SocialIcon name="whatsapp" className="w-5 h-5" /> WhatsApp Us
          </a>
          <p className="mt-6 mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400">Follow us</p>
          <ul className="flex items-center gap-3">
            {SOCIALS.map((sItem) => (
              <li key={sItem.name}>
                <a
                  href={sItem.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`RD Computers on ${sItem.name}`}
                  title={`${sItem.name} — ${sItem.handle}`}
                  className="group block rounded-full p-0.5 ring-1 ring-white/15 hover:ring-white/50 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB800]"
                >
                  <Image src={sItem.icon} alt="" width={256} height={256} className={`w-11 h-11 ${sItem.name === 'Instagram' ? 'rounded-[12px]' : 'rounded-full'}`} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 mt-10 flex flex-col sm:flex-row sm:items-center gap-3 text-xs">
        <span className="text-gray-400 font-semibold uppercase tracking-wider text-[11px] shrink-0">We accept</span>
        <PaymentLogos />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 mt-6 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
        <p>© 2026 RD Computers. All rights reserved.</p>
        <p>
          Designed & Developed by <span className="text-white font-semibold">{BUSINESS_INFO.developer}</span>.
        </p>
      </div>
    </footer>
  );
}
