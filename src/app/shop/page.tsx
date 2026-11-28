import type { Metadata } from 'next';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export const metadata: Metadata = {
  title: 'Shop All Computers & Electronics',
  description: 'Browse laptops, gaming PCs, components, monitors, printers & CCTV at RD Computers Minuwangoda.',
};

export default function ShopPage() {
  return (
    <CatalogBrowser
      title="Shop All Products"
      subtitle="Wholesale & retail computer hardware, laptops, peripherals and security solutions in LKR."
    />
  );
}
