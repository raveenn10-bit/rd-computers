import productsData from '../../data/products.json';
import categoriesBase from '../../data/categories.json';
import brandsData from '../../data/brands.json';
import stockData from '../../data/stock-status.json';
import productsAdminFile from '../../data/admin/products.json';
import categoriesAdminFile from '../../data/admin/categories.json';
import type { CategoriesFile, ProductsFile, StockCode } from '@/data/admin-types';
import { SITE } from '@/data/site';

const ADMIN_PRODUCTS = productsAdminFile as unknown as ProductsFile;
const ADMIN_CATEGORIES = categoriesAdminFile as unknown as CategoriesFile;

/** Catalogue categories + ones created in the admin panel. */
const categoriesDataRaw = [
  ...categoriesBase,
  ...(ADMIN_CATEGORIES.added ?? [])
    .filter((a) => a.slug && a.name && !categoriesBase.some((c) => c.slug === a.slug))
    .map((a) => ({ slug: a.slug, name: a.name, parent: a.parent || null, aliases: [] as string[], alsoIn: [] as string[] })),
] as Array<{ slug: string; name: string; parent: string | null; aliases: string[]; alsoIn: string[] }>;
const MOVED = ((ADMIN_CATEGORIES as unknown as { moved?: Record<string, string | null> }).moved) ?? {};
const categoriesData = categoriesDataRaw.map((c) => (c.slug in MOVED ? { ...c, parent: MOVED[c.slug] } : c));

export type StockStatus = 'In Stock' | 'Pre-Order' | 'Out of Stock' | 'Ask for Availability';

/** Display + schema metadata for each availability state. */
export const STOCK_META: Record<StockStatus, { label: string; note?: string; tone: string; dot: string; schema: string }> = {
  'In Stock': { label: 'In Stock', tone: 'text-emerald-600', dot: 'bg-emerald-500', schema: 'https://schema.org/InStock' },
  'Pre-Order': { label: 'Pre-Order', note: 'Arranged within 1 day', tone: 'text-sky-600', dot: 'bg-sky-500', schema: 'https://schema.org/PreOrder' },
  'Out of Stock': { label: 'Out of Stock', tone: 'text-gray-500', dot: 'bg-gray-400', schema: 'https://schema.org/OutOfStock' },
  'Ask for Availability': { label: 'Ask for Availability', tone: 'text-amber-600', dot: 'bg-amber-500', schema: 'https://schema.org/LimitedAvailability' },
};

const STOCK_CODES: Record<string, StockStatus> = { 'in-stock': 'In Stock', 'pre-order': 'Pre-Order', 'out-of-stock': 'Out of Stock' };

/** data/stock-status.json overrides; otherwise live-site items are in stock and the rest are "ask". */
const ADMIN_STOCK: Record<StockCode, StockStatus> = { 'in-stock': 'In Stock', 'pre-order': 'Pre-Order', 'out-of-stock': 'Out of Stock', ask: 'Ask for Availability' };

function resolveStock(slug: string, liveInStock: boolean | null): StockStatus {
  const adminCode = ADMIN_PRODUCTS.edits[slug]?.stock;
  if (adminCode && ADMIN_STOCK[adminCode]) return ADMIN_STOCK[adminCode];
  const code = (stockData.items as Record<string, string>)[slug];
  if (code && STOCK_CODES[code]) return STOCK_CODES[code];
  return liveInStock ? 'In Stock' : 'Ask for Availability';
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  categorySlug: string;
  /** All WooCommerce categories the product belongs to (child + parent). */
  categorySlugs: string[];
  /** null = price not published — shown as "Call / WhatsApp for Price". */
  priceLkr: number | null;
  /** Optional per-product payment prices configured in admin. */
  cardPriceLkr?: number | null;
  bankPriceLkr?: number | null;
  kokoMonthlyPrice?: number | null;
  kokoFeePercent?: number | null;
  originalPriceLkr?: number;
  discountPercent?: number;
  stockStatus: StockStatus;
  isChristmasOffer?: boolean;
  condition?: 'Brand New' | 'Used';
  /** Null when the live site does not state a warranty. */
  warranty: string | null;
  shortSpecs: string;
  /** Original listing title (live site / client list). */
  fullName: string;
  /** Up to 4 short spec chips (CPU, RAM, storage, display…). */
  keySpecs: string[];
  specs: Record<string, string>;
  highlights: string[];
  image: string;
  gallery: string[];
  sections: ('christmas' | 'featured' | 'latest' | 'bestseller' | 'gaming' | 'budget' | 'components' | 'recommended')[];
  sourceUrl: string | null;
}

export interface Category {
  slug: string;
  name: string;
  /** Short label for the nav bar (falls back to name). */
  navLabel: string;
  /** Lucide icon name, rendered by <CategoryIcon>. */
  icon: string;
  parent: string | null;
  /** Other names this category is known by (search + duplicate detection). */
  aliases: string[];
  /** Extra parents this category is cross-listed under (e.g. Monitors in Components). */
  alsoIn: string[];
  image: string;
  count: number;
  description: string;
}

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  image: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  turnaround: string;
  startingPrice: string;
  image: string;
  features: string[];
}

