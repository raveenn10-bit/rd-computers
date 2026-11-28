import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PRODUCTS, formatLkr, buildWhatsAppOrderUrl } from '@/data/catalog';
import { ProductDetailActions } from '@/components/ProductDetailActions';

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    brand: { '@type': 'Brand', name: product.brand },
    description: product.shortSpecs,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'LKR',
      price: product.priceLkr,
      availability: 'https://schema.org/InStock',
    },
  };

  const waUrl = buildWhatsAppOrderUrl(
    `Hello RD Computers, I want to order:\n• ${product.name}\n• Price: ${formatLkr(product.priceLkr)}`
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="text-xs text-gray-500 mb-6 flex items-center gap-2">
        <Link href="/" className="hover:text-[#D71920]">Home</Link>
        <span>/</span>
        <Link href={`/category/${product.categorySlug}`} className="hover:text-[#D71920]">{product.category}</Link>
        <span>/</span>
        <span className="text-[#101114] font-medium">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white border border-gray-200 rounded-2xl p-6 relative aspect-square">
          <Image src={product.image} alt={product.name} fill className="object-contain p-6" priority />
        </div>

        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
            {product.brand} • {product.condition}
          </span>
          <h1 className="font-heading font-bold text-3xl text-[#101114] mt-1">{product.name}</h1>
          <p className="text-sm text-gray-600 mt-2">{product.shortSpecs}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-heading font-bold text-3xl text-[#D71920]">{formatLkr(product.priceLkr)}</span>
            {product.originalPriceLkr && (
              <span className="text-base text-gray-400 line-through">{formatLkr(product.originalPriceLkr)}</span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {product.highlights.map((h) => (
              <span key={h} className="px-3 py-1 rounded-full bg-[#F4F5F7] text-xs font-semibold text-[#101114]">
                {h}
              </span>
            ))}
          </div>

          <div className="mt-6">
            <ProductDetailActions product={product} waUrl={waUrl} />
          </div>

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
                <dt className="font-medium text-gray-500">Warranty</dt>
                <dd className="col-span-2 text-[#101114] font-medium">{product.warranty}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
