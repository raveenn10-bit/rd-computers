import type { Metadata } from 'next';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export const metadata: Metadata = {
  title: 'Christmas Special Offers',
  description: 'Shop Christmas Mega Laptop Offers at RD Computers Minuwangoda starting from Rs. 183,000.',
};

export default function SpecialOffersPage() {
  return (
    <CatalogBrowser
      title="Christmas Special Offers"
      subtitle="Includes Free Laptop Backpack, Genuine Windows 11, attractive seasonal discounts, and Hardware & Service Warranty."
      onlyChristmas
    />
  );
}
