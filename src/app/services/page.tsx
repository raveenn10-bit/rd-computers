import Image from 'next/image';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { SERVICES, buildWhatsAppOrderUrl } from '@/data/catalog';
import { PageTabs, resolveTab, type PageTab } from '@/components/PageTabs';
import { QuotationBuilder } from '@/components/QuotationBuilder';
import { SocialIcon } from '@/components/BrandLogo';

const TABS: PageTab[] = [
  { id: 'services', label: 'Repair & CCTV Services', icon: 'Wrench' },
  { id: 'quotation', label: 'Get a Quotation', icon: 'FileText' },
];

const META: Record<string, Metadata> = {
  services: { title: 'IT, Computer Repair & CCTV Services', description: 'Computer repairs, custom PC assembly, networking, CCTV installation & hardware upgrades in Minuwangoda.' },
  quotation: { title: 'Get a Quotation', description: 'Build and download an instant PDF quotation from RD Computers Minuwangoda — laptops, printers and PC components.' },
};

type Props = { searchParams: Promise<{ tab?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const tab = resolveTab(TABS, (await searchParams).tab);
  return { ...META[tab], alternates: { canonical: tab === 'services' ? '/services' : `/services?tab=${tab}` } };
}

function ServicesGrid() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">Technical Excellence</span>
        <h1 className="font-heading font-bold text-3xl text-[#101114]">Our Services</h1>
        <p className="text-sm text-gray-600 mt-1">
          Certified diagnostics, custom builds, structured networking & CCTV installations across Minuwangoda and Gampaha District.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((svc) => (
          <div key={svc.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
            <div className="relative h-48 bg-gray-100">
              <Image src={svc.image} alt={svc.title} fill className="object-cover" />
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">{svc.turnaround}</span>
                <h2 className="font-heading font-bold text-xl text-[#101114] mt-1">{svc.title}</h2>
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">{svc.description}</p>
                <ul className="mt-4 space-y-1.5">
                  {svc.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-xs text-gray-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs font-bold text-[#101114]">{svc.startingPrice}</span>
                <a
                  href={buildWhatsAppOrderUrl(`Hello RD Computers, I would like to book/enquire about: ${svc.title}`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <SocialIcon name="whatsapp" className="w-3.5 h-3.5" /> Book via WhatsApp
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function ServicesPage({ searchParams }: Props) {
  const tab = resolveTab(TABS, (await searchParams).tab);
  return (
    <>
      <PageTabs base="/services" tabs={TABS} active={tab} label="Services sections" />
      {tab === 'services' ? <ServicesGrid /> : <Suspense><QuotationBuilder /></Suspense>}
    </>
  );
}
