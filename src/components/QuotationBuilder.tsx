'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Download, Loader2, Minus, Plus, Printer, Share2, Trash2 } from 'lucide-react';
import { buildWhatsAppOrderUrl, formatLkr, priceLabel } from '@/data/catalog';
import { useLiveProducts } from '@/components/LiveCatalogProvider';
import { useStore } from '@/store/useStore';
import { QuoteSheet } from '@/components/QuoteSheet';
import {
  type Quote,
  type QuoteCustomer,
  type QuoteItem,
  buildQuotePdf,
  downloadQuotePdf,
  newQuoteNumber,
  quoteShareUrl,
  quoteTotals,
  quoteWhatsAppText,
  readStashedQuoteItems,
} from '@/lib/quotation';
import { SocialIcon } from '@/components/BrandLogo';

/** Warranty + pre-order note shown under an item on the quotation. */
function itemNote(p: { warranty: string | null; stockStatus: string }) {
  const parts = [p.warranty ? `Warranty: ${p.warranty}` : '', p.stockStatus === 'Pre-Order' ? 'Pre-Order — arranged within 1 day' : ''].filter(Boolean);
  return parts.length ? parts.join(' • ') : undefined;
}

const EMPTY_CUSTOMER: QuoteCustomer = { name: '', phone: '', email: '', company: '', notes: '' };