const BUSINESS_DEFAULTS = {
  name: 'RD Computer Services Minuwangoda',
  brand: 'RD COMPUTERS',
  domain: 'rdcomputers.lk',
  telephone: '077 393 5750',
  whatsapp: 'https://wa.me/94773935750',
  whatsappNumber: '+94 77 393 5750',
  email: 'rdcomputerservices31@gmail.com',
  address: '21/A, Siriwardhana Road, Minuwangoda, Sri Lanka, 11550',
  instagram: 'https://www.instagram.com/rd_computer1',
  facebook: 'https://www.facebook.com/share/1BdiXeZDBV/',
  tiktok: 'https://www.tiktok.com/@rdcomputer1',
  tiktokHandle: '@rdcomputer1',
  instagramHandle: '@rd_computer1',
  mapsUrl: 'https://maps.google.com/?q=21/A+Siriwardhana+Road+Minuwangoda+Sri+Lanka',
  openingHours: '9.30 AM – 6.30 PM',
  developer: 'Harsh Apex Digital Solutions',
  currency: 'LKR',
};

/** Store details: built-in defaults overridden by anything set in the admin panel. */
export const BUSINESS_INFO = (() => {
  const b = { ...BUSINESS_DEFAULTS };
  for (const [k, v] of Object.entries(SITE.business)) if (typeof v === 'string' && v.trim()) (b as Record<string, string>)[k] = v.trim();
  const digits = b.whatsappNumber.replace(/\D/g, '');
  if (digits.length >= 9) b.whatsapp = `https://wa.me/${digits.startsWith('0') ? `94${digits.slice(1)}` : digits}`;
  return b;
})();

/** Card payment fee (3% by default). Applied only when the customer pays by card at checkout —
 *  never on cart totals, quotations or other payment methods. */
export const ONLINE_ORDER_FEE_RATE = SITE.onlineFeePercent / 100;
export const CARD_FEE_PERCENT = SITE.onlineFeePercent;

const ALL_PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash', note: 'Pay in-store or cash on delivery' },
  { id: 'card', label: 'Card', note: 'Visa / Mastercard / Amex' },
  { id: 'bank', label: 'Bank Transfer', note: 'Bank details shared on order confirmation' },
  { id: 'koko', label: 'KOKO', note: 'Buy now, pay in 3 interest-free instalments' },
] as const;

/** Payment methods switched on in the admin panel. */
export const PAYMENT_METHODS = ALL_PAYMENT_METHODS.filter((m) => SITE.payments[m.id] !== false);

export function calcOrderTotals(subtotal: number, paymentMethod?: string) {
  const onlineFee = paymentMethod === 'card' ? Math.round(subtotal * ONLINE_ORDER_FEE_RATE) : 0;
  return { subtotal, onlineFee, total: subtotal + onlineFee };
}

const DEFAULT_ANNOUNCEMENTS = [
  '🎄 Christmas Offers — Brand new laptops from Rs. 189,000 · Free ASUS backpack on selected models',
  '🖨️ HP, Epson & Canon ink tank printers from Rs. 47,500',
  '📞 Call or WhatsApp 077 393 5750 | Open 9.30 AM – 6.30 PM',
  '💳 Cash · Card · Bank Transfer · KOKO accepted',
];

/** Top-bar messages: admin panel list if set, otherwise the defaults. */
export const ANNOUNCEMENTS = SITE.announcements.length ? SITE.announcements : DEFAULT_ANNOUNCEMENTS;

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'christmas-laptops',
    badge: 'CHRISTMAS OFFERS 2026',
    title: 'Power Up Your Day with a New Laptop',
    subtitle: 'Brand new ASUS, Dell & HP laptops from Rs. 189,000 — free ASUS backpack on selected models.',
    ctaLabel: 'Shop Christmas Offers',
    ctaHref: '/shop?tab=offers',
    secondaryLabel: 'WhatsApp Enquiry',
    secondaryHref: 'https://wa.me/94773935750',
    image: '/images/hero-christmas-laptops.webp',
  },
  {
    id: 'printers',
    badge: 'INK TANK PRINTERS',
    title: 'Print Smarter. Work Faster.',
    subtitle: 'Reliable, sharp and built for everyday tasks — HP Smart Tank, Epson EcoTank and Canon PIXMA from Rs. 47,500.',
    ctaLabel: 'Shop Printers',
    ctaHref: '/category/printers',
    secondaryLabel: 'All Products',
    secondaryHref: '/shop',
    image: '/images/promo-printers.webp',
  },
  {
    id: 'pc-builder',
    badge: 'BUILD YOUR OWN PC',
    title: 'Plan Your Custom PC Build',
    subtitle: 'Pick your parts and send the list to us on WhatsApp for a confirmed quotation and compatibility check.',
    ctaLabel: 'Open PC Builder',
    ctaHref: '/shop?tab=pc-builder',
    secondaryLabel: 'Computer Components',
    secondaryHref: '/category/computer-components',
    image: '/images/hero-pc-builder.webp',
  },
  {
    id: 'services',
    badge: 'RD COMPUTER SERVICES',
    title: 'Repairs, Upgrades & Installations',
    subtitle: 'Laptop and desktop repairs, upgrades, CCTV and networking — contact us for a quotation.',
    ctaLabel: 'View Services',
    ctaHref: '/services',
    secondaryLabel: 'Contact Us',
    secondaryHref: '/contact',
    image: '/images/hero-cctv-networking.webp',
  },
];

