import type { Metadata } from 'next';
import { CustomPCBuilder } from '@/components/CustomPCBuilder';

export const metadata: Metadata = {
  title: 'Custom PC Builder',
  description: 'Build your custom gaming or workstation PC with instant LKR pricing and WhatsApp quotation.',
};

export default function PCBuilderPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">Interactive Configurator</span>
        <h1 className="font-heading font-bold text-3xl text-[#101114]">Custom PC Builder</h1>
        <p className="text-sm text-gray-600 mt-1">
          Select CPU, motherboard, GPU, RAM, storage, PSU, casing & cooling. Component compatibility requires final technician confirmation.
        </p>
      </div>
      <CustomPCBuilder />
    </div>
  );
}
