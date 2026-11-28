import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Privacy policy for RD Computers Minuwangoda.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-5">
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
