import Image from 'next/image';
import { Banknote, Landmark } from 'lucide-react';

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

function Pill({ icon: Icon, label }: { icon: typeof Banknote; label: string }) {
  return (
    <span className="h-7 inline-flex items-center gap-1.5 rounded-[3px] bg-white px-2.5 text-[11px] font-bold text-[#101114]">
      <Icon className="w-4 h-4 text-emerald-600" /> {label}
    </span>
  );
}

/** Full row of accepted payment methods: Cash, Card brands, Bank Transfer, KOKO. */
export function PaymentLogos() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Pill icon={Banknote} label="Cash" />
      <CardLogos />
      <Pill icon={Landmark} label="Bank Transfer" />
      <KokoLogo />
    </div>
  );
}

export function PaymentMethodLogo({ id }: { id: string }) {
  if (id === 'card') return <CardLogos size="sm" />;
  if (id === 'koko') return <KokoLogo size="sm" />;
  if (id === 'bank') return <Landmark className="w-5 h-5 text-[#101114]" />;
  return <Banknote className="w-5 h-5 text-emerald-600" />;
}
