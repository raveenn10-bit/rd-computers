'use client';

import { useState } from 'react';
import { Banknote, Copy, CreditCard, Info, Landmark, ShieldCheck } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { PaymentMethodLogo } from '@/components/PaymentLogos';
import { formatLkr, buildWhatsAppOrderUrl, calcOrderTotals, CARD_FEE_PERCENT, PAYMENT_METHODS } from '@/data/catalog';
import { SocialIcon } from '@/components/BrandLogo';
import { getPaymentUnitPrice } from '@/components/PaymentPriceTable';
import { SITE } from '@/data/site';

const safePaymentUrl = (value: string) => /^https:\/\//i.test(value.trim()) ? value.trim() : '';

export default function CheckoutPage() {
  const { cart } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');
  const [paymentMethod, setPaymentMethod] = useState<string>('cash');
  const [cashPlan, setCashPlan] = useState<'full' | 'advance'>('full');
  const [copied, setCopied] = useState(false);

  const settings = SITE.paymentSettings;
  const advancePercent = Math.max(1, Math.min(100, settings.cashAdvancePercent || 20));
  const cashSubtotal = cart.reduce((sum, item) => sum + (item.product.priceLkr ?? 0) * item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + (getPaymentUnitPrice(item.product, paymentMethod) ?? 0) * item.quantity, 0);
  const paymentAdjustment = Math.max(0, subtotal - cashSubtotal);
  // 3% card fee only on card payments, and only on items without their own card price / card adjustment.
  const cardFeeBase = paymentMethod === 'card'
    ? cart.reduce((sum, item) => {
        const cash = item.product.priceLkr ?? 0;
        const unit = getPaymentUnitPrice(item.product, 'card') ?? 0;
        return unit === cash ? sum + cash * item.quantity : sum;
      }, 0)
    : 0;
  const { onlineFee } = calcOrderTotals(cardFeeBase, paymentMethod);
  const total = subtotal + onlineFee;
  const paymentLabel = PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label ?? 'Cash';
  const kokoMonthly = paymentMethod === 'koko' ? Math.ceil(total / 3) : null;
  const advanceAmount = Math.ceil(total * advancePercent / 100);
  const balanceAmount = total - advanceAmount;
  const payableNow = paymentMethod === 'cash' && cashPlan === 'advance' ? advanceAmount : total;
  const bankReady = Boolean(settings.bankName && settings.bankAccountNumber);
  const bankText = [settings.bankName, settings.bankBranch, settings.bankAccountName, settings.bankAccountNumber].filter(Boolean).join('\n');
  const cardUrl = safePaymentUrl(settings.cardPaymentUrl);
  const kokoUrl = safePaymentUrl(settings.kokoPaymentUrl);

  const waUrl = buildWhatsAppOrderUrl(
    `Hello RD Computers, Order Request:\n` +
      `Customer: ${name || 'Customer'}\nPhone: ${phone || 'N/A'}\nDelivery: ${deliveryMethod}\nPayment: ${paymentLabel}${paymentMethod === 'cash' ? ` (${cashPlan === 'advance' ? `${advancePercent}% advance` : 'full cash'})` : ''}\nAddress: ${address || 'Minuwangoda Pickup'}\n\nItems:\n` +
      cart.map((c) => `• ${c.product.name}${c.product.stockStatus === 'Pre-Order' ? ' [PRE-ORDER]' : ''} x${c.quantity} (${formatLkr((getPaymentUnitPrice(c.product, paymentMethod) ?? 0) * c.quantity)})`).join('\n') +
      `\n\nCash Subtotal: ${formatLkr(cashSubtotal)}\n${paymentAdjustment ? `${paymentLabel} adjustment: ${formatLkr(paymentAdjustment)}\n` : ''}${onlineFee > 0 ? `Card Payment Fee (${CARD_FEE_PERCENT}%): ${formatLkr(onlineFee)}\n` : ''}Order Total: ${formatLkr(total)}${paymentMethod === 'cash' && cashPlan === 'advance' ? `\nAdvance Payable: ${formatLkr(advanceAmount)}\nBalance: ${formatLkr(balanceAmount)}` : ''}${kokoMonthly ? `\nKOKO: 3 x ${formatLkr(kokoMonthly)}` : ''}`
  );

  const copyBankDetails = async () => {
    if (!bankText) return;
    await navigator.clipboard.writeText(bankText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 sm:py-10">
      <h1 className="font-heading font-bold text-3xl text-[#101114] mb-2">Secure Checkout</h1>
      <p className="text-base text-gray-600 mb-6">Choose how you want to pay. The instructions and final action update automatically.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <h2 className="font-heading font-bold text-lg">Customer & Delivery Details</h2>
          <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)}
            className="w-full h-12 px-3 rounded-xl bg-[#F4F5F7] border border-gray-200 text-base focus:outline-none focus:border-[#D71920]" />
          <input type="tel" placeholder="Phone / WhatsApp Number" value={phone} onChange={(e) => setPhone(e.target.value)}
            className="w-full h-12 px-3 rounded-xl bg-[#F4F5F7] border border-gray-200 text-base focus:outline-none focus:border-[#D71920]" />
          <select value={deliveryMethod} onChange={(e) => setDeliveryMethod(e.target.value)}
            className="w-full h-12 px-3 rounded-xl bg-[#F4F5F7] border border-gray-200 text-base">
            <option value="pickup">In-Store Pickup — Minuwangoda</option>
            <option value="courier">Islandwide Courier Delivery</option>
          </select>
          <textarea rows={3} placeholder="Delivery Address (if courier selected)" value={address} onChange={(e) => setAddress(e.target.value)}
            className="w-full p-3 rounded-xl bg-[#F4F5F7] border border-gray-200 text-base focus:outline-none focus:border-[#D71920]" />

          <h2 className="font-heading font-bold text-lg pt-2">Payment Method</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Payment method">
            {PAYMENT_METHODS.map((m) => (
              <label key={m.id} className={`cursor-pointer rounded-xl border p-3.5 transition ${paymentMethod === m.id ? 'border-[#D71920] bg-red-50 ring-1 ring-[#D71920]' : 'border-gray-200 bg-[#F4F5F7] hover:border-gray-300'}`}>
                <input type="radio" name="payment" value={m.id} checked={paymentMethod === m.id}
                  onChange={() => setPaymentMethod(m.id)} className="sr-only" />
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-base text-[#101114]">{m.label}</span>
                  <PaymentMethodLogo id={m.id} />
                </span>
                <span className="block text-sm text-gray-500 mt-1 leading-snug">{m.note}</span>
              </label>
            ))}
          </div>

          {paymentMethod === 'cash' && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-center gap-2 font-bold text-emerald-900"><Banknote className="w-5 h-5" /> Cash payment option</div>
              <div className="mt-3 grid gap-2">
                <label className={`cursor-pointer rounded-xl border p-3 ${cashPlan === 'full' ? 'border-emerald-600 bg-white' : 'border-emerald-100'}`}>
                  <input type="radio" className="mr-2" checked={cashPlan === 'full'} onChange={() => setCashPlan('full')} />
                  <span className="font-semibold">Full cash payment</span>
                  <span className="block pl-6 text-sm text-gray-600">Pay at the store or on delivery after confirmation.</span>
                </label>
                <label className={`cursor-pointer rounded-xl border p-3 ${cashPlan === 'advance' ? 'border-emerald-600 bg-white' : 'border-emerald-100'}`}>
                  <input type="radio" className="mr-2" checked={cashPlan === 'advance'} onChange={() => setCashPlan('advance')} />
                  <span className="font-semibold">Reserve with {advancePercent}% advance</span>
                  <span className="block pl-6 text-sm text-gray-600">Pay {formatLkr(advanceAmount)} now · Balance {formatLkr(balanceAmount)}</span>
                </label>
              </div>
            </div>
          )}

          {paymentMethod === 'bank' && (
            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-bold text-sky-950"><Landmark className="w-5 h-5" /> Bank transfer details</div>
                {bankReady && <button type="button" onClick={copyBankDetails} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-sm font-bold text-sky-900 border border-sky-200"><Copy className="w-4 h-4" /> {copied ? 'Copied' : 'Copy'}</button>}
              </div>
              {bankReady ? (
                <dl className="mt-3 grid grid-cols-[120px_1fr] gap-y-2 text-sm">
                  <dt className="text-gray-500">Bank</dt><dd className="font-semibold">{settings.bankName}</dd>
                  <dt className="text-gray-500">Branch</dt><dd className="font-semibold">{settings.bankBranch || '—'}</dd>
                  <dt className="text-gray-500">Account name</dt><dd className="font-semibold">{settings.bankAccountName}</dd>
                  <dt className="text-gray-500">Account number</dt><dd className="font-bold text-base">{settings.bankAccountNumber}</dd>
                </dl>
              ) : <p className="mt-2 text-sm text-sky-900">Bank details will appear here after they are added in Admin → Payments.</p>}
            </div>
          )}

          {paymentMethod === 'card' && (
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-950">
              <div className="flex items-center gap-2 font-bold text-base"><CreditCard className="w-5 h-5" /> Secure card payment</div>
              <p className="mt-1">{cardUrl ? 'Continue to the connected secure payment gateway after reviewing the order.' : 'The card gateway is being connected. Confirm the order via WhatsApp for the current card-payment instructions.'}</p>
            </div>
          )}

          {paymentMethod === 'koko' && kokoMonthly && (
            <div className="rounded-2xl border border-[#F5C542]/60 bg-[#fff8e1] p-4">
              <p className="font-bold text-[#101114]">KOKO · Buy now, pay in 3</p>
              <p className="mt-1 font-heading text-xl font-extrabold text-[#D71920]">3 × {formatLkr(kokoMonthly)}</p>
            </div>
          )}
        </div>

        <div className="bg-[#101114] text-white rounded-2xl p-5 sm:p-6 space-y-4 h-fit md:sticky md:top-36">
          <h2 className="font-heading font-bold text-lg">Order Summary ({cart.length} items)</h2>
          <div className="space-y-3 text-sm border-y border-gray-800 py-4">
            {cart.map((c) => (
              <div key={c.product.id} className="flex justify-between gap-3">
                <span className="text-gray-300">{c.product.name} × {c.quantity}</span>
                <span className="font-semibold whitespace-nowrap">{formatLkr((getPaymentUnitPrice(c.product, paymentMethod) ?? 0) * c.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 text-base">
            <div className="flex justify-between"><span className="text-gray-400">Cash subtotal</span><span>{formatLkr(cashSubtotal)}</span></div>
            {paymentAdjustment > 0 && <div className="flex justify-between"><span className="text-gray-400">{paymentLabel} adjustment</span><span>{formatLkr(paymentAdjustment)}</span></div>}
            {onlineFee > 0 && <div className="flex justify-between"><span className="text-gray-400">Card payment fee ({CARD_FEE_PERCENT}%)</span><span>{formatLkr(onlineFee)}</span></div>}
            <div className="flex justify-between"><span className="text-gray-400">Payment</span><span>{paymentLabel}</span></div>
          </div>
          <div className="flex justify-between items-baseline border-t border-gray-800 pt-4">
            <span className="text-base text-gray-400">Order Total</span>
            <span className="font-heading font-bold text-2xl text-[#FFB800]">{formatLkr(total)}</span>
          </div>
          {paymentMethod === 'cash' && cashPlan === 'advance' && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
              <div className="flex justify-between text-sm"><span className="text-emerald-200">Advance payable now</span><strong>{formatLkr(payableNow)}</strong></div>
              <div className="mt-1 flex justify-between text-sm"><span className="text-gray-400">Balance</span><span>{formatLkr(balanceAmount)}</span></div>
            </div>
          )}
          <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-gray-300 text-sm flex gap-2">
            <ShieldCheck className="w-5 h-5 shrink-0 text-[#FFB800]" />
            <span>Stock and final payment details are confirmed before processing your order.</span>
          </div>

          {paymentMethod === 'card' && cardUrl ? (
            <a href={cardUrl} className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-base flex items-center justify-center gap-2">
              <CreditCard className="w-5 h-5" /> Continue to Card Payment
            </a>
          ) : paymentMethod === 'koko' && kokoUrl ? (
            <a href={kokoUrl} className="w-full py-3.5 rounded-xl bg-[#F5C542] hover:bg-[#e8b82e] text-[#101114] font-bold text-base flex items-center justify-center">
              Continue with KOKO
            </a>
          ) : (
            <a href={waUrl} target="_blank" rel="noopener noreferrer"
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base flex items-center justify-center gap-2">
              <SocialIcon name="whatsapp" className="w-5 h-5" />
              {paymentMethod === 'bank' ? 'Confirm Bank Transfer' : paymentMethod === 'cash' && cashPlan === 'advance' ? 'Request Advance Payment Details' : paymentMethod === 'cash' ? 'Confirm Cash Order' : paymentMethod === 'card' ? 'Confirm Card Order' : 'Confirm KOKO Order'}
            </a>
          )}
          {(paymentMethod === 'card' && !cardUrl) || (paymentMethod === 'koko' && !kokoUrl) ? (
            <p className="text-center text-sm text-gray-400">Online gateway integration is pending. No card details are collected on this website yet.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
