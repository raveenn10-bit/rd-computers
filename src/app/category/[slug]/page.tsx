import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { getCategoryPath, CATEGORIES, getDescendantSlugs } from '@/data/catalog';
import { getLiveProducts } from '@/lib/live-products';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = CATEGORIES.find((x) => x.slug === slug);
  if (!c) return {};
  const title = `${c.name} Price in Sri Lanka`;
  const description = `Buy ${c.name.toLowerCase()} at RD Computers Minuwangoda — ${c.count} products with prices in LKR, warranty and stock status. Cash, card, bank transfer & KOKO. Call or WhatsApp 077 393 5750.`;
  return { title, description, alternates: { canonical: `/category/${c.slug}` }, openGraph: { title, description, url: `/category/${c.slug}` } };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  const crumbs = getCategoryPath(category.slug);
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '' }, ...crumbs.map((c) => ({ name: c.name, path: `/category/${c.slug}` }))].map((c, i) => ({
      '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE_URL}${c.path}`,
    })),
  };

  // ItemList schema: lets Google / AI answers see which products (and prices) this category has.
  const slugs = new Set([category.slug, ...getDescendantSlugs(category.slug)]);
  const items = (await getLiveProducts().catch(() => [])).filter((p) => slugs.has(p.categorySlug)).slice(0, 30);
  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${category.name} prices in Sri Lanka — RD Computers`,
    numberOfItems: items.length,
    itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}/product/${p.slug}`, name: p.name })),
  };

  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
    {items.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }} />}
    <CatalogBrowser
      title={category.name}
      subtitle={category.description}
      initialCategory={category.slug}
    />
    </>
  );
}
