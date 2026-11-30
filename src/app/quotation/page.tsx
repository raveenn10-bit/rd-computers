import type { Metadata } from 'next';
import { Suspense } from 'react';
import { QuotationBuilder } from './QuotationBuilder';

export const metadata: Metadata = {
  title: 'Get a Quotation',
  description: 'Build and download an instant PDF quotation from RD Computers Minuwangoda — laptops, printers and PC components.',
  alternates: { canonical: '/quotation' },
};

export default function QuotationPage() {
  return (
    <Suspense>
      <QuotationBuilder />
    </Suspense>
  );
}
