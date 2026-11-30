'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Trash2, ArrowRight, FileText } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { formatLkr, buildWhatsAppOrderUrl, calcOrderTotals } from '@/data/catalog';
import { SocialIcon } from '@/components/BrandLogo';

export default function CartPage() {
  const { cart, updateQty, removeFromCart, clearCart } = useStore();
  const subtotal = cart.reduce((sum, item) => sum + (item.product.priceLkr ?? 0) * item.quantity, 0);
  const { onlineFee, total } = calcOrderTotals(subtotal);

  const waOrderUrl = buildWhatsAppOrderUrl(
    `Hello RD Computers Minuwangoda, I would like to place an order:\n\n` +
      cart.map((c) => `• ${c.product.name}${c.product.stockStatus === 'Pre-Order' ? ' [PRE-ORDER]' : ''} x${c.quantity} — ${formatLkr((c.product.priceLkr ?? 0) * c.quantity)}`).join('\n') +
      `\n\nSubtotal: ${formatLkr(subtotal)}\nOnline Order Fee (3%): ${formatLkr(onlineFee)}\nEstimated Total: ${formatLkr(total)}\nPlease confirm stock and payment/delivery options.`
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="font-heading font-bold text-3xl text-[#101114] mb-6">Shopping Cart</h1>

      {cart.length === 0 ? (
        <div className="bg-[#F4F5F7] rounded-2xl p-10 text-center">
          <p className="text-gray-600 mb-4">Your shopping cart is currently empty.</p>
          <Link href="/shop" className="inline-flex px-6 py-3 rounded-xl bg-[#D71920] text-white font-semibold text-sm">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map(({ product, quantity }) => (
              <div key={product.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center gap-4">
                <div className="relative w-20 h-20 bg-white rounded-lg border border-gray-100 shrink-0">
                  <Image src={product.image} alt={product.name} fill className="object-contain p-1" />
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/product/${product.slug}`} className="font-heading font-bold text-sm text-[#101114] hover:text-[#D71920]">
                    {product.name}
                  </Link>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {formatLkr((product.priceLkr ?? 0))} each
                    {product.stockStatus === 'Pre-Order' && <span className="ml-2 font-semibold text-sky-600">Pre-Order · arranged within 1 day</span>}
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex items-center border border-gray-300 rounded-md h-8 text-xs">
                      <button type="button" onClick={() => updateQty(product.id, quantity - 1)} className="px-2.5">-</button>
                      <span className="px-2 font-semibold">{quantity}</span>
                      <button type="button" onClick={() => updateQty(product.id, quantity + 1)} className="px-2.5">+</button>
                    </div>
                    <button type="button" onClick={() => removeFromCart(product.id)} className="text-xs text-red-600 flex items-center gap-1">
                      <Trash2 className="w-3.5 h-3.5" /> Remove
                    </button>
                  </div>
                </div>
                <div className="font-heading font-bold text-sm text-[#D71920]">
                  {formatLkr((product.priceLkr ?? 0) * quantity)}
                </div>
              </div>
            ))}
            <button type="button" onClick={clearCart} className="text-xs text-gray-500 hover:text-[#D71920]">
              Clear entire cart
            </button>
          </div>

          <div className="bg-[#101114] text-white rounded-2xl p-6 h-fit">
            <h2 className="font-heading font-bold text-lg mb-4">Order Summary</h2>
            <div className="flex justify-between text-sm py-2 border-b border-gray-800">
              <span className="text-gray-400">Subtotal</span>
              <span className="font-bold">{formatLkr(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm py-2 border-b border-gray-800">
              <span className="text-gray-400">Online Order Fee (3%)</span>
              <span className="font-bold">{formatLkr(onlineFee)}</span>
            </div>
            <div className="flex justify-between text-base py-4">
              <span className="font-semibold">Estimated Total</span>
              <span className="font-heading font-bold text-xl text-[#FFB800]">{formatLkr(total)}</span>
            </div>
            <div className="space-y-2.5">
              <a
                href={waOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                <SocialIcon name="whatsapp" className="w-4 h-4" /> Order via WhatsApp
              </a>
              <Link
                href="/checkout"
                className="w-full py-3 rounded-xl bg-[#D71920] hover:bg-[#B01218] text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services?tab=quotation"
                className="w-full py-3 rounded-xl border border-white/25 hover:bg-white/10 text-white font-semibold text-sm flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" /> Get Quotation (PDF)
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
