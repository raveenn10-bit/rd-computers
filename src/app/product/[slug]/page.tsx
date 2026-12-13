import { ProductGallery } from '@/components/ProductGallery';
import Link from 'next/link';
import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { PaymentPriceTable } from '@/components/PaymentPriceTable';
import { PRODUCTS, BUSINESS_INFO, formatLkr, buildWhatsAppOrderUrl, priceLabel, STOCK_META, getCategoryPath } from '@/data/catalog';
import { StockBadge } from '@/components/StockBadge';
import { ProductDetailActions } from '@/components/ProductDetailActions';
import { PaymentBadgesInline } from '@/components/PaymentLogos';
import { BrandLogo } from '@/components/BrandLogo';
import { getLiveProducts } from '@/lib/live-products';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = (await getLiveProducts()).find((p) => p.slug === slug);
  if (!product) return {};
  const price = product.priceLkr ? ` Rs. ${product.priceLkr.toLocaleString('en-LK')}.` : '';
  const description = `${product.name} price in Sri Lanka at RD Computers Minuwangoda.${price} ${product.highlights.slice(0, 3).join(', ')}`.replace(/\s+/g, ' ').slice(0, 158);
  return {
    title: `${product.name} Price in Sri Lanka`,
    description,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { title: product.name, description, images: [{ url: product.image }], type: 'website' },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = (await getLiveProducts()).find((p) => p.slug === slug);
  if (!product) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
    description: product.highlights.join('. '),
    image: product.gallery,
    url: `${SITE_URL}/product/${product.slug}`,
    sku: product.slug,
    category: product.category,
    ...(product.priceLkr !== null && {
      offers: {
        '@type': 'Offer',
        priceCurrency: 'LKR',
        price: product.priceLkr,
        priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
        availability: STOCK_META[product.stockStatus].schema,
        itemCondition: product.condition === 'Used' ? 'https://schema.org/UsedCondition' : 'https://schema.org/NewCondition',
        url: `${SITE_URL}/product/${product.slug}`,
        seller: { '@id': `${SITE_URL}/#store` },
      },
    }),
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { name: 'Home', item: SITE_URL },
      ...getCategoryPath(product.categorySlug).map((c) => ({ name: c.name, item: `${SITE_URL}/category/${c.slug}` })),
      { name: product.name, item: `${SITE_URL}/product/${product.slug}` },
    ].map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })),
  };

  const waUrl = buildWhatsAppOrderUrl(
    `Hello RD Computers, I want to order:\n• ${product.name}\n• ${product.priceLkr === null ? 'Please send the price and availability' : `Price: ${formatLkr(product.priceLkr)}`}`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <div className="text-xs text-gray-500 mb-6 flex items-center gap-2">
        <Link href="/" className="hover:text-[#D71920]">Home</Link>
        <span>/</span>
        <Link href={`/category/${product.categorySlug}`} className="hover:text-[#D71920]">{product.category}</Link>
        <span>/</span>
        <span className="text-[#101114] font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <ProductGallery images={product.gallery.length ? product.gallery : [product.image]} alt={product.name} />

        <div>
          <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D71920]">
            {product.brand && <BrandLogo brand={product.brand} size={18} />}{product.condition && <span>{product.condition}</span>}
          </span>
          <h1 className="font-heading font-bold text-3xl text-[#101114] mt-1">{product.name}</h1>
          {product.keySpecs.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Key specifications">
              {product.keySpecs.map((k) => (
                <li key={k} className="px-3 py-1.5 rounded-lg bg-[#101114] text-white text-xs font-semibold">{k}</li>
              ))}
            </ul>
          )}

          <div className="mt-5 flex items-baseline gap-3">
            <span className={`font-heading font-bold text-[#D71920] ${product.priceLkr === null ? 'text-2xl' : 'text-3xl'}`}>{priceLabel(product)}</span>
              <StockBadge status={product.stockStatus} withNote className="text-xs" />
            {product.originalPriceLkr && (
              <span className="text-base text-gray-400 line-through">{formatLkr(product.originalPriceLkr)}</span>
            )}
          </div>

          <PaymentPriceTable product={product} />

          <div className="mt-4 flex flex-wrap gap-2">
            {product.highlights.map((h) => (
              <span key={h} className="spec-chip px-3.5 py-2 rounded-lg bg-[#101114] text-white text-xs sm:text-sm font-semibold shadow-sm">
                {h}
              </span>
            ))}
          </div>

          <div className="mt-6">
            <ProductDetailActions product={product} waUrl={waUrl} />
          </div>

          <PaymentBadgesInline className="mt-4" />

          <div className="mt-8 border border-gray-200 rounded-xl overflow-hidden">
            <div className="bg-[#F4F5F7] px-4 py-2.5 font-heading font-bold text-sm">Technical Specifications</div>
            <dl className="divide-y divide-gray-100 text-sm">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="grid grid-cols-3 px-4 py-2.5 gap-4">
                  <dt className="font-medium text-gray-500">{k}</dt>
                  <dd className="col-span-2 text-[#101114]">{v}</dd>
                </div>
              ))}
              <div className="grid grid-cols-3 px-4 py-2.5 gap-4">
                <dt className="font-medium text-gray-500">Model</dt>
                <dd className="col-span-2 text-[#101114]">{product.fullName}</dd>
              </div>
              <div className="grid grid-cols-3 px-4 py-2.5 gap-4">
                <dt className="font-medium text-gray-500">Availability</dt>
                <dd className="col-span-2"><StockBadge status={product.stockStatus} withNote /></dd>
              </div>
              <div className="grid grid-cols-3 px-4 py-2.5 gap-4">
                <dt className="font-medium text-gray-500">Warranty</dt>
                <dd className="col-span-2 text-[#101114] font-medium">{product.warranty ?? 'Please ask us on WhatsApp'}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
