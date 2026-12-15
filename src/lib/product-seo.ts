import { SITE_URL } from '@/lib/seo';
import { STOCK_META, type Product } from '@/data/catalog';

/** Central product SEO engine: every product page, the sitemap and the Merchant feed read from here,
 *  so admin edits (price, stock, images, specs, hide/delete) flow everywhere on the next request. */

export const absUrl = (src: string) => (src.startsWith('http') ? src : `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`);
export const productUrl = (p: Product) => `${SITE_URL}/product/${p.slug}`;

const FALLBACK = '/images/rd-logo-stacked.webp';

/** Real product photos only (the gallery is padded with repeats; the logo fallback is not a product photo). */
export function productImages(p: Product): string[] {
  const list = [p.image, ...p.gallery].filter((s) => s && s !== FALLBACK && !s.includes('/images/products/samples/'));
  return [...new Set(list)].map(absUrl);
}

/** Model / MPN from the spec table when the listing states one. GTIN is never guessed. */
export function productModel(p: Product): string | undefined {
  const m = p.specs['Model'] ?? p.specs['Model Number'] ?? p.specs['Part Number'];
  return m && m.trim().length > 1 ? m.trim() : undefined;
}

export const isUsed = (p: Product) => p.condition === 'Used';

export function productTitle(p: Product) {
  return `${p.name} Price in Sri Lanka`;
}

export function productDescription(p: Product) {
  const price = p.priceLkr ? ` Rs. ${p.priceLkr.toLocaleString('en-LK')}.` : '';
  const stock = p.stockStatus === 'In Stock' ? ' In stock.' : p.stockStatus === 'Pre-Order' ? ' Pre-order.' : '';
  const specs = (p.keySpecs.length ? p.keySpecs : p.highlights).slice(0, 3).join(', ');
  return `${p.name} price in Sri Lanka at RD Computers Minuwangoda.${price}${stock} ${specs}`.replace(/\s+/g, ' ').trim().slice(0, 158);
}

/** Google requires an offer (or genuine reviews) for Product rich results, so products without a published price get none. */
export const hasRichResultOffer = (p: Product) => typeof p.priceLkr === 'number' && p.priceLkr > 0 && productImages(p).length > 0;

export function productJsonLd(p: Product) {
  const url = productUrl(p);
  const model = productModel(p);
  const description = [p.fullName !== p.name ? p.fullName : '', ...p.highlights].filter(Boolean).join('. ') || p.name;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: p.name,
    description,
    image: productImages(p),
    url,
    sku: p.id || p.slug,
    ...(model ? { model, mpn: model } : {}),
    ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
    category: p.category,
    itemCondition: isUsed(p) ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
    ...(Object.keys(p.specs).length
      ? { additionalProperty: Object.entries(p.specs).filter(([k]) => k !== 'Model').map(([name, value]) => ({ '@type': 'PropertyValue', name, value })) }
      : {}),
    ...(hasRichResultOffer(p) && {
      offers: {
        '@type': 'Offer',
        url,
        priceCurrency: 'LKR',
        price: p.priceLkr,
        priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
        availability: STOCK_META[p.stockStatus].schema,
        itemCondition: isUsed(p) ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', '@id': `${SITE_URL}/#store`, name: 'RD Computers' },
      },
    }),
  };
}

/** Merchant Center availability values (feed spec). */
export function feedAvailability(p: Product) {
  if (p.stockStatus === 'In Stock') return 'in_stock';
  if (p.stockStatus === 'Pre-Order') return 'preorder';
  if (p.stockStatus === 'Out of Stock') return 'out_of_stock';
  return null; // "Ask for Availability" has no honest feed value — excluded from the feed.
}