type Meta = { image: string; description: string; icon: string; navLabel?: string };
const IMG = {
  laptop: '/images/prod-business-laptop.webp', gaming: '/images/promo-gaming-laptops.webp', desktop: '/images/prod-desktop-pc.webp',
  periph: '/images/prod-peripherals.webp', board: '/images/prod-motherboard.webp', monitor: '/images/prod-monitor.webp',
  printer: '/images/prod-printer.webp', gpu: '/images/promo-gpu.webp',
};
const CATEGORY_META: Record<string, Meta> = {
  laptops: { image: IMG.laptop, description: 'Brand new, gaming and used laptops', icon: 'Laptop' },
  'brand-new-laptops': { image: IMG.laptop, description: 'Brand new ASUS, Dell & HP laptops', icon: 'Laptop' },
  'gaming-laptops': { image: IMG.gaming, description: 'Gaming laptops', icon: 'Gamepad2' },
  'used-laptops': { image: IMG.laptop, description: 'Used laptops', icon: 'Laptop' },
  'pos-items': { image: IMG.printer, description: 'POS systems, barcode scanners, receipt printers and cash drawers', icon: 'Printer' },
  'gaming-steering-wheels': { image: IMG.periph, description: 'Gaming steering wheels', icon: 'Gamepad2' },
  'network-switches': { image: '/images/hero-cctv-networking.webp', description: 'Network switches', icon: 'Network' },
  'network-adapters': { image: '/images/hero-cctv-networking.webp', description: 'Network adapters', icon: 'Network' },
  'cctv-cameras': { image: '/images/hero-cctv-networking.webp', description: 'CCTV cameras', icon: 'Webcam' },
  'cctv-accessories': { image: '/images/hero-cctv-networking.webp', description: 'CCTV accessories', icon: 'Webcam' },
  'assembled-pcs': { image: '/images/hero-pc-builder.webp', description: 'Custom assembled desktop PCs', icon: 'Cpu' },
  'branded-pcs': { image: '/images/promo-office-pcs.webp', description: 'Branded desktop PCs (Dell, HP, Lenovo)', icon: 'Monitor' },
  desktops: { image: IMG.desktop, description: 'Pre-built desktop computers', icon: 'Computer' },
  'accessories-cables': { image: IMG.periph, description: 'Accessories, cables & adapters', icon: 'Cable', navLabel: 'Accessories' },
  'computer-components': { image: IMG.board, description: 'CPUs, GPUs, RAM, storage and more', icon: 'Cpu', navLabel: 'Components' },
  'computer-casing': { image: IMG.desktop, description: 'PC casings', icon: 'PcCase' },
  'gaming-gear': { image: IMG.periph, description: 'Gaming gear', icon: 'Joystick' },
  'monitors-displays': { image: IMG.monitor, description: 'Monitors & displays', icon: 'Monitor', navLabel: 'Monitors' },
  printers: { image: IMG.printer, description: 'HP, Epson & Canon ink tank printers', icon: 'Printer' },
  'printer-accessories': { image: IMG.printer, description: 'Toners, cartridges & ink bottles', icon: 'Package' },
  toners: { image: IMG.printer, description: 'Printer toners', icon: 'Package' },
  cartridges: { image: IMG.printer, description: 'Printer ink cartridges', icon: 'Package' },
  'ink-bottles': { image: IMG.printer, description: 'Refill ink bottles for ink tank printers', icon: 'Droplets' },
  processors: { image: IMG.board, description: 'Intel & AMD processors', icon: 'Cpu' },
  'hard-disk-drives': { image: IMG.board, description: 'Internal hard disk drives', icon: 'HardDrive' },
  'cpu-coolers': { image: IMG.board, description: 'Air and liquid CPU coolers', icon: 'Fan' },
  'solid-state-drives': { image: IMG.board, description: 'SATA & NVMe SSDs', icon: 'HardDriveDownload' },
  motherboards: { image: IMG.board, description: 'Motherboards', icon: 'CircuitBoard' },
  'power-supplies': { image: IMG.board, description: 'Power supply units', icon: 'PlugZap' },
  'memory-ram': { image: IMG.board, description: 'Desktop & laptop memory', icon: 'MemoryStick' },
  'optical-disk-drives': { image: IMG.board, description: 'DVD writers & optical drives', icon: 'Disc3' },
  'graphics-cards': { image: IMG.gpu, description: 'Graphics cards', icon: 'Microchip' },
  'gaming-chairs': { image: IMG.periph, description: 'Gaming chairs', icon: 'Armchair' },
  'mouse-mats': { image: IMG.periph, description: 'Mouse mats & desk pads', icon: 'RectangleHorizontal' },
  'usb-rgb-hubs': { image: IMG.periph, description: 'USB & RGB hubs', icon: 'Usb' },
  'cables-adapters': { image: IMG.periph, description: 'Cables & adapters', icon: 'Cable' },
  'network-accessories': { image: '/images/products/cables/network-cable-cat6-10m.webp', description: 'Network cables & accessories', icon: 'Network', navLabel: 'Networking' },
  'network-cables': { image: '/images/products/cables/network-cable-cat6-10m.webp', description: 'Cat6 network cables', icon: 'Cable' },
  'led-strips': { image: IMG.periph, description: 'LED strips', icon: 'Lightbulb' },
  'thermal-paste': { image: IMG.board, description: 'Thermal paste', icon: 'Droplet' },
  'cooling-fans': { image: IMG.board, description: 'Case & cooling fans', icon: 'Fan' },
  'streaming-devices': { image: IMG.periph, description: 'Capture cards & streaming gear', icon: 'Cast' },
  'laptop-cooling-pads': { image: IMG.laptop, description: 'Laptop cooling pads', icon: 'Wind' },
  'gaming-backpacks': { image: IMG.laptop, description: 'Gaming & laptop backpacks', icon: 'Backpack' },
  peripherals: { image: IMG.periph, description: 'Keyboards, mice, headsets & more', icon: 'Keyboard' },
  keyboards: { image: IMG.periph, description: 'Keyboards', icon: 'Keyboard' },
  mice: { image: IMG.periph, description: 'Mouse', icon: 'Mouse' },
  headsets: { image: IMG.periph, description: 'Headsets', icon: 'Headphones' },
  speakers: { image: IMG.periph, description: 'Speakers', icon: 'Speaker' },
  'headset-stands': { image: IMG.periph, description: 'Headset stands', icon: 'Headset' },
  'gaming-controllers': { image: IMG.periph, description: 'Gaming controllers', icon: 'Gamepad2' },
  'external-hard-drives': { image: IMG.periph, description: 'External hard drives', icon: 'HardDrive' },
  'pen-drives': { image: IMG.periph, description: 'USB pen drives and flash drives', icon: 'Usb' },
  webcams: { image: IMG.periph, description: 'Webcams', icon: 'Webcam' },
  microphones: { image: IMG.periph, description: 'Microphones', icon: 'Mic' },
  ups: { image: '/images/products/ups/48-dcp-1200va-ups.webp', description: 'UPS power backup for PCs & offices', icon: 'BatteryCharging' },
  cctv: { image: '/images/products/cctv/56-ezviz-h8c-pro-4g.webp', description: 'CCTV & security cameras', icon: 'Webcam' },
};

