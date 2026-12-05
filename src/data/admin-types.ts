/** Shapes of the admin-editable override files in data/admin/. Shared by the site and the /admin panel. */

export type StockCode = 'in-stock' | 'pre-order' | 'out-of-stock' | 'ask';

export interface ProductEdit {
  name?: string;
  /** Selling price (Rs.). null = "Call / WhatsApp for price". */
  price?: number | null;
  /** Old price shown crossed out. null/0 = no discount. */
  oldPrice?: number | null;
  /** Optional payment-method prices. Empty values fall back to the store-wide adjustment. */
  cardPrice?: number | null;
  bankPrice?: number | null;
  /** Exact monthly KOKO instalment amount in rupees. */
  kokoMonthlyPrice?: number | null;
  /** Legacy percentage; kept for older saved products. */
  kokoFeePercent?: number | null;
  stock?: StockCode;
  hidden?: boolean;
  /** Removed from the website and from the admin list (can be restored from "Deleted"). */
  deleted?: boolean;
  warranty?: string | null;
  keySpecs?: string[];
  /** Custom technical specification rows shown on the product page. */
  specs?: Record<string, string>;
  highlights?: string[];
  images?: string[];
  brand?: string;
  category?: string;
  christmasOffer?: boolean;
}

export interface AddedProduct extends ProductEdit {
  slug: string;
  name: string;
  price: number | null;
  category: string;
  brand: string;
  images: string[];
  createdAt: string;
}

export interface ProductsFile {
  _readme?: string;
  edits: Record<string, ProductEdit>;
  added: AddedProduct[];
}

export interface CategoriesFile {
  _readme?: string;
  hidden: string[];
  renamed: Record<string, string>;
  /** Categories created in the admin panel. */
  added?: { slug: string; name: string; parent: string | null }[];
}

export interface SiteFile {
  _readme?: string;
  business: Partial<{
    name: string; telephone: string; whatsappNumber: string; email: string; address: string; mapsUrl: string;
    openingHours: string; facebook: string; instagram: string; instagramHandle: string; tiktok: string; tiktokHandle: string;
  }>;
  announcements: string[];
  hero: Partial<{ tag: string; line1: string; line2: string; line3: string; text: string; primaryLabel: string; secondaryLabel: string }>;
  christmasSale: Partial<{ kicker: string; title: string; body: string; countdownTo: string; point1Title: string; point1Body: string; point2Title: string; point2Body: string }>;
  onlineFeePercent: number | null;
  payments: Partial<Record<'cash' | 'card' | 'bank' | 'koko', boolean>>;
  /** Extra % over the cash price for each payment method; null/missing = not shown. */
  priceAdjust?: Partial<Record<'card' | 'bank' | 'koko', number | null>>;
  paymentSettings?: Partial<{
    cashAdvancePercent: number;
    bankName: string;
    bankBranch: string;
    bankAccountName: string;
    bankAccountNumber: string;
    cardPaymentUrl: string;
    kokoPaymentUrl: string;
  }>;
  darkPalette?: string;
  /** Show the maintenance page to visitors (admin still works). */
  maintenance?: boolean;
  christmas: Partial<Record<'snow' | 'lights' | 'trees' | 'bells' | 'gifts' | 'bokeh', boolean>>;
}

export const ADMIN_FILES = {
  site: 'data/admin/site.json',
  products: 'data/admin/products.json',
  categories: 'data/admin/categories.json',
} as const;
export type AdminFileKey = keyof typeof ADMIN_FILES;
