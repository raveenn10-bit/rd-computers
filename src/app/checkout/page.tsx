'use client';

import { useState } from 'react';
import { Info } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { PaymentMethodLogo } from '@/components/PaymentLogos';
import { formatLkr, buildWhatsAppOrderUrl, calcOrderTotals, PAYMENT_METHODS } from '@/data/catalog';
import { SocialIcon } from '@/components/BrandLogo';
import { getPaymentUnitPrice } from '@/components/PaymentPriceTable';

export default function CheckoutPage() {
  const { cart } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');
  const [paymentMethod, setPaymentMethod] = useState<string>('cash');

  const cashSubtotal = cart.reduce((sum, item) => sum + (item.product.priceLkr ?? 0) * item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + (getPaymentUnitPrice(item.product, paymentMethod) ?? 0) * item.quantity, 0);
  const paymentAdjustment = Math.max(0, subtotal - cashSubtotal);
  const { onlineFee, total } = calcOrderTotals(subtotal);
  const paymentLabel = PAYMENT_METHODS.find((m) => m.id === paymentMethod)?.label ?? 'Cash';
  const kokoMonthly = paymentMethod === 'koko' ? Math.ceil(total / 3) : null;
  const waUrl = buildWhatsAppOrderUrl(
    `Hello RD Computers, Order Request (Checkout UI):\n` +
      `Customer: ${name || 'Customer'}\nPhone: ${phone || 'N/A'}\nMethod: ${deliveryMethod}\nPayment: ${paymentLabel}\nAddress: ${address || 'Minuwangoda Pickup'}\n\nItems:\n` +
      cart.map((c) => `• ${c.product.name}${c.product.stockStatus === 'Pre-Order' ? ' [PRE-ORDER]' : ''} x${c.quantity} (${formatLkr((getPaymentUnitPrice(c.product, paymentMethod) ?? 0) * c.quantity)})`).join('\n') +
      `\n\nCash Subtotal: ${formatLkr(cashSubtotal)}\n${paymentAdjustment ? `${paymentLabel} price adjustment: ${formatLkr(paymentAdjustment)}\n` : ''}Online Order Fee (3%): ${formatLkr(onlineFee)}\nEstimated Total: ${formatLkr(total)}${kokoMonthly ? `\nKOKO: 3 x ${formatLkr(kokoMonthly)}` : ''}`
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="font-heading font-bold text-3xl text-[#101114] mb-2">Checkout</h1>
      <p className="text-sm text-gray-600 mb-6">
        Choose your delivery and payment method, then send your order via WhatsApp. Our team will confirm stock and payment details.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
          <h2 className="font-heading font-bold text-lg">Customer & Delivery Details</h2>
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm"
          />
          <input
            type="tel"
            placeholder="Phone / WhatsApp Number (e.g. 077 123 4567)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm"
          />
          <select
            value={deliveryMethod}
            onChange={(e) => setDeliveryMethod(e.target.value)}
            className="w-full h-11 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm"
          >
            <option value="pickup">In-Store Pickup — Minuwangoda</option>
            <option value="courier">Islandwide Courier Delivery</option>
          </select>
          <textarea
            rows={3}
            placeholder="Delivery Address (if courier selected)"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full p-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm"
          />

          <h2 className="font-heading font-bold text-lg pt-2">Payment Method</h2>
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Payment method">
            {PAYMENT_METHODS.map((m) => (
              <label
                key={m.id}
                className={`cursor-pointer rounded-xl border p-3 transition ${
                  paymentMethod === m.id ? 'border-[#D71920] bg-red-50 ring-1 ring-[#D71920]' : 'border-gray-200 bg-[#F4F5F7] hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={m.id}
                  checked={paymentMethod === m.id}
                  onChange={() => setPaymentMethod(m.id)}
                  className="sr-only"
                />
                <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                  <span className="font-semibold text-sm text-[#101114]">{m.label}</span>
                  <PaymentMethodLogo id={m.id} />
                </span>
                <span className="block text-[11px] text-gray-500 mt-0.5 leading-snug">{m.note}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-[#101114] text-white rounded-2xl p-6 space-y-4 h-fit">
          <h2 className="font-heading font-bold text-lg">Order Summary ({cart.length} items)</h2>
          <div className="space-y-2 text-xs border-y border-gray-800 py-3">
            {cart.map((c) => (
              <div key={c.product.id} className="flex justify-between gap-2">
                <span className="text-gray-300">
                  {c.product.name} × {c.quantity}
                  {c.product.stockStatus === 'Pre-Order' && <span className="ml-1.5 text-sky-300 text-[11px] font-semibold">Pre-Order · within 1 day</span>}
                </span>
                <span className="font-semibold">{formatLkr((getPaymentUnitPrice(c.product, paymentMethod) ?? 0) * c.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between"><span className="text-gray-400">Cash subtotal</span><span>{formatLkr(cashSubtotal)}</span></div>
            {paymentAdjustment > 0 && <div className="flex justify-between"><span className="text-gray-400">{paymentLabel} price adjustment</span><span>{formatLkr(paymentAdjustment)}</span></div>}
            <div className="flex justify-between"><span className="text-gray-400">Online Order Fee (3%)</span><span>{formatLkr(onlineFee)}</span></div>
            <div className="flex justify-between"><span className="text-gray-400">Payment</span><span>{paymentLabel}</span></div>
          </div>
          <div className="flex justify-between items-baseline border-t border-gray-800 pt-3">
            <span className="text-sm text-gray-400">Estimated Total</span>
            <span className="font-heading font-bold text-2xl text-[#FFB800]">{formatLkr(total)}</span>
          </div>
          {kokoMonthly && (
            <div className="rounded-xl border border-[#F5C542]/40 bg-[#F5C542]/10 px-4 py-3 flex items-center justify-between">
              <span className="text-xs font-bold text-[#F5C542]">KOKO · 3 monthly payments</span>
              <span className="font-heading text-lg font-extrabold text-white">3 × {formatLkr(kokoMonthly)}</span>
            </div>
          )}
          <div className="p-3 rounded-lg bg-white/5 border border-white/10 text-gray-300 text-xs flex gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#FFB800]" />
            <span>A 3% online order fee applies to all orders placed through the website. Final price is confirmed by our team on WhatsApp.</span>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <SocialIcon name="whatsapp" className="w-4 h-4" /> Send Order via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
