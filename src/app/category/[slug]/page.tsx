import { notFound } from 'next/navigation';
import { CATEGORIES } from '@/data/catalog';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <CatalogBrowser
      title={category.name}
      subtitle={category.description}
      initialCategory={category.slug}
      subcategories={CATEGORIES.filter((c) => c.parent === category.slug)}
    />
  );
}
