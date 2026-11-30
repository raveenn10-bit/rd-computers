import { BUSINESS_INFO } from '@/data/catalog';

export type NavLink = { label: string; href: string; icon: string; note?: string; external?: boolean };
export type NavItem = { label: string; href: string; items?: NavLink[] };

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
      { label: 'WhatsApp Us', href: BUSINESS_INFO.whatsapp, icon: 'MessageCircle', note: BUSINESS_INFO.whatsappNumber, external: true },
    ],
  },
];