/** Children of a category, including cross-listed ones (alsoIn). */
function childrenOf(slug: string) {
  return categoriesData.filter((c) => c.parent === slug || (c.alsoIn as string[]).includes(slug)).map((c) => c.slug);
}

/** The category and every category beneath it (used for filtering and counts). */
export function getDescendantSlugs(slug: string): string[] {
  const out = new Set<string>([slug]);
  const walk = (s: string) =>
    childrenOf(s).forEach((c) => {
      if (!out.has(c)) {
        out.add(c);
        walk(c);
      }
    });
  walk(slug);
  return [...out];
}

/** Root → … → category, for breadcrumbs. */
export function getCategoryPath(slug: string): { slug: string; name: string }[] {
  const path: { slug: string; name: string }[] = [];
  let cur = categoriesData.find((c) => c.slug === slug);
  while (cur) {
    path.unshift({ slug: cur.slug, name: cur.name });
    const parent: string | null = cur.parent;
    cur = parent ? categoriesData.find((c) => c.slug === parent) : undefined;
  }
  return path;
}

/**
 * Sub-categories for navigation. Empty ones (no products yet) are hidden unless includeEmpty is set;
 * their pages still exist, so URLs keep working and they appear automatically once stocked.
 */
export function getSubcategories(slug: string, { includeEmpty = false } = {}): Category[] {
  return childrenOf(slug)
    .map((s) => CATEGORIES.find((c) => c.slug === s))
    .filter((c): c is Category => Boolean(c) && (includeEmpty || (c!.count > 0 && !ADMIN_CATEGORIES.hidden.includes(c!.slug))));
}

/** Top-level order for the nav bar, mega menu and footer. */
export const TOP_LEVEL_ORDER = [
  'laptops', 'desktops', 'computer-components', 'peripherals', 'accessories-cables', 'network-accessories', 'monitors-displays',
  'printers', 'ups', 'cctv', 'gaming-chairs', 'gaming-gear',
];

export const BRANDS: string[] = brandsData.map((b) => b.name);

type RawProduct = (typeof productsData)[number];

function sectionsFor(p: RawProduct): Product['sections'] {
  if (p.categories.includes('laptops')) return ['christmas', 'featured', 'latest'];
  if (p.categories.includes('computer-components')) return ['components', 'featured'];
  return ['featured', 'recommended'];
}

const PRODUCT_IMAGE_FALLBACK = '/images/rd-logo-stacked.webp';

