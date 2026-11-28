import { CatalogBrowser } from '@/components/CatalogBrowser';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = '' } = await searchParams;
  return (
    <CatalogBrowser
      title={q ? `Search Results for "${q}"` : 'Search Catalog'}
      subtitle="Instant search across laptops, gaming PCs, components, monitors & accessories."
      initialQuery={q}
    />
  );
}
