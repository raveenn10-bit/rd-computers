import { SITE } from '@/data/site';
import Image from 'next/image';

const CARD_LOGOS = [
  { src: '/images/payments/visa.svg', alt: 'Visa' },
  { src: '/images/payments/mastercard.svg', alt: 'Mastercard' },
  { src: '/images/payments/amex.svg', alt: 'American Express' },
];

/** Badge sizes: sm for checkout cards, md for footer. */
export function CardLogos({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const h = size === 'sm' ? 'h-5' : 'h-7';
  return (
    <span className="inline-flex items-center gap-1.5">
      {CARD_LOGOS.map((l) => (
        <Image key={l.alt} src={l.src} alt={l.alt} width={750} height={471} className={`${h} w-auto rounded-[3px]`} />
      ))}
    </span>
  );
}

export function KokoLogo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  // Replace with the official KOKO artwork at /images/payments/koko.svg when supplied.
  const h = size === 'sm' ? 'h-5 text-[10px] px-2' : 'h-7 text-xs px-3';
  return (
    <span className={`${h} inline-flex items-center rounded-[3px] border border-gray-300 bg-white font-heading font-extrabold tracking-wider text-[#101114]`}>
      KOKO
    </span>
  );
}

export const PAYMENT_BADGES = [
  { id: 'cash', src: '/images/payments/badge-cash.webp', alt: 'Cash', w: 309 },
  { id: 'visa', src: '/images/payments/badge-visa.webp', alt: 'Visa', w: 233 },
  { id: 'mastercard', src: '/images/payments/badge-mastercard.webp', alt: 'Mastercard', w: 197 },
  { id: 'amex', src: '/images/payments/badge-american-express.webp', alt: 'American Express', w: 245 },
  { id: 'bank', src: '/images/payments/badge-bank-transfer.webp', alt: 'Bank Transfer', w: 358 },
  { id: 'koko', src: '/images/payments/badge-koko-v2.webp', alt: 'KOKO – Buy now, pay later', w: 272 },
] as const;

/** Badges for the payment methods switched on in the admin panel. */
const ENABLED_BADGES = PAYMENT_BADGES.filter((b) => {
  const method = b.id === 'visa' || b.id === 'mastercard' || b.id === 'amex' ? 'card' : b.id;
  return SITE.payments[method as keyof typeof SITE.payments] !== false;
});

/**
 * Footer row of accepted payment methods (official badge artwork).
 * Mobile: even 3 × 2 grid so nothing is left orphaned on its own line. sm+: single row.
 */
export function PaymentLogos() {
  return (
    <ul className="grid grid-cols-3 gap-1.5 w-full sm:w-auto sm:flex sm:flex-wrap sm:items-center sm:gap-2" aria-label="Accepted payment methods">
      {ENABLED_BADGES.map((b) => (
        <li key={b.id} className="flex items-center justify-center rounded-lg bg-white/[0.04] ring-1 ring-white/10 p-1 sm:p-0 sm:bg-transparent sm:ring-0">
          <Image src={b.src} alt={b.alt} title={b.alt} width={b.w} height={120}
            className="h-6 sm:h-7 w-auto max-w-full object-contain drop-shadow-sm transition-transform duration-200 hover:-translate-y-0.5" />
        </li>
      ))}
    </ul>
  );
}

/** Compact strip for product pages: "Pay with" + small badges. */
export function PaymentBadgesInline({ className = '' }: { className?: string }) {
  return (
    <div className={`pay-strip rounded-xl border border-gray-200 bg-gray-50/70 p-3 ${className}`}>
      <p className="text-xs font-semibold text-gray-600 mb-2">Pay with</p>
      <ul className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:items-center" aria-label="Accepted payment methods">
        {ENABLED_BADGES.map((b) => (
          <li key={b.id} className="flex items-center justify-center rounded-md bg-white p-1 ring-1 ring-gray-200 sm:p-0 sm:ring-0 sm:bg-transparent">
            <Image src={b.src} alt={b.alt} title={b.alt} width={b.w} height={120} className="h-7 w-auto max-w-full object-contain" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PaymentMethodLogo({ id }: { id: string }) {
  const ids = id === 'card' ? ['visa', 'mastercard', 'amex'] : [id];
  const items = PAYMENT_BADGES.filter((b) => ids.includes(b.id));
  if (!items.length) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {items.map((b) => (
        <Image key={b.id} src={b.src} alt={b.alt} width={b.w} height={120} className="h-5 w-auto" />
      ))}
    </span>
  );
}
