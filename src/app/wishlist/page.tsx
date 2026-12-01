'use client';

import Link from 'next/link';
import { useLiveProducts } from '@/components/LiveCatalogProvider';
import { useStore } from '@/store/useStore';
import { ProductCard } from '@/components/ProductCard';

export default function WishlistPage() {
  const { wishlist } = useStore();
  const products = useLiveProducts();
  const items = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="font-heading font-bold text-3xl text-[#101114] mb-6">Your Wishlist</h1>
      {items.length === 0 ? (
        <div className="bg-[#F4F5F7] rounded-2xl p-10 text-center">
          <p className="text-gray-600 mb-4">You haven&apos;t saved any items to your wishlist yet.</p>
          <Link href="/shop" className="inline-flex px-6 py-3 rounded-xl bg-[#D71920] text-white font-semibold text-sm">
            Explore Store
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
