'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { MapPin, Phone, Mail, Send, Clock } from 'lucide-react';
import { BUSINESS_INFO, TOP_LEVEL_CATEGORIES } from '@/data/catalog';
import { PaymentLogos } from '@/components/PaymentLogos';
import { SocialIcon } from '@/components/BrandLogo';
import { Bokeh, SnowDrift } from '@/components/christmas/Decor';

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
    <footer className="relative overflow-hidden bg-[#101114] text-gray-300 pt-20 sm:pt-24 pb-8">
      <SnowDrift />
      <Bokeh tone="dark" className="opacity-60" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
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

        <div>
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
          <div className="flex items-center gap-3">
            <a
              href={BUSINESS_INFO.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
            >
              <SocialIcon name="whatsapp" className="w-4 h-4" /> WhatsApp Us
            </a>
            <a
              href={BUSINESS_INFO.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#181A20] border border-gray-700 text-white text-xs hover:border-[#D71920]"
            >
              <SocialIcon name="instagram" className="w-4 h-4" /> {BUSINESS_INFO.instagramHandle}
            </a>
          </div>
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 mt-10 flex flex-col sm:flex-row sm:items-center gap-3 text-xs">
        <span className="text-gray-400 font-semibold uppercase tracking-wider text-[11px] shrink-0">We accept</span>
        <PaymentLogos />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 mt-6 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
        <p>© 2026 RD Computers. All rights reserved.</p>
        <p>
          Designed & Developed by <span className="text-white font-semibold">{BUSINESS_INFO.developer}</span>.
        </p>
      </div>
    </footer>
  );
}
