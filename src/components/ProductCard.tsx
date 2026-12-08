'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Eye, ShoppingCart, ArrowLeftRight } from 'lucide-react';
import { Product, formatLkr, buildWhatsAppOrderUrl, priceLabel, isOnSale } from '@/data/catalog';
import { useStore } from '@/store/useStore';
import { StockBadge } from '@/components/StockBadge';
import { SocialIcon } from '@/components/BrandLogo';
import { BrandLogo } from '@/components/BrandLogo';
import { getKokoPricing } from '@/components/PaymentPriceTable';

interface ProductCardProps {
  product: Product;
  onQuickView?: (product: Product) => void;
}

export function ProductCard({ product, onQuickView }: ProductCardProps) {
  const { addToCart, toggleWishlist, wishlist, toggleCompare, compareIds } = useStore();
  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const [imageSrc, setImageSrc] = useState(product.image || '/images/rd-logo-stacked.webp');

  useEffect(() => {
    setImageSrc(product.image || '/images/rd-logo-stacked.webp');
  }, [product.image]);

  const waUrl = buildWhatsAppOrderUrl(
    `Hello RD Computers, I would like to enquire about:\n• ${product.name}\n• ${product.priceLkr === null ? 'Please send the price' : `Listed Price: ${formatLkr(product.priceLkr)}`}\nPlease confirm availability.`
  );

  const festive = !!product.isChristmasOffer || isOnSale(product);
  const koko = getKokoPricing(product);
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${(px - 0.5) * 5}deg`);
    el.style.setProperty('--rx', `${(0.5 - py) * 5}deg`);
    el.style.setProperty('--mx', `${px * 100}%`);
    el.style.setProperty('--my', `${py * 100}%`);
  };
  const untilt = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div className="h-full">
    <div
      className={`group relative h-full bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-[#D71920]/40 hover:shadow-[0_18px_40px_-18px_rgba(16,17,20,0.35)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] flex flex-col ${
        festive ? 'xmas-card' : 'hover:-translate-y-1'
      }`}
      onPointerMove={festive ? tilt : undefined}
      onPointerLeave={festive ? untilt : undefined}
    >
      <div className="relative aspect-square bg-white p-4 overflow-hidden border-b border-gray-100">
        <Link href={`/product/${product.slug}`} className="block w-full h-full relative">
          <Image
            src={imageSrc}
            onError={() => setImageSrc('/images/rd-logo-stacked.webp')}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-contain group-hover:scale-[1.07] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </Link>

        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1">
          {product.discountPercent && (
            <span className="px-2 py-0.5 rounded bg-[#D71920] text-white text-[10px] font-bold">
              -{product.discountPercent}% OFF
            </span>
          )}
          {product.isChristmasOffer && (
            <span className="xmas-badge px-2 py-0.5 rounded bg-gradient-to-r from-[#F5C542] via-[#FFE08A] to-[#E8A317] text-[#101114] text-[10px] font-bold shadow-sm">
              XMAS OFFER
            </span>
          )}
        </div>

        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label="Toggle wishlist"
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${
              isWishlisted ? 'bg-[#D71920] text-white border-[#D71920]' : 'bg-white text-gray-600 border-gray-200 hover:text-[#D71920]'
            }`}
          >
            <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label="Quick view"
              className="w-8 h-8 rounded-full bg-white text-gray-600 border border-gray-200 hover:text-[#101114] flex items-center justify-center transition"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label="Compare product"
            className={`w-8 h-8 rounded-full border flex items-center justify-center transition ${
              isCompared ? 'bg-[#101114] text-white border-[#101114]' : 'bg-white text-gray-600 border-gray-200 hover:text-[#101114]'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[11px] text-gray-500 mb-1">
            <span className="font-semibold uppercase tracking-wider">
              {product.brand && <BrandLogo brand={product.brand} size={12} className="align-middle" />}
              {product.condition === 'Used' && <span className="ml-1.5 px-1.5 py-px rounded bg-amber-100 text-amber-700 normal-case tracking-normal">Used</span>}
            </span>
            <StockBadge status={product.stockStatus} compact />
          </div>
          <Link href={`/product/${product.slug}`} className="font-heading font-bold text-sm text-[#101114] hover:text-[#D71920] line-clamp-1" title={product.name}>
            {product.name}
          </Link>
          {product.keySpecs.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1" aria-label="Key specifications">
              {product.keySpecs.slice(0, 3).map((k) => (
                <li key={k} className="px-1.5 py-0.5 rounded-md bg-[#F4F5F7] border border-gray-100 text-[10px] font-semibold text-gray-600 leading-tight">
                  {k}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-2.5">
            <span className={`price-tag font-heading font-bold text-[#D71920] ${product.priceLkr === null ? 'text-sm' : 'text-base whitespace-nowrap'}`}>
              {priceLabel(product)}
            </span>
            {product.originalPriceLkr && (
              <span className="text-xs text-gray-400 line-through whitespace-nowrap">
                {formatLkr(product.originalPriceLkr)}
              </span>
            )}
          </div>
          {koko && (
            <div className="mb-2.5 flex items-center justify-between rounded-lg bg-[#fff8e1] px-2.5 py-1.5 text-[10px]">
              <span className="font-bold text-[#101114]">KOKO · 3 months</span>
              <span className="font-extrabold text-[#D71920]">3 × {formatLkr(koko.monthly)}</span>
            </div>
          )}
          <div className="grid grid-cols-5 gap-1.5">
            {product.priceLkr !== null && product.stockStatus === 'Out of Stock' ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-4 py-2 px-2.5 rounded-lg bg-gray-200 text-gray-600 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-gray-300 transition"
              >
                Out of Stock · Ask
              </a>
            ) : product.priceLkr === null ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-4 py-2 px-2.5 rounded-lg bg-[#101114] hover:bg-[#D71920] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <SocialIcon name="whatsapp" className="w-3.5 h-3.5" /> Get Price
              </a>
            ) : (
              <button
                type="button"
                onClick={() => addToCart(product, 1)}
                data-sparkle={festive ? '' : undefined}
                className="col-span-4 py-2 px-2.5 rounded-lg bg-[#101114] hover:bg-[#D71920] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition"
              >
                <ShoppingCart className="w-3.5 h-3.5" /> {product.stockStatus === 'Pre-Order' ? 'Pre-Order' : 'Add to Cart'}
              </button>
            )}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp enquiry"
              className="col-span-1 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition"
            >
              <SocialIcon name="whatsapp" className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}
