'use client';

import Image from 'next/image';
import Link from 'next/link';
import { X, ShoppingCart, ShieldCheck, Check } from 'lucide-react';
import { Product, formatLkr, buildWhatsAppOrderUrl, priceLabel, canOrderOnline } from '@/data/catalog';
import { StockBadge } from '@/components/StockBadge';
import { useStore } from '@/store/useStore';
import { SocialIcon } from '@/components/BrandLogo';
import { BrandLogo } from '@/components/BrandLogo';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addToCart } = useStore();
  if (!product) return null;

  const waUrl = buildWhatsAppOrderUrl(
    `Hello RD Computers, I'm interested in ${product.name} (${priceLabel(product)}).`
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
          aria-label="Close quick view"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative aspect-square bg-white p-6 border-b md:border-b-0 md:border-r border-gray-100">
          <Image src={product.image} alt={product.name} fill className="object-contain p-4" />
        </div>

        <div className="p-6 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
              {product.brand && <BrandLogo brand={product.brand} size={14} className="mr-2 align-middle" />}{product.category}
            </span>
            <h3 className="font-heading font-bold text-xl text-[#101114] mt-1">{product.name}</h3>
            <div className="flex items-baseline gap-2.5 mt-3">
              <span className={`font-heading font-bold text-[#D71920] ${product.priceLkr === null ? 'text-lg' : 'text-2xl'}`}>
                {priceLabel(product)}
              </span>
              {product.originalPriceLkr && (
                <span className="text-sm text-gray-400 line-through">
                  {formatLkr(product.originalPriceLkr)}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-600 mt-3 leading-relaxed">{product.shortSpecs}</p>

            <ul className="mt-4 space-y-1.5">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2 text-xs text-gray-700">
                  <Check className="w-3.5 h-3.5 text-emerald-600" /> {h}
                </li>
              ))}
            </ul>

            <div className="mt-4 p-2.5 rounded-lg bg-[#F4F5F7] text-xs flex items-center gap-2 text-gray-700">
              <ShieldCheck className="w-4 h-4 text-[#D71920] shrink-0" />
              <span>{product.warranty ?? 'Warranty: ask us'}</span>
                <StockBadge status={product.stockStatus} withNote />
            </div>
          </div>

          <div className="mt-5 space-y-2">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!canOrderOnline(product)}
                onClick={() => {
                  addToCart(product, 1);
                  onClose();
                }}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#101114] hover:bg-[#D71920] text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
              >
                <ShoppingCart className="w-4 h-4" />{' '}
                {product.stockStatus === 'Out of Stock' ? 'Out of Stock' : product.stockStatus === 'Pre-Order' ? 'Pre-Order' : 'Add to Cart'}
              </button>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <SocialIcon name="whatsapp" className="w-4 h-4" /> Enquire
              </a>
            </div>
            <Link
              href={`/product/${product.slug}`}
              onClick={onClose}
              className="block text-center text-xs font-semibold text-gray-600 hover:text-[#D71920] py-1"
            >
              View Full Specifications →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
