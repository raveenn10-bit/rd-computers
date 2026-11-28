import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Warranty Information',
  description: 'Hardware and service warranty guidelines for RD Computers Minuwangoda.',
};

export default function WarrantyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-5">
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