/** Keep product pages visually complete even when a source photo is missing or only one view exists. */
function ensureProductGallery(values?: string[]): string[] {
  const clean = (values ?? []).map((value) => value?.trim()).filter((value): value is string => Boolean(value));
  const primary = clean[0] || PRODUCT_IMAGE_FALLBACK;
  while (clean.length < 3) clean.push(primary);
  return clean.slice(0, 6);
}

/** Real catalogue migrated from rdcomputers.lk (see data/products.json and data/extraction-report.json). */
const BASE_PRODUCTS: Product[] = productsData.map((p) => {
  const cat = categoriesData.find((c) => c.slug === p.primaryCategory);
  // Prefer local copies made by scripts/download-images.mjs; fall back to the original WordPress URLs.
  const localImages = (p as unknown as { localImages?: string[] }).localImages;
  const images = ensureProductGallery(localImages?.length ? localImages : p.images);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    category: cat?.name ?? p.primaryCategory,
    categorySlug: p.primaryCategory,
    categorySlugs: p.categories,
    priceLkr: p.salePriceLkr,
    cardPriceLkr: null,
    bankPriceLkr: null,
    kokoMonthlyPrice: null,
    kokoFeePercent: null,
    originalPriceLkr: p.regularPriceLkr && p.salePriceLkr && p.regularPriceLkr > p.salePriceLkr ? p.regularPriceLkr : undefined,
    discountPercent: p.discountPercent > 0 ? p.discountPercent : undefined,
    stockStatus: resolveStock(p.slug, p.inStock),
    isChristmasOffer: p.categories.includes('laptops') && !!p.regularPriceLkr && !!p.salePriceLkr && p.regularPriceLkr > p.salePriceLkr,
    condition: (p.condition ?? undefined) as Product['condition'],
    warranty: p.warranty,
    shortSpecs: p.shortDescription.slice(0, 4).join(' • '),
    fullName: p.fullName,
    keySpecs: p.keySpecs,
    specs: p.specs as unknown as Record<string, string>,
    highlights: p.shortDescription,
    image: images[0],
    gallery: images,
    sections: sectionsFor(p),
    sourceUrl: p.sourceUrl,
  };
});

/** Apply admin-panel edits (price, stock, name, photos, hide…) to a product. */
function applyEdit(p: Product): Product {
  const e = ADMIN_PRODUCTS.edits[p.slug];
  if (!e) return p;
  const out: Product = { ...p };
  if (e.name?.trim()) out.name = e.name.trim();
  if (e.brand?.trim()) out.brand = e.brand.trim();
  if (e.warranty !== undefined) out.warranty = e.warranty?.trim() || null;
  if (e.keySpecs) out.keySpecs = e.keySpecs.filter(Boolean).slice(0, 6);
  if (e.specs) out.specs = Object.fromEntries(Object.entries(e.specs).map(([key, value]) => [key.trim(), value.trim()]).filter(([key, value]) => key && value));
  if (e.highlights) { out.highlights = e.highlights.filter(Boolean); out.shortSpecs = out.highlights.slice(0, 4).join(' • '); }
  if (e.images?.length) { const images = ensureProductGallery(e.images); out.image = images[0]; out.gallery = images; }
  if (e.category && categoriesData.some((c) => c.slug === e.category)) {
    const chain: string[] = [];
    let cur: string | null = e.category;
    while (cur) { chain.push(cur); cur = categoriesData.find((c) => c.slug === cur)?.parent ?? null; }
    out.categorySlug = e.category;
    out.categorySlugs = chain;
    out.category = categoriesData.find((c) => c.slug === e.category)?.name ?? out.category;
  }
  if (e.price !== undefined) out.priceLkr = e.price && e.price > 0 ? Math.round(e.price) : null;
  if (e.cardPrice !== undefined) out.cardPriceLkr = e.cardPrice && e.cardPrice > 0 ? Math.round(e.cardPrice) : null;
  if (e.bankPrice !== undefined) out.bankPriceLkr = e.bankPrice && e.bankPrice > 0 ? Math.round(e.bankPrice) : null;
  if (e.kokoMonthlyPrice !== undefined) out.kokoMonthlyPrice = e.kokoMonthlyPrice !== null && e.kokoMonthlyPrice > 0 ? Math.round(e.kokoMonthlyPrice) : null;
  if (e.kokoFeePercent !== undefined) out.kokoFeePercent = e.kokoFeePercent !== null && e.kokoFeePercent >= 0 ? Number(e.kokoFeePercent) : null;
  if (e.oldPrice !== undefined || e.price !== undefined) {
    const old = e.oldPrice !== undefined ? e.oldPrice : p.originalPriceLkr ?? null;
    out.originalPriceLkr = old && out.priceLkr && old > out.priceLkr ? Math.round(old) : undefined;
    out.discountPercent = out.originalPriceLkr && out.priceLkr ? Math.round((1 - out.priceLkr / out.originalPriceLkr) * 100) || undefined : undefined;
  }
  if (e.christmasOffer !== undefined) out.isChristmasOffer = e.christmasOffer;
  else if (e.price !== undefined || e.oldPrice !== undefined) out.isChristmasOffer = p.categorySlugs.includes('laptops') && !!out.originalPriceLkr;
  return out;
}

