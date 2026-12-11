import { BUSINESS_INFO } from '@/data/catalog';

export type NavLink = { label: string; href: string; icon: string; note?: string; external?: boolean };
export type NavItem = { label: string; href: string; items?: NavLink[]; columns?: 2 };

/** The five main pages. Sub-items are the sections merged into each page (shown as dropdowns). */
export const MAIN_NAV: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Shop',
    href: '/shop',
    items: [
      { label: 'All Products', href: '/shop', icon: 'LayoutGrid', note: 'Browse the full catalogue' },
      { label: 'Special Offers', href: '/shop?tab=offers', icon: 'Tag', note: 'Christmas deals & discounts' },
      { label: 'Custom PC Builder', href: '/shop?tab=pc-builder', icon: 'Cpu', note: 'Pick parts, get a quote' },
    ],
  },
  {
    label: 'Components',
    href: '/category/computer-components',
    columns: 2,
    // Order requested by the client (left column, then right column)
    items: [
      { label: 'Processor', href: '/category/processors', icon: 'Cpu' },
      { label: 'Cooler', href: '/category/cpu-coolers', icon: 'Fan' },
      { label: 'Motherboard', href: '/category/motherboards', icon: 'CircuitBoard' },
      { label: 'Memory', href: '/category/memory-ram', icon: 'MemoryStick' },
      { label: 'ODD', href: '/category/optical-disk-drives', icon: 'Disc3' },
      { label: 'Monitors', href: '/category/monitors-displays', icon: 'Monitor' },
      { label: 'HDD', href: '/category/hard-disk-drives', icon: 'HardDrive' },
      { label: 'SSD', href: '/category/solid-state-drives', icon: 'HardDriveDownload' },
      { label: 'Power Supply', href: '/category/power-supplies', icon: 'PlugZap' },
      { label: 'Computer Case', href: '/category/computer-casing', icon: 'PcCase' },
      { label: 'Graphic Card', href: '/category/graphics-cards', icon: 'Microchip' },
    ],
  },
  {
    label: 'Services',
    href: '/services',
    items: [
      { label: 'Repair & CCTV Services', href: '/services', icon: 'Wrench', note: 'Repairs, upgrades, CCTV, networking' },
      { label: 'Get a Quotation', href: '/services?tab=quotation', icon: 'FileText', note: 'Instant PDF quotation' },
    ],
  },
  {
    label: 'About',
    href: '/about',
    items: [
      { label: 'About Us', href: '/about', icon: 'Info', note: 'Who we are' },
      { label: 'Warranty', href: '/about?tab=warranty', icon: 'ShieldCheck', note: 'Hardware & service warranty' },
      { label: 'Privacy Policy', href: '/about?tab=privacy', icon: 'Lock' },
      { label: 'Terms & Conditions', href: '/about?tab=terms', icon: 'ScrollText' },
    ],
  },
  {
    label: 'Contact',
    href: '/contact',
    items: [
      { label: 'Contact & Directions', href: '/contact', icon: 'MapPin', note: BUSINESS_INFO.openingHours },
      { label: 'WhatsApp Us', href: BUSINESS_INFO.whatsapp, icon: 'whatsapp', note: BUSINESS_INFO.whatsappNumber, external: true },
    ],
  },
];
