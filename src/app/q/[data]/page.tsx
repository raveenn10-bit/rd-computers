import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatLkr } from '@/data/catalog';
import { decodeQuote, formatQuoteDate, quoteTotals } from '@/lib/quotation';
import { QuoteSheet } from '@/components/QuoteSheet';
import { SharedQuoteActions } from './SharedQuoteActions';

type Props = { params: Promise<{ data: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data } = await params;
  const q = decodeQuote(data);
  if (!q) return { title: 'Quotation not found', robots: { index: false } };
  const t = quoteTotals(q.items, q.includeOnlineFee);
  const title = `Quotation ${q.number} — RD Computers`;
  const description = `${q.items.length} item${q.items.length === 1 ? '' : 's'} • Total ${formatLkr(t.total)}${t.hasUnpriced ? ' + items on request' : ''} • ${formatQuoteDate(q.date)}${q.customer.name ? ` • For ${q.customer.name}` : ''}`;
  return {
    title,
    description,
    // Contains customer details: never index
    robots: { index: false, follow: false },
    openGraph: { title, description, type: 'website', siteName: 'RD Computers' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function SharedQuotePage({ params }: Props) {
  const { data } = await params;
  const quote = decodeQuote(data);
  if (!quote) notFound();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 print:hidden">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#D71920]">Shared Quotation</span>
          <h1 data-fx-skip className="font-heading font-bold text-2xl sm:text-3xl text-[#101114] mt-1">{quote.number}</h1>
        </div>
        <Link href="/services?tab=quotation" className="text-sm font-semibold text-[#D71920]">Create a new quotation →</Link>
      </div>
      <SharedQuoteActions data={data} />
      <div className="mt-5">
        <QuoteSheet quote={quote} />
      </div>
    </div>
  );
}
