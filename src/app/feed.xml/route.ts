import { getLiveProducts } from '@/lib/live-products';
import { SITE_URL } from '@/lib/seo';
import { absUrl, feedAvailability, hasRichResultOffer, isUsed, productImages, productModel, productUrl } from '@/lib/product-seo';

export const dynamic = 'force-dynamic';

const esc = (s: string) => s.replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!);
const tag = (name: string, value?: string | null) => (value ? `<${name}>${esc(value)}</${name}>` : '');

/** Google Merchant Center product feed (RSS 2.0). Built from the live admin catalogue on every request.
 *  Excluded: no published price, no real photo, or "Ask for Availability" (no honest availability value). */
export async function GET() {
  const products = await getLiveProducts();
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const items = products
    .filter((p) => hasRichResultOffer(p) && feedAvailability(p))
    .map((p) => {
      const imgs = productImages(p);
      const model = productModel(p);
      const desc = [p.fullName, ...p.highlights, ...Object.entries(p.specs).map(([k, v]) => `${k}: ${v}`)].join('. ');
      const avail = feedAvailability(p)!;
      return `<item>${[
        tag('g:id', p.id || p.slug),
        tag('g:title', p.name.slice(0, 150)),
        tag('g:description', desc.slice(0, 5000)),
        tag('g:link', productUrl(p)),
        tag('g:image_link', imgs[0]),
        ...imgs.slice(1, 10).map((i) => tag('g:additional_image_link', i)),
        tag('g:availability', avail),
        avail === 'preorder' ? tag('g:availability_date', `${tomorrow}T09:30+05:30`) : '',
        tag('g:price', `${p.priceLkr!.toFixed(2)} LKR`),
        tag('g:brand', p.brand || null),
        tag('g:mpn', model ?? null),
        model || p.brand ? '' : tag('g:identifier_exists', 'no'),
        tag('g:condition', isUsed(p) ? 'used' : 'new'),
        tag('g:product_type', p.category),
      ].join('')}</item>`;
    });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>RD Computers</title><link>${SITE_URL}</link><description>RD Computers Minuwangoda product feed</description>${items.join('\n')}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=3600' } });
}
