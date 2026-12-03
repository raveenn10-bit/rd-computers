'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingCart, Heart, FileText, Zap } from 'lucide-react';
import { Product, canOrderOnline } from '@/data/catalog';
import { useStore } from '@/store/useStore';
import { SocialIcon } from '@/components/BrandLogo';

export function ProductDetailActions({ product, waUrl }: { product: Product; waUrl: string }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const wishlisted = wishlist.includes(product.id);
  const buyNow = () => {
    addToCart(product, qty);
    router.push('/checkout');
  };

  return (
    <div className="space-y-3">
      {product.priceLkr === null && (
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-12 rounded-lg bg-[#D71920] hover:bg-[#B01218] text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
        >
          <SocialIcon name="whatsapp" className="w-4 h-4" /> Call / WhatsApp for Price
        </a>
      )}
      {product.stockStatus === 'Pre-Order' && (
        <p className="rounded-lg bg-sky-50 border border-sky-100 text-sky-800 text-xs px-3 py-2">
          <strong>Pre-Order:</strong> not on the shelf right now — we can arrange it within 1 day.
        </p>
      )}
      {product.stockStatus === 'Out of Stock' && (
        <p className="rounded-lg bg-gray-100 border border-gray-200 text-gray-600 text-xs px-3 py-2">
          <strong>Out of stock.</strong> Message us on WhatsApp and we&apos;ll tell you when it&apos;s back or suggest an alternative.
        </p>
      )}
      <div className={`items-center gap-3 ${canOrderOnline(product) ? 'flex' : 'hidden'}`}>
        <div className="flex items-center border border-gray-300 rounded-lg h-11">
          <button type="button" onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 text-lg">-</button>
          <span className="px-3 font-semibold text-sm">{qty}</span>
          <button type="button" onClick={() => setQty(qty + 1)} className="px-3 text-lg">+</button>
        </div>
        <button
          type="button"
          onClick={() => addToCart(product, qty)}
          className="flex-1 h-11 rounded-lg bg-[#101114] hover:bg-[#D71920] text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
        >
          <ShoppingCart className="w-4 h-4" /> {product.stockStatus === 'Pre-Order' ? 'Pre-Order Now' : 'Add to Cart'}
        </button>
        <button
          type="button"
          onClick={() => { addToCart(product, qty); window.location.href = '/checkout'; }}
          className="flex-1 h-11 rounded-lg bg-[#D71920] hover:bg-[#B01218] text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
        >
          Buy Now
        </button>
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className={`h-11 px-4 rounded-lg border flex items-center justify-center ${
            wishlisted ? 'bg-[#D71920] text-white border-[#D71920]' : 'border-gray-300 text-gray-700'
          }`}
          aria-label="Toggle wishlist"
        >
          <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>
      {canOrderOnline(product) && (
        <button
          type="button"
          onClick={buyNow}
          className="w-full h-12 rounded-xl bg-[#D71920] hover:bg-[#B01218] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-red-600/15 transition"
        >
          <Zap className="w-4 h-4" fill="currentColor" /> Buy Now
        </button>
      )}
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`${product.priceLkr === null ? 'hidden' : 'flex'} w-full h-11 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm items-center justify-center gap-2 transition`}
      >
        <SocialIcon name="whatsapp" className="w-4 h-4" /> Order / Enquire via WhatsApp
      </a>
      <Link
        href={`/services?tab=quotation&product=${product.slug}&qty=${qty}`}
        className="w-full h-11 rounded-lg border border-gray-300 hover:border-[#D71920] hover:text-[#D71920] text-[#101114] font-semibold text-sm flex items-center justify-center gap-2 transition"
      >
        <FileText className="w-4 h-4" /> Get Quotation (PDF)
      </Link>
    </div>
  );
}
