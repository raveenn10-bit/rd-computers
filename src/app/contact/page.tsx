'use client';

import { useState } from 'react';
import { MapPin, Phone, Mail, Send, Clock, CreditCard } from 'lucide-react';
import { BUSINESS_INFO, buildWhatsAppOrderUrl } from '@/data/catalog';
import { SocialIcon } from '@/components/BrandLogo';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-heading font-bold text-3xl text-[#101114] mb-6">Contact RD Computers</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-[#101114] text-white rounded-2xl p-6 space-y-4">
          <h2 className="font-heading font-bold text-xl">{BUSINESS_INFO.name}</h2>
          <p className="text-sm text-gray-300 flex items-start gap-2.5">
            <MapPin className="w-5 h-5 text-[#D71920] shrink-0" /> {BUSINESS_INFO.address}
          </p>
          <p className="text-sm text-gray-300 flex items-center gap-2.5">
            <Phone className="w-5 h-5 text-[#D71920]" /> {BUSINESS_INFO.telephone}
          </p>
          <p className="text-sm text-gray-300 flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-[#D71920]" />
            <a href={`mailto:${BUSINESS_INFO.email}`} className="hover:text-white">{BUSINESS_INFO.email}</a>
          </p>
          <p className="text-sm text-gray-300 flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-[#D71920]" /> Opening Hours: {BUSINESS_INFO.openingHours}
          </p>
          <p className="text-sm text-gray-300 flex items-start gap-2.5">
            <CreditCard className="w-5 h-5 text-[#D71920] shrink-0" /> Payment: Cash / Card / Bank Transfer / KOKO
          </p>
          <div className="pt-3 flex flex-wrap gap-3">
            <a
              href={BUSINESS_INFO.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-2"
            >
              <SocialIcon name="whatsapp" className="w-4 h-4" /> Chat on WhatsApp
            </a>
            <a
              href={BUSINESS_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold"
            >
              Open Google Maps
            </a>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-heading font-bold text-xl">Send an Enquiry</h2>
          <input
            type="text"
            required
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm"
          />
          <textarea
            rows={4}
            required
            placeholder="How can we help you? (Product quote, repair, CCTV survey...)"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm"
          />
          <div className="flex flex-wrap gap-3">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#D71920] text-white text-sm font-semibold flex items-center gap-2">
              <Send className="w-4 h-4" /> Submit Enquiry
            </button>
            <a
              href={buildWhatsAppOrderUrl(`Hello RD Computers, my name is ${name || 'Customer'}. ${message}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
            >
              Send via WhatsApp
            </a>
          </div>
          {sent && <p className="text-xs text-emerald-600 font-semibold">Enquiry recorded in frontend preview! For fastest reply, click Send via WhatsApp.</p>}
        </form>
      </div>
    </div>
  );
}
