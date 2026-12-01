import Image from 'next/image';
import { FileText } from 'lucide-react';
import { BUSINESS_INFO, PAYMENT_METHODS, formatLkr } from '@/data/catalog';
import { type Quote, QUOTE_VALID_DAYS, formatQuoteDate, quoteTotals, quoteValidUntil, SHOP_TERMS } from '@/lib/quotation';

/** Branded quotation sheet — live preview on /quotation and the shared view on /q/[data]. */
export function QuoteSheet({ quote, emptyText = 'No items — add products to build your quotation.' }: { quote: Quote; emptyText?: string }) {
  const totals = quoteTotals(quote.items, quote.includeOnlineFee);
  return (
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
                <dd className="font-bold text-right">{quote.number}</dd>
                <dt className="text-gray-500">Date</dt>
                <dd className="font-bold text-right">{formatQuoteDate(quote.date)}</dd>
                <dt className="text-gray-500">Valid Until</dt>
                <dd className="font-bold text-right text-[#D71920]">{formatQuoteDate(quoteValidUntil(quote.date))}</dd>
              </dl>
            </div>

            <div className="mt-5 rounded-xl bg-[#F6F7F9] p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#D71920]">Prepared for</p>
              <p className="font-semibold text-[#101114] mt-1">{quote.customer.name || 'Your name'}</p>
              <p className="text-xs text-gray-500 mt-0.5">
                {[quote.customer.company, quote.customer.phone, quote.customer.email].filter(Boolean).join(' • ') || 'Phone • Email'}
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
                  {quote.items.map((it, i) => (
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
                  {quote.items.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-gray-400">
                        {emptyText}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-5 ml-auto max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-500"><span>Subtotal</span><span className="text-[#101114]">{formatLkr(totals.subtotal)}</span></div>
              {quote.includeOnlineFee && (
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
                {quote.customer.notes && (
                  <>
                    <p className="font-semibold text-[#101114] text-xs mt-3 mb-1">Customer notes</p>
                    <p className="whitespace-pre-line">{quote.customer.notes}</p>
                  </>
                )}
              </div>
              <div>
                <p className="font-semibold text-[#101114] text-xs mb-1">Terms</p>
                <p>• Valid for {QUOTE_VALID_DAYS} days from the date of issue (until {formatQuoteDate(quoteValidUntil(quote.date))}), subject to stock availability.</p>
                <p>• Prices are in Sri Lankan Rupees (LKR).</p>
                <p>• Generated online by the customer — please confirm with RD Computers before purchase.</p>
                {quote.includeOnlineFee && <p>• A 3% online order fee applies to orders placed through the website.</p>}
              </div>
              <div className="sm:col-span-2">
                <p className="font-semibold text-[#101114] text-xs mb-1">Terms &amp; Conditions</p>
                {SHOP_TERMS.map((t) => <p key={t}>• {t}</p>)}
              </div>
            </div>
          </div>
          <div className="bg-[#101114] text-white text-[11px] px-6 sm:px-8 py-3 flex flex-wrap justify-between gap-2">
            <span>Thank you for choosing RD Computers!</span>
            <span className="text-[#FFB800]">077 393 5750 • rdcomputers.lk</span>
          </div>
        </div>
  );
}
