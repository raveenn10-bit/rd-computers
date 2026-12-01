'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ChevronRight, Home, SlidersHorizontal, X } from 'lucide-react';
import {
  CATEGORIES,
  TOP_LEVEL_CATEGORIES,
  formatLkr,
  getCategoryPath,
  getDescendantSlugs,
  getSubcategories,
  isOnSale,
  type Category,
  type Product,
  type StockStatus,
} from '@/data/catalog';
import { useLiveProducts } from '@/components/LiveCatalogProvider';
import { ProductCard } from '@/components/ProductCard';
import { QuickViewModal } from '@/components/QuickViewModal';
import { CategoryIcon } from '@/components/CategoryIcon';
import { BrandLogo, hasBrandLogo } from '@/components/BrandLogo';

interface CatalogBrowserProps {
  title: string;
  subtitle?: string;
  initialCategory?: string;
  initialQuery?: string;
  /** Only products with an active discount (Special Offers). */
  onlyOnSale?: boolean;
  /** Breadcrumb trail; defaults to the category path when a category is set. */
  breadcrumbs?: { href: string; label: string }[];
}

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'discount' | 'name';

/** Category options for the filter select: depth-first, indented. */
function categoryOptions() {
  const out: { slug: string; label: string }[] = [];
  const walk = (c: Category, depth: number) => {
    out.push({ slug: c.slug, label: `${'— '.repeat(depth)}${c.name}${c.count ? ` (${c.count})` : ''}` });
    getSubcategories(c.slug)
      .filter((s) => s.parent === c.slug)
      .forEach((s) => walk(s, depth + 1));
  };
  TOP_LEVEL_CATEGORIES.forEach((c) => walk(c, 0));
  return out;
}
const CATEGORY_OPTIONS = categoryOptions();