export function QuotationBuilder() {
  const products = useLiveProducts();
  const params = useSearchParams();
  const cart = useStore((s) => s.cart);
  const user = useStore((s) => s.user);
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [ready, setReady] = useState(false);
  const [customer, setCustomer] = useState<QuoteCustomer>(EMPTY_CUSTOMER);
  const [includeOnlineFee, setIncludeOnlineFee] = useState(false);
  const [busy, setBusy] = useState(false);
  // Quote number/date are random/time-based: create them on the client only (avoids a hydration mismatch).
  const [meta, setMeta] = useState<{ number: string; date: Date }>({ number: 'RD-Q-……', date: new Date('2026-01-01T00:00:00+05:30') });
  const [metaReady, setMetaReady] = useState(false);
  useEffect(() => {
    setMeta({ number: newQuoteNumber(), date: new Date() });
    setMetaReady(true);
  }, []);
  const [addSlug, setAddSlug] = useState('');

  // Seed items once the persisted cart has hydrated
  useEffect(() => {
    const source = params.get('source');
    const slug = params.get('product');
    let seed: QuoteItem[] = [];
    if (slug) {
      const p = products.find((x) => x.slug === slug);
      if (p) seed = [{ name: p.name, description: itemNote(p), qty: Number(params.get('qty')) || 1, unitPriceLkr: p.priceLkr }];
    } else if (source === 'builder') {
      seed = readStashedQuoteItems() ?? [];
    } else {
      seed = cart.map((c) => ({
        name: c.product.name,
        description: itemNote(c.product),
        qty: c.quantity,
        unitPriceLkr: c.product.priceLkr,
      }));
    }
    setItems(seed);
    if (user) setCustomer((c) => ({ ...c, name: c.name || user.name, phone: c.phone || user.phone, email: c.email || user.email }));
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const totals = useMemo(() => quoteTotals(items, includeOnlineFee), [items, includeOnlineFee]);
  const quote: Quote = { ...meta, customer, items, includeOnlineFee };

  const setQty = (i: number, qty: number) =>
    setItems((list) => list.map((it, idx) => (idx === i ? { ...it, qty: Math.max(1, qty) } : it)));
  const remove = (i: number) => setItems((list) => list.filter((_, idx) => idx !== i));
  const addProduct = () => {
    const p = products.find((x) => x.slug === addSlug);
    if (!p) return;
    setItems((list) => [...list, { name: p.name, description: itemNote(p), qty: 1, unitPriceLkr: p.priceLkr }]);
    setAddSlug('');
  };

  const canSend = items.length > 0 && !!customer.name.trim() && !!customer.phone.trim();
  const [canShareFiles, setCanShareFiles] = useState(false);
  const [sent, setSent] = useState(false);
  const pdfCache = useRef<{ key: string; blob: Blob } | null>(null);
  const quoteKey = JSON.stringify({ customer, items, includeOnlineFee });

  // Web Share with files (Android / iOS) lets the customer attach the real PDF in WhatsApp
  useEffect(() => {
    try {
      const probe = new File([new Blob(['%PDF'])], 'probe.pdf', { type: 'application/pdf' });
      setCanShareFiles(typeof navigator.canShare === 'function' && navigator.canShare({ files: [probe] }));
    } catch {
      setCanShareFiles(false);
    }
  }, []);

  // Pre-build the PDF so sharing happens inside the tap (iOS requires a fresh user gesture)
  useEffect(() => {
    if (!canShareFiles || !canSend) return;
    const key = quoteKey;
    const t = setTimeout(async () => {
      const blob = await buildQuotePdf(quote);
      pdfCache.current = { key, blob };
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canShareFiles, canSend, quoteKey]);

  /** Opens WhatsApp to RD Computers with the quotation + preview link, and downloads the PDF. */
  const onSendWhatsApp = async () => {
    const link = quoteShareUrl(quote);
    window.open(buildWhatsAppOrderUrl(quoteWhatsAppText(quote, link)), '_blank', 'noopener');
    setBusy(true);
    try {
      await downloadQuotePdf(quote);
      setSent(true);
    } finally {
      setBusy(false);
    }
  };

  /** Shares the actual PDF file through the phone's share sheet (choose WhatsApp → RD Computers). */
  const onSharePdf = async () => {
    const blob = pdfCache.current?.key === quoteKey ? pdfCache.current.blob : await buildQuotePdf(quote);
    const file = new File([blob], `${meta.number}.pdf`, { type: 'application/pdf' });
    try {
      await navigator.share({
        files: [file],
        title: `RD Computers quotation ${meta.number}`,
        text: `Quotation ${meta.number} for RD Computers (077 393 5750)`,
      });
      setSent(true);
    } catch (err) {
      if ((err as DOMException)?.name !== 'AbortError') await downloadQuotePdf(quote);
    }
  };

  const onDownload = async () => {
    setBusy(true);
    try {
      await downloadQuotePdf(quote);
    } finally {
      setBusy(false);
    }
  };

  const field = 'w-full p-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#D71920]/30';

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-5 gap-8">
      {/* Form */}
      <div className="lg:col-span-2 min-w-0 space-y-6 print:hidden">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#D71920]">Instant Quotation</span>
          <h1 className="font-heading font-bold text-3xl text-[#101114] mt-1">Get a Quotation</h1>
          <p className="text-sm text-gray-600 mt-2">
            Add your details and products, then download a PDF quotation with the RD Computers letterhead.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
          <h2 data-fx-skip className="font-heading font-bold text-base">Your details</h2>
          <input className={field} placeholder="Full name *" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} />
          <div className="grid sm:grid-cols-2 gap-3">
            <input className={field} placeholder="Phone *" inputMode="tel" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} />
            <input className={field} placeholder="Email" type="email" value={customer.email} onChange={(e) => setCustomer({ ...customer, email: e.target.value })} />
          </div>
          <input className={field} placeholder="Company / Institute (optional)" value={customer.company} onChange={(e) => setCustomer({ ...customer, company: e.target.value })} />
          <textarea className={field} rows={3} placeholder="Notes (optional)" value={customer.notes} onChange={(e) => setCustomer({ ...customer, notes: e.target.value })} />
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl p-5 space-y-3">
          <h2 data-fx-skip className="font-heading font-bold text-base">Items</h2>
          {items.length === 0 && ready && <p className="text-sm text-gray-500">No items yet — add a product below.</p>}
          <ul className="divide-y divide-gray-100">
            {items.map((it, i) => (
              <li key={`${it.name}-${i}`} className="py-3 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#101114] line-clamp-2">{it.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{it.unitPriceLkr === null ? 'Price on request' : formatLkr(it.unitPriceLkr)}</p>
                </div>
                <div className="flex items-center border border-gray-200 rounded-lg">
                  <button type="button" aria-label="Decrease" onClick={() => setQty(i, it.qty - 1)} className="p-2"><Minus className="w-3.5 h-3.5" /></button>
                  <span className="w-6 text-center text-sm font-semibold">{it.qty}</span>
                  <button type="button" aria-label="Increase" onClick={() => setQty(i, it.qty + 1)} className="p-2"><Plus className="w-3.5 h-3.5" /></button>
                </div>
                <button type="button" aria-label="Remove" onClick={() => remove(i)} className="p-2 text-gray-400 hover:text-[#D71920]"><Trash2 className="w-4 h-4" /></button>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <select className={`${field} min-w-0`} value={addSlug} onChange={(e) => setAddSlug(e.target.value)} aria-label="Add a product">
              <option value="">+ Add a product…</option>
              {products.map((p) => (
                <option key={p.slug} value={p.slug}>{p.name} — {priceLabel(p)}</option>
              ))}
            </select>
            <button type="button" onClick={addProduct} disabled={!addSlug} className="px-4 rounded-lg bg-[#101114] text-white text-sm font-semibold disabled:opacity-40">Add</button>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 pt-1">
            <input type="checkbox" checked={includeOnlineFee} onChange={(e) => setIncludeOnlineFee(e.target.checked)} className="accent-[#D71920] w-4 h-4" />
            Add 3% card payment fee (only if the customer will pay by card)
          </label>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onDownload}
            disabled={busy || items.length === 0 || !customer.name.trim() || !customer.phone.trim()}
            className="btn-shine h-12 rounded-xl bg-[#D71920] hover:bg-[#B01218] text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Download PDF
          </button>
          <button
            type="button"
            onClick={onSendWhatsApp}
            disabled={busy || !canSend}
            className="h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <SocialIcon name="whatsapp" className="w-4 h-4" /> Send to WhatsApp
          </button>
          {canShareFiles && (
            <button
              type="button"
              onClick={onSharePdf}
              disabled={!canSend}
              className="sm:col-span-2 h-12 rounded-xl bg-[#101114] hover:bg-black text-white font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Share2 className="w-4 h-4" /> Share PDF file (WhatsApp, Viber, Email…)
            </button>
          )}
          <button type="button" onClick={() => window.print()} disabled={items.length === 0} className="sm:col-span-2 h-11 rounded-xl border border-gray-300 text-sm font-semibold flex items-center justify-center gap-2 hover:border-[#101114] disabled:opacity-40">
            <Printer className="w-4 h-4" /> Print
          </button>
        </div>
        {(!customer.name.trim() || !customer.phone.trim()) && items.length > 0 && (
          <p className="text-xs text-gray-500 -mt-3">Enter your name and phone number to download or send the PDF.</p>
        )}
        {sent && (
          <p className="-mt-3 text-xs text-emerald-700 flex items-start gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>The PDF was downloaded to your device and your quotation link (with preview) is in the WhatsApp message. You can also attach the downloaded PDF in the chat.</span>
          </p>
        )}
      </div>

      {/* Live preview (also the print layout) */}
      <div className="lg:col-span-3 min-w-0">
        {metaReady && <QuoteSheet quote={quote} emptyText={ready ? 'No items — add products to build your quotation.' : 'Loading…'} />}
        <p className="text-xs text-gray-400 mt-3 print:hidden">
          Live preview. Need help? <Link href="/contact" className="text-[#D71920] font-semibold">Contact us</Link>.
        </p>
      </div>
    </div>
  );
}
