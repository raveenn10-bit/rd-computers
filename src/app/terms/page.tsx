import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and conditions for RD Computers Minuwangoda.',
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-5">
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
