import type { Metadata } from 'next';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export const metadata: Metadata = {
  title: 'Special Offers',
  description: 'Products on sale at RD Computers Minuwangoda — laptops, printers and PC components at discounted prices.',
  alternates: { canonical: '/special-offers' },
};

export default function SpecialOffersPage() {
  return (
    <CatalogBrowser
      title="Special Offers"
      subtitle="Every product currently selling below its regular price. Free ASUS backpack on selected laptops — see each product for warranty and inclusions."
      onlyOnSale
      breadcrumbs={[{ href: '/special-offers', label: 'Special Offers' }]}
    />
  );
}
