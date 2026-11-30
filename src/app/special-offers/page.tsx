import type { Metadata } from 'next';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export const metadata: Metadata = {
  title: 'Christmas Special Offers',
  description: 'Christmas laptop offers at RD Computers Minuwangoda — brand new ASUS, Dell & HP laptops from Rs. 189,000.',
};

export default function SpecialOffersPage() {
  return (
    <CatalogBrowser
      title="Christmas Special Offers"
      subtitle="Brand new laptops at sale prices. Free ASUS backpack on selected models — see each product for warranty and inclusions."
      onlyChristmas
    />
  );
}
