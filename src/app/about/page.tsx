import type { Metadata } from 'next';
import { BUSINESS_INFO } from '@/data/catalog';
import { PageTabs, resolveTab, type PageTab } from '@/components/PageTabs';

const TABS: PageTab[] = [
  { id: 'about', label: 'About Us', icon: 'Info' },
  { id: 'warranty', label: 'Warranty', icon: 'ShieldCheck' },
  { id: 'privacy', label: 'Privacy Policy', icon: 'Lock' },
  { id: 'terms', label: 'Terms & Conditions', icon: 'ScrollText' },
];

const META: Record<string, Metadata> = {
  about: { title: 'About Us', description: 'Learn about RD Computer Services Minuwangoda — wholesale & retail computer store and IT service center.' },
  warranty: { title: 'Warranty Information', description: 'Hardware and service warranty guidelines for RD Computers Minuwangoda.' },
  privacy: { title: 'Privacy Policy', description: 'Privacy policy for RD Computers Minuwangoda.' },
  terms: { title: 'Terms & Conditions', description: 'Terms and conditions for RD Computers Minuwangoda.' },
};

type Props = { searchParams: Promise<{ tab?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const tab = resolveTab(TABS, (await searchParams).tab);
  return { ...META[tab], alternates: { canonical: tab === 'about' ? '/about' : `/about?tab=${tab}` } };
}

function AboutSection() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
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

function WarrantySection() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-5">
      <h1 className="font-heading font-bold text-3xl text-[#101114]">Warranty Information</h1>
      <p className="text-sm text-gray-600">
        Placeholder policy content — to be confirmed by RD Computer Services Minuwangoda prior to production launch.
      </p>
      <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
        <p><strong>1. Hardware Warranty:</strong> Brand-new laptops, components, and peripherals carry official manufacturer or agent hardware warranty (1 to 3 years depending on model) covering manufacturing defects.</p>
        <p><strong>2. Service Warranty:</strong> Select seasonal laptop offers include extended local service warranty at RD Computers Minuwangoda covering diagnostics, software troubleshooting, and preventive maintenance.</p>
        <p><strong>3. Exclusions:</strong> Physical damage, liquid spills, power-surge damage without surge protection, and unauthorized third-party tampering void standard hardware warranty.</p>
      </div>
    </div>
  );
}

function PrivacySection() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-5">
      <h1 className="font-heading font-bold text-3xl text-[#101114]">Privacy Policy</h1>
      <p className="text-sm text-gray-600">
        Placeholder policy content — to be reviewed and approved by RD Computer Services Minuwangoda prior to production launch.
      </p>
      <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
        <p>RD Computers respects your privacy. In Phase 01 (Frontend Only), shopping cart, wishlist, and comparison preferences are stored locally in your browser via LocalStorage and are not transmitted to any external database.</p>
        <p>When you choose to send a product enquiry, custom PC quotation, or order via WhatsApp (+94 77 393 5750), your message is shared directly with our sales team to assist with your request.</p>
      </div>
    </div>
  );
}

function TermsSection() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-5">
      <h1 className="font-heading font-bold text-3xl text-[#101114]">Terms & Conditions</h1>
      <p className="text-sm text-gray-600">
        Placeholder policy content — to be reviewed and approved by RD Computer Services Minuwangoda prior to production launch.
      </p>
      <div className="space-y-4 text-sm text-gray-700 leading-relaxed">
        <p><strong>Pricing & Availability:</strong> All prices are listed in Sri Lankan Rupees (LKR) and are subject to stock availability and exchange-rate adjustments. Seasonal Christmas laptop offers include stated promotional benefits while stocks last.</p>
        <p><strong>Custom PC Builds:</strong> Component compatibility shown in the online PC Builder is preliminary and requires final technician verification before assembly.</p>
        <p><strong>Orders & Payments:</strong> Phase 01 operates as a frontend catalog and WhatsApp quotation experience; no online payment transactions are processed through this interface.</p>
      </div>
    </div>
  );
}

export default async function AboutPage({ searchParams }: Props) {
  const tab = resolveTab(TABS, (await searchParams).tab);
  return (
    <>
      <PageTabs base="/about" tabs={TABS} active={tab} label="About sections" />
      {tab === 'about' && <AboutSection />}
      {tab === 'warranty' && <WarrantySection />}
      {tab === 'privacy' && <PrivacySection />}
      {tab === 'terms' && <TermsSection />}
    </>
  );
}