/** Products created in the admin panel. */
const ADDED_PRODUCTS: Product[] = ADMIN_PRODUCTS.added
  .filter((a) => a.slug && a.name && !BASE_PRODUCTS.some((b) => b.slug === a.slug))
  .map((a) => {
    const chain: string[] = [];
    let cur: string | null = categoriesData.some((c) => c.slug === a.category) ? a.category : 'accessories-cables';
    while (cur) { chain.push(cur); cur = categoriesData.find((c) => c.slug === cur)?.parent ?? null; }
    const images = ensureProductGallery(a.images);
    const base: Product = {
      id: `admin-${a.slug}`, slug: a.slug, name: a.name, brand: a.brand ?? '',
      category: categoriesData.find((c) => c.slug === chain[0])?.name ?? chain[0], categorySlug: chain[0], categorySlugs: chain,
      priceLkr: a.price && a.price > 0 ? a.price : null,
      cardPriceLkr: a.cardPrice && a.cardPrice > 0 ? a.cardPrice : null,
      bankPriceLkr: a.bankPrice && a.bankPrice > 0 ? a.bankPrice : null,
      kokoMonthlyPrice: a.kokoMonthlyPrice && a.kokoMonthlyPrice > 0 ? Math.round(a.kokoMonthlyPrice) : null,
      kokoFeePercent: a.kokoFeePercent !== null && a.kokoFeePercent !== undefined ? a.kokoFeePercent : null,
      stockStatus: 'Ask for Availability',
      warranty: a.warranty ?? null, shortSpecs: (a.highlights ?? []).slice(0, 4).join(' • '), fullName: a.name,
      keySpecs: a.keySpecs ?? [], specs: a.specs ?? {}, highlights: a.highlights ?? [], image: images[0], gallery: images,
      sections: chain.includes('laptops') ? ['christmas', 'featured', 'latest'] : ['featured', 'recommended'], sourceUrl: null,
    };
    return applyEdit({ ...base, stockStatus: resolveStock(a.slug, null) });
  })
  .map((p) => {
    const a = ADMIN_PRODUCTS.added.find((x) => x.slug === p.slug)!;
    const old = a.oldPrice && p.priceLkr && a.oldPrice > p.priceLkr ? a.oldPrice : undefined;
    return { ...p, originalPriceLkr: p.originalPriceLkr ?? old, discountPercent: p.discountPercent ?? (old && p.priceLkr ? Math.round((1 - p.priceLkr / old) * 100) : undefined), stockStatus: a.stock ? ADMIN_STOCK[a.stock] : p.stockStatus };
  });

/** Every product shown on the site: catalogue + admin-added, with admin edits applied and hidden ones removed. */
export const PRODUCTS: Product[] = [...BASE_PRODUCTS.map(applyEdit), ...ADDED_PRODUCTS].filter(
  (p) => !ADMIN_PRODUCTS.edits[p.slug]?.hidden && !ADMIN_PRODUCTS.edits[p.slug]?.deleted && !ADMIN_PRODUCTS.added.find((a) => a.slug === p.slug)?.hidden,
);

/** For the admin panel: every product including hidden ones. */
export const ALL_PRODUCTS_FOR_ADMIN: Product[] = [...BASE_PRODUCTS.map(applyEdit), ...ADDED_PRODUCTS];

/** Unified category tree: live-site categories + client-added ones (data/categories.json). Count = real products in the category or below it. */
export const CATEGORIES: Category[] = categoriesData.map((c) => {
  const meta = CATEGORY_META[c.slug];
  const slugs = new Set(getDescendantSlugs(c.slug));
  return {
    slug: c.slug,
    name: ADMIN_CATEGORIES.renamed[c.slug]?.trim() || c.name,
    navLabel: ADMIN_CATEGORIES.renamed[c.slug]?.trim() || meta?.navLabel || c.name,
    icon: meta?.icon ?? 'LayoutGrid',
    parent: c.parent,
    aliases: c.aliases as string[],
    alsoIn: c.alsoIn as string[],
    image: meta?.image ?? IMG.laptop,
    count: PRODUCTS.filter((p) => p.categorySlugs.some((s) => slugs.has(s))).length,
    description: meta?.description ?? c.name,
  };
});

/** Every top-level category, including empty ones. */
export const ALL_TOP_LEVEL_CATEGORIES: Category[] = [
  ...TOP_LEVEL_ORDER.map((s) => CATEGORIES.find((c) => c.slug === s)).filter((c): c is Category => Boolean(c)),
  ...CATEGORIES.filter((c) => !c.parent && !TOP_LEVEL_ORDER.includes(c.slug)),
];

/** Top-level categories shown in navigation: only those with products. */
export const TOP_LEVEL_CATEGORIES: Category[] = ALL_TOP_LEVEL_CATEGORIES.filter((c) => c.count > 0 && !ADMIN_CATEGORIES.hidden.includes(c.slug));
export const isCategoryHidden = (slug: string) => ADMIN_CATEGORIES.hidden.includes(slug);

/** Products currently on sale (regular price above selling price). */
export const isOnSale = (p: Product) => p.priceLkr !== null && !!p.originalPriceLkr && p.originalPriceLkr > p.priceLkr;

