import type { Metadata } from 'next';
import { CatalogBrowser } from '@/components/CatalogBrowser';
import { CustomPCBuilder } from '@/components/CustomPCBuilder';
import { PageTabs, resolveTab, type PageTab } from '@/components/PageTabs';

const TABS: PageTab[] = [
  { id: 'all', label: 'All Products', icon: 'LayoutGrid' },
  { id: 'offers', label: 'Special Offers', icon: 'Tag' },
  { id: 'pc-builder', label: 'Custom PC Builder', icon: 'Cpu' },
];

const META: Record<string, Metadata> = {
  all: { title: 'Shop All Computers & Electronics', description: 'Browse laptops, gaming PCs, components, monitors, printers & CCTV at RD Computers Minuwangoda.' },
  offers: { title: 'Special Offers', description: 'Products on sale at RD Computers Minuwangoda — laptops, printers and PC components at discounted prices.' },
  'pc-builder': { title: 'Custom PC Builder', description: 'Build your custom gaming or workstation PC and get a quotation on WhatsApp.' },
};

type Props = { searchParams: Promise<{ tab?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const tab = resolveTab(TABS, (await searchParams).tab);
  return { ...META[tab], alternates: { canonical: tab === 'all' ? '/shop' : `/shop?tab=${tab}` } };
}

export default async function ShopPage({ searchParams }: Props) {
  const tab = resolveTab(TABS, (await searchParams).tab);
  return (
    <>
      <PageTabs base="/shop" tabs={TABS} active={tab} label="Shop sections" />
      {tab === 'all' && (
        <CatalogBrowser
          title="Shop All Products"
          subtitle="Wholesale & retail computer hardware, laptops, peripherals and security solutions in LKR."
        />
      )}
      {tab === 'offers' && (
        <CatalogBrowser
          title="Special Offers"
          subtitle="Every product currently selling below its regular price. Free ASUS backpack on selected laptops — see each product for warranty and inclusions."
          onlyOnSale
          breadcrumbs={[{ href: '/shop?tab=offers', label: 'Special Offers' }]}
        />
      )}
      {tab === 'pc-builder' && (
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">Interactive Configurator</span>
            <h1 className="font-heading font-bold text-3xl text-[#101114]">Custom PC Builder</h1>
            <p className="text-sm text-gray-600 mt-1">
              Select CPU, motherboard, GPU, RAM, storage, PSU, casing & cooling. Component compatibility requires final technician confirmation.
            </p>
          </div>
          <CustomPCBuilder />
        </div>
      )}
    </>
  );
}
