'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Download, FileText, Loader2, MessageCircle, Minus, Plus, Printer, Trash2 } from 'lucide-react';
import { BUSINESS_INFO, PAYMENT_METHODS, PRODUCTS, buildWhatsAppOrderUrl, formatLkr, priceLabel } from '@/data/catalog';
import { useStore } from '@/store/useStore';
import {
  type Quote,
  type QuoteCustomer,
  type QuoteItem,
  downloadQuotePdf,
  formatQuoteDate,
  QUOTE_VALID_DAYS,
  quoteValidUntil,
  newQuoteNumber,
  quoteTotals,
  quoteWhatsAppText,
  readStashedQuoteItems,
} from '@/lib/quotation';

const EMPTY_CUSTOMER: QuoteCustomer = { name: '', phone: '', email: '', company: '', notes: '' };

export function QuotationBuilder() {
  const params = useSearchParams();
  const cart = useStore((s) => s.cart);
  const user = useStore((s) => s.user);
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [ready, setReady] = useState(false);
  const [customer, setCustomer] = useState<QuoteCustomer>(EMPTY_CUSTOMER);
  const [includeOnlineFee, setIncludeOnlineFee] = useState(true);
  const [busy, setBusy] = useState(false);
  const [meta] = useState(() => ({ number: newQuoteNumber(), date: new Date() }));
  const [addSlug, setAddSlug] = useState('');

  // Seed items once the persisted cart has hydrated
  useEffect(() => {
    const source = params.get('source');
    const slug = params.get('product');
    let seed: QuoteItem[] = [];
    if (slug) {
      const p = PRODUCTS.find((x) => x.slug === slug);
      if (p) seed = [{ name: p.name, description: p.warranty ? `Warranty: ${p.warranty}` : undefined, qty: Number(params.get('qty')) || 1, unitPriceLkr: p.priceLkr }];
    } else if (source === 'builder') {
      seed = readStashedQuoteItems() ?? [];
    } else {
      seed = cart.map((c) => ({
        name: c.product.name,
        description: c.product.warranty ? `Warranty: ${c.product.warranty}` : undefined,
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
    const p = PRODUCTS.find((x) => x.slug === addSlug);
    if (!p) return;
    setItems((list) => [...list, { name: p.name, description: p.warranty ? `Warranty: ${p.warranty}` : undefined, qty: 1, unitPriceLkr: p.priceLkr }]);
    setAddSlug('');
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
              {PRODUCTS.map((p) => (
                <option key={p.slug} value={p.slug}>{p.name} — {priceLabel(p)}</option>
              ))}
            </select>
            <button type="button" onClick={addProduct} disabled={!addSlug} className="px-4 rounded-lg bg-[#101114] text-white text-sm font-semibold disabled:opacity-40">Add</button>
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 pt-1">
            <input type="checkbox" checked={includeOnlineFee} onChange={(e) => setIncludeOnlineFee(e.target.checked)} className="accent-[#D71920] w-4 h-4" />
            Include 3% online order fee (for orders placed online)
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
          <a
            href={buildWhatsAppOrderUrl(quoteWhatsAppText(quote))}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={items.length === 0}
            className={`h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 ${items.length === 0 ? 'pointer-events-none opacity-40' : ''}`}
          >
            <MessageCircle className="w-4 h-4" /> Send on WhatsApp
          </a>
          <button type="button" onClick={() => window.print()} disabled={items.length === 0} className="sm:col-span-2 h-11 rounded-xl border border-gray-300 text-sm font-semibold flex items-center justify-center gap-2 hover:border-[#101114] disabled:opacity-40">
            <Printer className="w-4 h-4" /> Print
          </button>
        </div>
        {(!customer.name.trim() || !customer.phone.trim()) && items.length > 0 && (
          <p className="text-xs text-gray-500 -mt-3">Enter your name and phone number to download the PDF.</p>
        )}
      </div>

      {/* Live preview (also the print layout) */}
      <div className="lg:col-span-3 min-w-0">
        <div id="quote-sheet" className="bg-white border border-gray-200 rounded-2xl shadow-[0_30px_60px_-30px_rgba(16,17,20,0.35)] overflow-hidden print:shadow-none print:border-0 print:rounded-none">
          <div className="h-1.5 bg-[#D71920]" />
          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <Image src="/images/rd-logo.webp" alt="RD Computers" width={900} height={111} className="h-7 sm:h-9 w-auto max-w-full" />
              <div className="text-[11px] leading-relaxed text-gray-500 sm:text-right">
                <p className="font-semibold text-[#101114]">{BUSINESS_INFO.name}</p>
                <p>{BUSINESS_INFO.address}</p>
                <p>Tel / WhatsApp: {BUSINESS_INFO.telephone}</p>
                <p>{BUSINESS_INFO.email}</p>
                <p>Open {BUSINESS_INFO.openingHours}</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-100 flex flex-wrap items-end justify-between gap-3">
              <h2 data-fx-skip className="font-heading font-bold text-3xl tracking-tight text-[#101114] flex items-center gap-2">
                <FileText className="w-6 h-6 text-[#D71920]" /> QUOTATION
              </h2>
              <dl className="text-xs grid grid-cols-[auto_auto] gap-x-4 gap-y-1">
                <dt className="text-gray-500">Quotation No.</dt>
                <dd className="font-bold text-right">{meta.number}</dd>
                <dt className="text-gray-500">Date</dt>
                <dd className="font-bold text-right">{formatQuoteDate(meta.date)}</dd>
                <dt className="text-gray-500">Valid Until</dt>
                <dd className="font-bold text-right text-[#D71920]">{formatQuoteDate(quoteValidUntil(meta.date))}</dd>
              </dl>
            </div>

            <div className="mt-5 rounded-xl bg-[#F6F7F9] p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D71920]">Prepared for</p>
              <p className="font-semibold text-[#101114] mt-1">{customer.name || 'Your name'}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {[customer.company, customer.phone, customer.email].filter(Boolean).join(' • ') || 'Phone • Email'}
              </p>
            </div>

            <div className="mt-5 -mx-2 sm:mx-0 overflow-x-auto">
              <table className="w-full text-xs sm:text-sm min-w-[460px]">
                <thead>
                  <tr className="bg-[#101114] text-white text-left">
                    <th className="p-2.5 w-8 text-center">#</th>
                    <th className="p-2.5">Item</th>
                    <th className="p-2.5 w-12 text-center">Qty</th>
                    <th className="p-2.5 text-right">Unit Price</th>
                    <th className="p-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it, i) => (
                    <tr key={`${it.name}-${i}`} className="border-b border-gray-100 even:bg-gray-50/60 align-top">
                      <td className="p-2.5 text-center text-gray-500">{i + 1}</td>
                      <td className="p-2.5">
                        <p className="font-medium text-[#101114]">{it.name}</p>
                        {it.description && <p className="text-[11px] text-gray-500 mt-0.5">{it.description}</p>}
                      </td>
                      <td className="p-2.5 text-center">{it.qty}</td>
                      <td className="p-2.5 text-right whitespace-nowrap">{it.unitPriceLkr === null ? 'On request' : formatLkr(it.unitPriceLkr)}</td>
                      <td className="p-2.5 text-right font-semibold whitespace-nowrap">{it.unitPriceLkr === null ? 'On request' : formatLkr(it.unitPriceLkr * it.qty)}</td>
                    </tr>
                  ))}
                  {items.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-gray-400">
                        {ready ? 'No items — add products to build your quotation.' : 'Loading…'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-5 ml-auto max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span className="text-[#101114]">{formatLkr(totals.subtotal)}</span></div>
              {includeOnlineFee && (
                <div className="flex justify-between text-gray-500"><span>Online Order Fee (3%)</span><span className="text-[#101114]">{formatLkr(totals.onlineFee)}</span></div>
              )}
              <div className="flex justify-between border-t-2 border-[#D71920] pt-2 font-heading font-bold text-lg">
                <span>Total</span><span>{formatLkr(totals.total)}</span>
              </div>
              {totals.hasUnpriced && <p className="text-[11px] text-gray-500 text-right">+ items “On request” will be priced by RD Computers</p>}
            </div>

            <div className="mt-6 grid sm:grid-cols-2 gap-4 text-[11px] text-gray-500 leading-relaxed">
              <div>
                <p className="font-semibold text-[#101114] text-xs mb-1">Payment methods</p>
                <p>{PAYMENT_METHODS.map((m) => m.label).join(' • ')}</p>
                {customer.notes && (
                  <>
                    <p className="font-semibold text-[#101114] text-xs mt-3 mb-1">Customer notes</p>
                    <p className="whitespace-pre-line">{customer.notes}</p>
                  </>
                )}
              </div>
              <div>
                <p className="font-semibold text-[#101114] text-xs mb-1">Terms</p>
                <p>• Valid for {QUOTE_VALID_DAYS} days from the date of issue (until {formatQuoteDate(quoteValidUntil(meta.date))}), subject to stock availability.</p>
                <p>• Prices are in Sri Lankan Rupees (LKR).</p>
                <p>• Generated online by the customer — please confirm with RD Computers before purchase.</p>
                {includeOnlineFee && <p>• A 3% online order fee applies to orders placed through the website.</p>}
                <p>• Warranty as stated for each product.</p>
              </div>
            </div>
          </div>
          <div className="bg-[#101114] text-white text-[11px] px-6 sm:px-8 py-3 flex flex-wrap justify-between gap-2">
            <span>Thank you for choosing RD Computers!</span>
            <span className="text-[#FFB800]">077 393 5750 • rdcomputers.lk</span>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-3 print:hidden">
          Live preview. Need help? <Link href="/contact" className="text-[#D71920] font-semibold">Contact us</Link>.
        </p>
      </div>
    </div>
  );
}