/** Can be added to the cart / ordered online (has a price and is not out of stock). */
export const canOrderOnline = (p: Pick<Product, 'priceLkr' | 'stockStatus'>) => p.priceLkr !== null && p.stockStatus !== 'Out of Stock';

/** Price label used everywhere a price is shown. */
export const priceLabel = (p: Pick<Product, 'priceLkr'>) => (p.priceLkr === null ? 'Call / WhatsApp for Price' : formatLkr(p.priceLkr));

export function priceEnquiryUrl(p: Pick<Product, 'name'>) {
  return buildWhatsAppOrderUrl(`Hello RD Computers, what is the price and availability of:\n• ${p.name}`);
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'computer-repairs',
    title: 'Computer & Laptop Repairs',
    subtitle: 'Chip-Level Diagnostics & Fast Turnaround',
    description: 'Board-level motherboard repair, hinge restoration, LCD/keyboard replacement, liquid-damage recovery and thermal repasting for all major laptop & desktop brands.',
    turnaround: 'Repairs',
    startingPrice: 'Quotation on request',
    image: '/images/svc-repair-assembly.webp',
    features: ['Genuine replacement parts', 'Thermal paste & fan servicing', 'OS & data recovery'],
  },
  {
    id: 'custom-pc-assembly',
    title: 'Custom PC Assembly',
    subtitle: 'Precision Builds & Stress Testing',
    description: 'Professional workstation and gaming PC assembly with clean cable management, BIOS tuning, XMP/EXPO optimization and 24-hour thermal burn-in testing.',
    turnaround: 'PC Assembly',
    startingPrice: 'Quotation on request',
    image: '/images/hero-pc-builder.webp',
    features: ['Compatibility verification', 'Clean hidden cable routing', 'Driver & BIOS configuration'],
  },
  {
    id: 'networking-solutions',
    title: 'Enterprise & Home Networking',
    subtitle: 'Structured Cabling & Zero-Dead-Zone Wi-Fi',
    description: 'Cat6/Cat6A structured office cabling, server rack patching, PoE switch deployment, VLAN segmentation and seamless Wi-Fi 6/7 mesh coverage.',
    turnaround: 'Networking',
    startingPrice: 'Quotation on request',
    image: '/images/svc-cctv-network.webp',
    features: ['Office & retail rack setup', 'Wi-Fi heat-map optimization', 'Fibre & router failover'],
  },
  {
    id: 'cctv-installations',
    title: 'CCTV Security Installations',
    subtitle: 'HD & IP Surveillance with Mobile Viewing',
    description: 'End-to-end CCTV installation for homes, shops, warehouses and offices in Minuwangoda and Gampaha District with smartphone live-view configuration.',
    turnaround: 'CCTV',
    startingPrice: 'Quotation on request',
    image: '/images/hero-cctv-networking.webp',
    features: ['Color night-vision cameras', 'Clean concealed wiring', 'Remote phone & PC viewing'],
  },
  {
    id: 'hardware-upgrades',
    title: 'RAM, SSD & GPU Upgrades',
    subtitle: 'Instant Speed Boost Without Replacing Your PC',
    description: 'Upgrade older laptops and desktops with NVMe/SATA SSDs, dual-channel DDR4/DDR5 RAM, higher-wattage PSUs and modern graphics cards with full data migration.',
    turnaround: 'Upgrades',
    startingPrice: 'Quotation on request',
    image: '/images/prod-ram-ssd.webp',
    features: ['OS cloning with zero data loss', 'Compatibility check on-site', 'Old-part health check'],
  },
  {
    id: 'wholesale-it-supply',
    title: 'Wholesale & Corporate IT Supply',
    subtitle: 'Bulk Hardware for Schools, Offices & Resellers',
    description: 'Dedicated B2B pricing for offices, academies, and retail partners across Sri Lanka with GST/VAT invoicing and priority warranty support.',
    turnaround: 'Corporate Supply',
    startingPrice: 'Quotation on request',
    image: '/images/hero-christmas-laptops.webp',
    features: ['Bulk laptop & desktop orders', 'Printers & consumables', 'Priority warranty handling'],
  },
];

export interface PCBuilderPart {
  id: string;
  name: string;
  brand: string;
  /** Only set for parts sold on the live site; others are quoted on WhatsApp. */
  priceLkr?: number;
  socket?: 'LGA1700' | 'AM5';
  ramType?: 'DDR4' | 'DDR5';
  wattage?: number;
  note: string;
}

