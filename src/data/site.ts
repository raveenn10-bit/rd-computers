import siteFile from '../../data/admin/site.json';
import type { SiteFile } from '@/data/admin-types';

/** Admin-editable site settings (data/admin/site.json) merged over the built-in defaults. */
const raw = siteFile as unknown as SiteFile;
const pick = <T extends object>(defaults: T, over: Partial<T> | undefined): T => {
  const out = { ...defaults };
  for (const [k, v] of Object.entries(over ?? {})) {
    if (v !== undefined && v !== null && !(typeof v === 'string' && v.trim() === '')) (out as Record<string, unknown>)[k] = v;
  }
  return out;
};

export const HERO_DEFAULTS = {
  tag: 'Christmas offers are on',
  line1: 'Laptops, printers',
  line2: 'and PC parts in',
  line3: 'Minuwangoda.',
  text: 'Brand new ASUS, Dell and HP laptops from Rs. 189,000. Ink tank printers from Rs. 47,500. Repairs and upgrades done in our shop.',
  primaryLabel: 'See the offers',
  secondaryLabel: 'Get a quotation',
};

export const SALE_DEFAULTS = {
  kicker: 'Unwrap the savings',
  title: 'Christmas Mega Sale 2026',
  body: 'Brand new laptops from Rs. 189,000 and ink tank printers from Rs. 47,500 — while stocks last.',
  countdownTo: '2026-12-25',
  point1Title: 'A Merry Tech Christmas',
  point1Body: 'This season’s laptop, gaming PC and component deals at RD Computers Minuwangoda.',
  point2Title: 'Free ASUS Backpack',
  point2Body: 'Selected ASUS Vivobook models include a free backpack. Check each product for its warranty and inclusions.',
};

export const CHRISTMAS_DEFAULTS = { snow: true, lights: true, trees: true, bells: true, gifts: true, bokeh: true };
export const PAYMENT_DEFAULTS = { cash: true, card: true, bank: true, koko: true };
export const PAYMENT_SETTINGS_DEFAULTS = {
  cashAdvancePercent: 20,
  bankName: '',
  bankBranch: '',
  bankAccountName: '',
  bankAccountNumber: '',
  cardPaymentUrl: '',
  kokoPaymentUrl: '',
};

export const SITE = {
  hero: pick(HERO_DEFAULTS, raw.hero),
  christmasSale: pick(SALE_DEFAULTS, raw.christmasSale),
  christmas: pick(CHRISTMAS_DEFAULTS, raw.christmas),
  payments: pick(PAYMENT_DEFAULTS, raw.payments),
  paymentSettings: pick(PAYMENT_SETTINGS_DEFAULTS, raw.paymentSettings),
  announcements: (raw.announcements ?? []).map((a) => a.trim()).filter(Boolean),
  onlineFeePercent: typeof raw.onlineFeePercent === 'number' && raw.onlineFeePercent >= 0 && raw.onlineFeePercent <= 20 ? raw.onlineFeePercent : 3,
  business: raw.business ?? {},
  maintenance: raw.maintenance === true,
  darkPalette: ['crimson', 'midnight', 'graphite', 'navy', 'wine'].includes(raw.darkPalette ?? '') ? raw.darkPalette! : 'crimson',
  priceAdjust: Object.fromEntries(Object.entries(raw.priceAdjust ?? {}).filter(([, v]) => typeof v === 'number' && v >= 0 && v <= 50)) as Partial<Record<'card' | 'bank' | 'koko', number>>,
};
