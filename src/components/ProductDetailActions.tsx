'use client';

import { useState } from 'react';
import { ShoppingCart, Heart, MessageCircle } from 'lucide-react';
import { Product } from '@/data/catalog';
import { useStore } from '@/store/useStore';

export function ProductDetailActions({ product, waUrl }: { product: Product; waUrl: string }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [qty, setQty] = useState(1);
  const wishlisted = wishlist.includes(product.id);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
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
          <ShoppingCart className="w-4 h-4" /> Add to Cart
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
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full h-11 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
      >
        <MessageCircle className="w-4 h-4" /> Order / Enquire via WhatsApp
      </a>
    </div>
  );
}
