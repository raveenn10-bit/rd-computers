'use client';

import { useState } from 'react';
import { MessageCircle, ShieldAlert } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatLkr, buildWhatsAppOrderUrl } from '@/data/catalog';

export default function CheckoutPage() {
  const { cart } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');

  const subtotal = cart.reduce((s, i) => s + i.product.priceLkr * i.quantity, 0);
  const waUrl = buildWhatsAppOrderUrl(
    `Hello RD Computers, Order Request (Checkout UI):\n` +
      `Customer: ${name || 'Customer'}\nPhone: ${phone || 'N/A'}\nMethod: ${deliveryMethod}\nAddress: ${address || 'Minuwangoda Pickup'}\n\nItems:\n` +
      cart.map((c) => `• ${c.product.name} x${c.quantity} (${formatLkr(c.product.priceLkr * c.quantity)})`).join('\n') +
      `\n\nEstimated Total: ${formatLkr(subtotal)}`
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="font-heading font-bold text-3xl text-[#101114] mb-2">Checkout Demonstration</h1>
      <p className="text-sm text-gray-600 mb-6">
        Phase 01 Frontend Preview — No online payment is processed here. Submit your order summary directly via WhatsApp to confirm stock and payment.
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
        </div>

        <div className="bg-[#101114] text-white rounded-2xl p-6 space-y-4 h-fit">
          <h2 className="font-heading font-bold text-lg">Order Summary ({cart.length} items)</h2>
          <div className="space-y-2 text-xs border-y border-gray-800 py-3">
            {cart.map((c) => (
              <div key={c.product.id} className="flex justify-between gap-2">
                <span className="text-gray-300">{c.product.name} × {c.quantity}</span>
                <span className="font-semibold">{formatLkr(c.product.priceLkr * c.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between items-baseline">
            <span className="text-sm text-gray-400">Estimated Total</span>
            <span className="font-heading font-bold text-2xl text-[#FFB800]">{formatLkr(subtotal)}</span>
          </div>
          <div className="p-3 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-200 text-xs flex gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#FFB800]" />
            <span>Demo UI only — no card or payment gateway transaction is executed in Phase 01.</span>
          </div>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4" /> Send Order via WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
