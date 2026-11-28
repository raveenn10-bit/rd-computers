import type { Metadata } from 'next';
import { BUSINESS_INFO } from '@/data/catalog';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about RD Computer Services Minuwangoda — wholesale & retail computer store and IT service center.',
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">Established Technology Partner</span>
      <h1 className="font-heading font-bold text-3xl sm:text-4xl text-[#101114]">{BUSINESS_INFO.name}</h1>
      <p className="text-gray-700 leading-relaxed">
        Located at {BUSINESS_INFO.address}, RD Computers serves students, creators, gamers, offices and wholesale partners across Minuwangoda and Sri Lanka with genuine laptops, custom desktop builds, components, peripherals, networking hardware and CCTV surveillance systems.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
        <div className="p-5 rounded-xl bg-[#F4F5F7] border border-gray-200">
          <p className="font-heading font-bold text-2xl text-[#D71920]">100%</p>
          <p className="text-xs text-gray-600 mt-1">Genuine Hardware & Warranty Support</p>
        </div>
        <div className="p-5 rounded-xl bg-[#F4F5F7] border border-gray-200">
          <p className="font-heading font-bold text-2xl text-[#D71920]">Retail & B2B</p>
          <p className="text-xs text-gray-600 mt-1">Wholesale & Corporate Supply</p>
        </div>
        <div className="p-5 rounded-xl bg-[#F4F5F7] border border-gray-200">
          <p className="font-heading font-bold text-2xl text-[#D71920]">End-to-End</p>
          <p className="text-xs text-gray-600 mt-1">Repairs, CCTV & Networking Lab</p>
        </div>
      </div>
    </div>
  );
}