export const PC_BUILDER_PARTS: Record<string, PCBuilderPart[]> = {
  cpu: [
    { id: 'cpu-i5-14600k', name: 'Intel Core i5-14600K (14C/20T)', brand: 'Intel', socket: 'LGA1700', wattage: 125, note: 'LGA1700 • High-FPS & Productivity' },
    { id: 'cpu-i7-14700k', name: 'Intel Core i7-14700K (20C/28T)', brand: 'Intel', socket: 'LGA1700', wattage: 150, note: 'LGA1700 • Creator & Enthusiast' },
    { id: 'cpu-r5-7600x', name: 'AMD Ryzen 5 7600X (6C/12T)', brand: 'AMD', socket: 'AM5', wattage: 105, note: 'AM5 • Value DDR5 Gaming' },
    { id: 'cpu-r7-7800x3d', name: 'AMD Ryzen 7 7800X3D (8C/16T)', brand: 'AMD', socket: 'AM5', wattage: 120, note: 'AM5 • 3D V-Cache Gaming King' },
  ],
  motherboard: [
    { id: 'mobo-b760-d5', name: 'ASUS ROG Strix B760-F WiFi (DDR5)', brand: 'ASUS', socket: 'LGA1700', ramType: 'DDR5', note: 'LGA1700 • DDR5 • Wi-Fi 6E' },
    { id: 'mobo-b760-d4', name: 'MSI PRO B760M-A WiFi (DDR4)', brand: 'MSI', socket: 'LGA1700', ramType: 'DDR4', note: 'LGA1700 • DDR4 • Micro-ATX' },
    { id: 'mobo-b650-tomahawk', name: 'MSI MAG B650 Tomahawk WiFi', brand: 'MSI', socket: 'AM5', ramType: 'DDR5', note: 'AM5 • DDR5 • 3x M.2' },
    { id: 'mobo-b650m-plus', name: 'ASUS TUF Gaming B650M-Plus WiFi', brand: 'ASUS', socket: 'AM5', ramType: 'DDR5', note: 'AM5 • DDR5 • Micro-ATX' },
  ],
  gpu: [
    { id: 'gpu-rtx3050', name: 'ASUS Dual RTX 3050 6GB', brand: 'NVIDIA', wattage: 70, note: '1080p Esports & Entry Editing' },
    { id: 'gpu-rtx4060', name: 'MSI Ventus 2X RTX 4060 8GB', brand: 'NVIDIA', wattage: 115, note: '1080p Ultra + DLSS 3' },
    { id: 'gpu-rtx4060ti', name: 'ASUS Dual RTX 4060 Ti 8GB', brand: 'NVIDIA', wattage: 160, note: '1080p/1440p High Refresh' },
    { id: 'gpu-rtx4070s', name: 'MSI Gaming X Slim RTX 4070 Super 12GB', brand: 'NVIDIA', wattage: 220, note: '1440p/4K Max + AI Rendering' },
  ],
  ram: [
    { id: 'ram-16-d4', name: '16GB (2x8GB) DDR4 3200MHz', brand: 'Corsair', ramType: 'DDR4', note: 'Dual-Channel DDR4' },
    { id: 'ram-16-d5', name: '16GB (1x16GB) DDR5 5600MHz', brand: 'Kingston', ramType: 'DDR5', note: 'DDR5 Standard' },
    { id: 'ram-32-d5', name: '32GB (2x16GB) DDR5 6000MHz CL30', brand: 'Corsair', ramType: 'DDR5', note: 'Dual-Channel DDR5 Enthusiast' },
  ],
  storage: [
    { id: 'ssd-500-g4', name: '500GB PCIe 4.0 NVMe M.2 SSD', brand: 'WD', note: 'Up to 5,000 MB/s' },
    { id: 'ssd-1tb-g4', name: '1TB Pro 990 PCIe 4.0 NVMe SSD', brand: 'Samsung', note: 'Up to 7,450 MB/s' },
    { id: 'ssd-2tb-g4', name: '2TB PCIe 4.0 NVMe M.2 SSD', brand: 'Kingston', note: 'Massive Creator Library' },
  ],
  psu: [
    { id: 'psu-550', name: '550W 80+ Bronze Certified PSU', brand: 'ASUS', wattage: 550, note: 'Ideal for RTX 3050 / 4060' },
    { id: 'psu-750', name: '750W 80+ Gold Fully Modular PSU', brand: 'MSI', wattage: 750, note: 'Ideal for RTX 4060 Ti / 4070 Super' },
    { id: 'psu-850', name: '850W 80+ Gold ATX 3.0 PCIe 5.0', brand: 'ASUS', wattage: 850, note: 'High-Headroom 12VHPWR Ready' },
  ],
  casing: [
    { id: 'case-gamdias-aura-gc5', name: 'Gamdias Aura GC5 Elite ARGB Mid-Tower (White)', brand: 'GAMDIAS', priceLkr: 14900, note: 'In stock • ATX Mid Tower' },
    { id: 'case-other', name: 'Other casing — ask for options', brand: '', note: 'Quoted on WhatsApp' },
  ],
  cooling: [
    { id: 'cool-air-tower', name: 'Single-Tower 120mm ARGB Air Cooler', brand: 'DeepCool', note: 'Up to 180W TDP' },
    { id: 'cool-aio-240', name: '240mm Liquid AIO Cooler ARGB', brand: 'ASUS', note: 'Quiet High-TDP Cooling' },
    { id: 'cool-aio-360', name: '360mm Performance Liquid AIO Cooler', brand: 'MSI', note: 'Extreme i7/Ryzen 9 Cooling' },
  ],
};

export function formatLkr(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-LK')}`;
}

export function buildWhatsAppOrderUrl(message: string): string {
  return `${BUSINESS_INFO.whatsapp}?text=${encodeURIComponent(message)}`;
}