export function CatalogBrowser({
  title,
  subtitle,
  initialCategory = 'all',
  initialQuery = '',
  onlyOnSale = false,
  breadcrumbs,
}: CatalogBrowserProps) {
  const products = useLiveProducts();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [availability, setAvailability] = useState<'all' | StockStatus>('all');
  const [condition, setCondition] = useState<'all' | 'Brand New' | 'Used'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [searchText, setSearchText] = useState(initialQuery);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Products in scope before brand/price/stock filters (drives facet options)
  const scoped = useMemo(() => {
    let list = [...products];
    if (onlyOnSale) list = list.filter(isOnSale);
    if (selectedCategory !== 'all') {
      const slugs = new Set(getDescendantSlugs(selectedCategory));
      list = list.filter((p) => p.categorySlugs.some((s) => slugs.has(s)));
    }
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      list = list.filter((p) => `${p.name} ${p.fullName} ${p.brand} ${p.category} ${p.shortSpecs} ${p.keySpecs.join(' ')}`.toLowerCase().includes(q));
    }
    return list;
  }, [onlyOnSale, selectedCategory, searchText, products]);

  const priceCeiling = useMemo(() => {
    const max = Math.max(0, ...products.map((p) => p.priceLkr ?? 0));
    return Math.ceil(max / 5000) * 5000 || 5000;
  }, [products]);
  const [maxPrice, setMaxPrice] = useState(priceCeiling);

  const brandFacets = useMemo(() => {
    const counts = new Map<string, number>();
    scoped.forEach((p) => p.brand && counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1));
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [scoped]);

  const filtered = useMemo(() => {
    let list = scoped.filter((p) => (p.priceLkr === null ? maxPrice >= priceCeiling : p.priceLkr <= maxPrice));
    if (selectedBrands.length) list = list.filter((p) => selectedBrands.includes(p.brand));
    if (availability !== 'all') list = list.filter((p) => p.stockStatus === availability);
    if (condition !== 'all') list = list.filter((p) => p.condition === condition);
    const priced = (p: Product, empty: number) => p.priceLkr ?? empty;
    if (sortBy === 'price-asc') list.sort((a, b) => priced(a, Infinity) - priced(b, Infinity));
    else if (sortBy === 'price-desc') list.sort((a, b) => priced(b, -1) - priced(a, -1));
    else if (sortBy === 'featured') {
      const rank = (p: Product) => (p.stockStatus === 'Out of Stock' ? 2 : p.priceLkr === null ? 1 : 0);
      list.sort((a, b) => rank(a) - rank(b));
    }
    else if (sortBy === 'discount') list.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
    else if (sortBy === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [scoped, maxPrice, selectedBrands, availability, condition, sortBy, priceCeiling]);

  const currentCat = selectedCategory !== 'all' ? CATEGORIES.find((c) => c.slug === selectedCategory) : undefined;
  const subcategories = currentCat ? getSubcategories(currentCat.slug) : [];
  const crumbs =
    breadcrumbs ??
    (currentCat ? getCategoryPath(currentCat.slug).map((c) => ({ href: `/category/${c.slug}`, label: c.name })) : []);

  // Search: categories whose name or alias matches the query
  const matchingCategories = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q || currentCat) return [];
    return CATEGORIES.filter((c) => c.count > 0 && [c.name, ...c.aliases].some((n) => n.toLowerCase().includes(q))).slice(0, 8);
  }, [searchText, currentCat]);

  const activeFilterCount = selectedBrands.length + (availability !== 'all' ? 1 : 0) + (maxPrice < priceCeiling ? 1 : 0) + (condition !== 'all' ? 1 : 0);
  const resetFilters = () => {
    setSelectedBrands([]);
    setAvailability('all');
    setMaxPrice(priceCeiling);
    setCondition('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 md:py-10">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex flex-wrap items-center gap-1 text-xs text-gray-500">
          <li>
            <Link href="/" className="inline-flex items-center gap-1 hover:text-[#D71920]"><Home className="w-3.5 h-3.5" /> Home</Link>
          </li>
          <li className="flex items-center gap-1">
            <ChevronRight className="w-3 h-3" />
            <Link href="/shop" className="hover:text-[#D71920]">Shop</Link>
          </li>
          {crumbs.map((c, i) => (
            <li key={c.href} className="flex items-center gap-1">
              <ChevronRight className="w-3 h-3" />
              {i === crumbs.length - 1 ? (
                <span aria-current="page" className="font-semibold text-[#101114]">{c.label}</span>
              ) : (
                <Link href={c.href} className="hover:text-[#D71920]">{c.label}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="mb-6">
        <h1 data-fx-skip className="font-heading font-bold text-2xl sm:text-3xl text-[#101114] flex items-center gap-3">
          {currentCat && (
            <span className="grid place-items-center w-10 h-10 rounded-xl bg-[#D71920]/10 text-[#D71920]">
              <CategoryIcon name={currentCat.icon} className="w-5 h-5" />
            </span>
          )}
          {title}
        </h1>
        {subtitle && <p className="text-sm text-gray-600 mt-1.5">{subtitle}</p>}
      </div>

      {/* Sub-category cards */}
      {subcategories.length > 0 && (
        <div className="m-rail rail-auto mb-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2.5">
          {subcategories.map((sc) => (
            <Link
              key={sc.slug}
              href={`/category/${sc.slug}`}
              className="group flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white px-3 py-2.5 hover:border-[#D71920]/50 hover:-translate-y-0.5 hover:shadow-md transition-all duration-300"
            >
              <span className="grid place-items-center w-8 h-8 shrink-0 rounded-lg bg-[#F4F5F7] text-gray-600 group-hover:bg-[#D71920] group-hover:text-white transition">
                <CategoryIcon name={sc.icon} className="w-4 h-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-[#101114] leading-tight line-clamp-2">{sc.name}</span>
                <span className="block text-[10px] text-gray-400 mt-0.5">{sc.count} item{sc.count === 1 ? '' : 's'}</span>
              </span>
            </Link>
          ))}
        </div>
      )}

      {matchingCategories.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs text-gray-500">Categories:</span>
          {matchingCategories.map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-gray-200 bg-white text-xs font-semibold hover:border-[#D71920] hover:text-[#D71920]">
              <CategoryIcon name={c.icon} className="w-3.5 h-3.5" /> {c.name}
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          aria-controls="catalog-filters"
          className="lg:hidden h-11 rounded-xl border border-gray-200 bg-[#F4F5F7] text-sm font-semibold flex items-center justify-center gap-2"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#D71920]" /> Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}
        </button>

        <aside
          id="catalog-filters"
          className={`${filtersOpen ? 'block' : 'hidden'} lg:block bg-[#F4F5F7] rounded-2xl p-5 border border-gray-200 h-fit space-y-5 lg:sticky lg:top-40`}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-heading font-bold text-sm text-[#101114]">
              <SlidersHorizontal className="w-4 h-4 text-[#D71920]" /> Filter Products
            </span>
            {activeFilterCount > 0 && (
              <button type="button" onClick={resetFilters} className="text-[11px] font-semibold text-[#D71920] inline-flex items-center gap-0.5">
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>

          <div>
            <label htmlFor="cb-keyword" className="block text-xs font-semibold text-gray-600 mb-1.5">Keyword</label>
            <input
              id="cb-keyword"
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter by name or spec..."
              className="w-full h-9 px-3 rounded-lg bg-white border border-gray-200 text-xs"
            />
          </div>

          <div>
            <label htmlFor="cb-category" className="block text-xs font-semibold text-gray-600 mb-1.5">Category</label>
            <select
              id="cb-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full h-9 px-2.5 rounded-lg bg-white border border-gray-200 text-xs"
            >
              <option value="all">All Categories</option>
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c.slug} value={c.slug}>{c.label}</option>
              ))}
            </select>
          </div>

          <fieldset>
            <legend className="block text-xs font-semibold text-gray-600 mb-1.5">Brand</legend>
            {brandFacets.length === 0 ? (
              <p className="text-[11px] text-gray-400">No brands in this selection</p>
            ) : (
              <div className="space-y-1.5">
                {brandFacets.map(([brand, n]) => (
                  <label key={brand} className="flex items-center gap-2 text-xs text-[#101114] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={(e) =>
                        setSelectedBrands((b) => (e.target.checked ? [...b, brand] : b.filter((x) => x !== brand)))
                      }
                      className="w-3.5 h-3.5 accent-[#D71920]"
                    />
                    <span className="flex-1 flex items-center gap-2"><span className="w-12 flex items-center">{hasBrandLogo(brand) ? <BrandLogo brand={brand} size={11} /> : null}</span>{brand}</span>
                    <span className="text-gray-400">{n}</span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          <div>
            <div className="flex justify-between text-xs font-semibold text-gray-600 mb-1.5">
              <label htmlFor="cb-price">Max Price</label>
              <span className="text-[#D71920]">{formatLkr(maxPrice)}</span>
            </div>
            <input
              id="cb-price"
              type="range"
              min={5000}
              max={priceCeiling}
              step={5000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#D71920]"
            />
          </div>

          <fieldset>
            <legend className="block text-xs font-semibold text-gray-600 mb-1.5">Availability</legend>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'In Stock', 'Pre-Order', 'Out of Stock', 'Ask for Availability'] as const).map((st) => {
                const n = st === 'all' ? scoped.length : scoped.filter((p) => p.stockStatus === st).length;
                if (st !== 'all' && n === 0) return null;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setAvailability(st)}
                    aria-pressed={availability === st}
                    className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold border transition ${availability === st ? 'bg-[#101114] text-white border-[#101114]' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400'}`}
                  >
                    {st === 'all' ? 'All' : st} <span className="opacity-60">{n}</span>
                  </button>
                );
              })}
            </div>
            {availability === 'Pre-Order' && <p className="mt-1.5 text-[11px] text-sky-700">Pre-order items can be arranged within 1 day.</p>}
          </fieldset>
          <fieldset>
            <legend className="block text-xs font-semibold text-gray-600 mb-1.5">Condition</legend>
            <div className="flex gap-2">
              {(['all', 'Brand New', 'Used'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCondition(c)}
                  aria-pressed={condition === c}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition ${condition === c ? 'bg-[#101114] text-white border-[#101114]' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400'}`}
                >
                  {c === 'all' ? 'All' : c}
                </button>
              ))}
            </div>
          </fieldset>
        </aside>

        <div className="lg:col-span-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p className="text-xs text-gray-600 font-medium" aria-live="polite">
              Showing <span className="font-bold text-[#101114]">{filtered.length}</span> product{filtered.length === 1 ? '' : 's'}
            </p>
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="h-9 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-xs font-medium"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Biggest Discount</option>
              <option value="name">Name: A–Z</option>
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
