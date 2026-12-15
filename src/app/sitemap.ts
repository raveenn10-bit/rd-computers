import type { MetadataRoute } from 'next';
import { CATEGORIES, PRODUCTS, isCategoryHidden } from '@/data/catalog';
import { SITE_URL } from '@/lib/seo';
import { getLiveProducts } from '@/lib/live-products';
import { productImages } from '@/lib/product-seo';

// Rebuild hourly so products added in the admin show up for Google without a redeploy.
export const revalidate = 3600;

/** Indexable canonical pages only (no ?tab= duplicates (no cart/checkout/account/search/admin). Product entries include their images. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getLiveProducts().catch(() => PRODUCTS);
  const page = (path: string, priority: number, changeFrequency: 'daily' | 'weekly' | 'monthly' = 'weekly') => ({ url: `${SITE_URL}${path}`, changeFrequency, priority });
  return [
    page('', 1, 'daily'),
    page('/shop', 0.9, 'daily'),
    page('/services', 0.8, 'monthly'),
    page('/about', 0.5, 'monthly'),
    page('/contact', 0.7, 'monthly'),
    ...CATEGORIES.filter((c) => c.count > 0 && !isCategoryHidden(c.slug)).map((c) => page(`/category/${c.slug}`, c.parent ? 0.7 : 0.8, 'daily')),
    ...products.map((p) => ({ ...page(`/product/${p.slug}`, 0.7, 'weekly'), images: productImages(p).slice(0, 4) })),
  ];
}
