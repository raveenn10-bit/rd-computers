'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { BRANDS, CATEGORIES, PRODUCTS, Product, formatLkr } from '@/data/catalog';
import { ProductCard } from '@/components/ProductCard';
import { QuickViewModal } from '@/components/QuickViewModal';

interface CatalogBrowserProps {
  subcategories?: { slug: string; name: string }[];
  title: string;
  subtitle?: string;
  initialCategory?: string;
  initialQuery?: string;
  onlyChristmas?: boolean;
}

export function CatalogBrowser({
  title,
  subtitle,
  initialCategory = 'all',
  initialQuery = '',
  onlyChristmas = false,
  subcategories = [],
}: CatalogBrowserProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [maxPrice, setMaxPrice] = useState(700000);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [searchText, setSearchText] = useState(initialQuery);
  const [quickView, setQuickView] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    let list = [...PRODUCTS];
    if (onlyChristmas) {
      list = list.filter((p) => p.isChristmasOffer);
    }
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.categorySlugs.includes(selectedCategory));
    }
    if (selectedBrand !== 'all') {
      list = list.filter((p) => p.brand.toLowerCase() === selectedBrand.toLowerCase());
    }
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      list = list.filter((p) =>
        `${p.name} ${p.brand} ${p.category} ${p.shortSpecs}`.toLowerCase().includes(q)
      );
    }
    list = list.filter((p) => p.priceLkr <= maxPrice);

    if (sortBy === 'price-asc') list.sort((a, b) => a.priceLkr - b.priceLkr);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.priceLkr - a.priceLkr);
    return list;
  }, [onlyChristmas, selectedCategory, selectedBrand, maxPrice, sortBy, searchText]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="font-heading font-bold text-3xl text-[#101114]">{title}</h1>
        {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
        {subcategories.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {subcategories.map((sc) => (
              <Link key={sc.slug} href={`/category/${sc.slug}`} className="px-3.5 py-1.5 rounded-full border border-gray-200 bg-white text-xs font-semibold text-[#101114] hover:border-[#D71920] hover:text-[#D71920]">
                {sc.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside className="bg-[#F4F5F7] rounded-2xl p-5 border border-gray-200 h-fit space-y-5">
          <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#101114]">
            <SlidersHorizontal className="w-4 h-4 text-[#D71920]" /> Filter Products
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Keyword</label>
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter by name or spec..."
              className="w-full h-9 px-3 rounded-lg bg-white border border-gray-200 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-white border border-gray-200 text-xs"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Brand</label>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-white border border-gray-200 text-xs"
            >
              <option value="all">All Brands</option>
              {BRANDS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-gray-600 mb-1.5">
              <span>Max Price</span>
              <span className="text-[#D71920]">{formatLkr(maxPrice)}</span>
            </div>
            <input
              type="range"
              min={25000}
              max={700000}
              step={5000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#D71920]"
            />
          </div>
        </aside>

        <div className="lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p className="text-xs text-gray-600 font-medium">
              Showing <span className="font-bold text-[#101114]">{filtered.length}</span> products
            </p>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-9 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-xs font-medium"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-[#F4F5F7] rounded-2xl p-10 text-center text-sm text-gray-600">
              <p>No products to show here right now.</p>
              <p className="mt-1">Looking for something specific? Ask us — we can source it for you.</p>
              <a href={`https://wa.me/94773935750?text=${encodeURIComponent(`Hi RD Computers, do you have ${title}?`)}`} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold">
                Ask on WhatsApp
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} onQuickView={setQuickView} />
              ))}
            </div>
          )}
        </div>
      </div>

      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}
