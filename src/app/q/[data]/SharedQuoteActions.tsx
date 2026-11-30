'use client';

import { useState } from 'react';
import { Download, Loader2, Printer } from 'lucide-react';
import { buildWhatsAppOrderUrl } from '@/data/catalog';
import { decodeQuote, downloadQuotePdf } from '@/lib/quotation';
import { SocialIcon } from '@/components/BrandLogo';

export function SharedQuoteActions({ data }: { data: string }) {
  const [busy, setBusy] = useState(false);
  const quote = decodeQuote(data);
  if (!quote) return null;

  const onDownload = async () => {
    setBusy(true);
    try {
      await downloadQuotePdf(quote);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid sm:grid-cols-3 gap-3 print:hidden">
      <button
        type="button"
        onClick={onDownload}
        disabled={busy}
        className="btn-shine h-12 rounded-xl bg-[#D71920] hover:bg-[#B01218] text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50"
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Download PDF
      </button>
      <a
        href={buildWhatsAppOrderUrl(`Hello RD Computers, about quotation ${quote.number}:`)}
        target="_blank"
        rel="noopener noreferrer"
        className="h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
      >
        <SocialIcon name="whatsapp" className="w-4 h-4" /> WhatsApp RD Computers
      </a>
      <button type="button" onClick={() => window.print()} className="h-12 rounded-xl border border-gray-300 text-sm font-semibold flex items-center justify-center gap-2 hover:border-[#101114]">
        <Printer className="w-4 h-4" /> Print
      </button>
    </div>
  );
}
