import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { getCategoryPath, CATEGORIES } from '@/data/catalog';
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

  return (
    <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
    <CatalogBrowser
      title={category.name}
      subtitle={category.description}
      initialCategory={category.slug}
    />
    </>
  );
}
