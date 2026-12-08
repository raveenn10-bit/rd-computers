import type { AddedProduct, ProductEdit, ProductsFile, StockCode } from '@/data/admin-types';
import { ALL_PRODUCTS_FOR_ADMIN, CATEGORIES, getCategoryPath, type Product, type StockStatus } from '@/data/catalog';

const STOCK: Record<StockCode, StockStatus> = {
  'in-stock': 'In Stock', 'pre-order': 'Pre-Order', 'out-of-stock': 'Out of Stock', ask: 'Ask for Availability',
};
const FALLBACK_IMAGE = '/images/rd-logo-stacked.webp';

function gallery(values?: string[]) {
  const images = (values ?? []).map((value) => value?.trim()).filter((value): value is string => Boolean(value));
  const primary = images[0] || FALLBACK_IMAGE;
  while (images.length < 3) images.push(primary);
  return images.slice(0, 6);
}

function categoryDetails(slug: string) {
  const category = CATEGORIES.find((item) => item.slug === slug);
  const path = getCategoryPath(category?.slug ?? slug);
  const slugs = path.map((item) => item.slug).reverse();
  return { category: category?.name ?? slug, categorySlug: category?.slug ?? slug, categorySlugs: slugs.length ? slugs : [slug] };
}

function applyEdit(product: Product, edit?: ProductEdit): Product {
  if (!edit) return product;
  const next: Product = { ...product };
  if (edit.name?.trim()) next.name = edit.name.trim();
  if (edit.brand?.trim()) next.brand = edit.brand.trim();
  if (edit.warranty !== undefined) next.warranty = edit.warranty?.trim() || null;
  if (edit.keySpecs) next.keySpecs = edit.keySpecs.filter(Boolean).slice(0, 6);
  if (edit.specs) next.specs = Object.fromEntries(Object.entries(edit.specs).map(([key, value]) => [key.trim(), value.trim()]).filter(([key, value]) => key && value));
  if (edit.highlights) { next.highlights = edit.highlights.filter(Boolean); next.shortSpecs = next.highlights.slice(0, 4).join(' • '); }
  if (edit.images?.length) { next.gallery = gallery(edit.images); next.image = next.gallery[0]; }
  if (edit.category) Object.assign(next, categoryDetails(edit.category));
  if (edit.price !== undefined) next.priceLkr = edit.price && edit.price > 0 ? Math.round(edit.price) : null;
  if (edit.cardPrice !== undefined) next.cardPriceLkr = edit.cardPrice && edit.cardPrice > 0 ? Math.round(edit.cardPrice) : null;
  if (edit.bankPrice !== undefined) next.bankPriceLkr = edit.bankPrice && edit.bankPrice > 0 ? Math.round(edit.bankPrice) : null;
  if (edit.kokoMonthlyPrice !== undefined) next.kokoMonthlyPrice = edit.kokoMonthlyPrice && edit.kokoMonthlyPrice > 0 ? Math.round(edit.kokoMonthlyPrice) : null;
  if (edit.kokoFeePercent !== undefined) next.kokoFeePercent = edit.kokoFeePercent;
  if (edit.stock) next.stockStatus = STOCK[edit.stock];
  if (edit.oldPrice !== undefined || edit.price !== undefined) {
    const oldPrice = edit.oldPrice !== undefined ? edit.oldPrice : next.originalPriceLkr;
    next.originalPriceLkr = oldPrice && next.priceLkr && oldPrice > next.priceLkr ? Math.round(oldPrice) : undefined;
    next.discountPercent = next.originalPriceLkr && next.priceLkr ? Math.round((1 - next.priceLkr / next.originalPriceLkr) * 100) || undefined : undefined;
  }
  if (edit.christmasOffer !== undefined) next.isChristmasOffer = edit.christmasOffer;
  return next;
}

function addedProduct(item: AddedProduct): Product {
  const category = categoryDetails(item.category || 'accessories-cables');
  const images = gallery(item.images);
  const product: Product = {
    id: `admin-${item.slug}`, slug: item.slug, name: item.name, brand: item.brand ?? '', ...category,
    priceLkr: item.price && item.price > 0 ? Math.round(item.price) : null,
    cardPriceLkr: item.cardPrice && item.cardPrice > 0 ? Math.round(item.cardPrice) : null,
    bankPriceLkr: item.bankPrice && item.bankPrice > 0 ? Math.round(item.bankPrice) : null,
    kokoMonthlyPrice: item.kokoMonthlyPrice && item.kokoMonthlyPrice > 0 ? Math.round(item.kokoMonthlyPrice) : null,
    kokoFeePercent: item.kokoFeePercent ?? null,
    originalPriceLkr: item.oldPrice && item.price && item.oldPrice > item.price ? Math.round(item.oldPrice) : undefined,
    discountPercent: item.oldPrice && item.price && item.oldPrice > item.price ? Math.round((1 - item.price / item.oldPrice) * 100) : undefined,
    stockStatus: item.stock ? STOCK[item.stock] : 'Ask for Availability', isChristmasOffer: item.christmasOffer ?? false,
    warranty: item.warranty ?? null, shortSpecs: (item.highlights ?? []).slice(0, 4).join(' • '), fullName: item.name,
    keySpecs: item.keySpecs ?? [], specs: item.specs ?? {}, highlights: item.highlights ?? [], image: images[0], gallery: images,
    sections: category.categorySlugs.includes('laptops') ? ['christmas', 'featured', 'latest'] : ['featured', 'recommended'], sourceUrl: null,
  };
  return applyEdit(product, item);
}

/** Local photos for products whose saved image is a dead WordPress link or a generic sample icon.
 *  A real photo uploaded later from the admin panel (any other URL) still wins. */
const P = '/images/products/accessories-components';
const LOCAL_PHOTOS: Record<string, string[]> = {
  'gamdias-aura-gc5-elite-with-digital-display-argb-mid-tower-case-white': [`${P}/gamdias-aura-gc5-1.webp`, `${P}/gamdias-aura-gc5-2.webp`, `${P}/gamdias-aura-gc5-3.webp`],
  'sample-deepcool-ag400-cpu-air-cooler': [`${P}/deepcool-ag400.webp`],
  'hp-smart-tank-520-photo-copy-scan-print-out-3in1-printer': ['/images/products/printers/45-hp-smart-tank-520.webp'],
};
const isPlaceholder = (src?: string) => !src || src.includes('/wp-content/') || src.includes('/images/products/samples/') || src === FALLBACK_IMAGE;
export function withLocalPhotos(product: Product): Product {
  const photos = LOCAL_PHOTOS[product.slug];
  if (!photos || !isPlaceholder(product.image)) return product;
  const g = gallery(photos);
  return { ...product, image: g[0], gallery: g };
}

export function productsFromAdminDocument(document: ProductsFile): Product[] {
  const base = ALL_PRODUCTS_FOR_ADMIN.map((product) => applyEdit(product, document.edits[product.slug]));
  const known = new Set(base.map((product) => product.slug));
  const added = (document.added ?? []).filter((item) => item.slug && item.name && !known.has(item.slug)).map(addedProduct);
  return [...base, ...added].filter((product) => {
    const edit = document.edits[product.slug];
    const source = document.added.find((item) => item.slug === product.slug);
    return !edit?.hidden && !edit?.deleted && !source?.hidden && !source?.deleted;
  }).map(withLocalPhotos);
}
