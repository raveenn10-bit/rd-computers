import { SITE } from '@/data/site';
import { formatLkr } from '@/data/catalog';

const ROWS = [
  { id: 'card', label: 'Card price' },
  { id: 'bank', label: 'Bank transfer price' },
  { id: 'koko', label: 'KOKO price' },
] as const;

/** Cash / Card / Bank / KOKO prices. Non-cash rows appear only when admin sets a % for them. */
export function PaymentPriceTable({ price }: { price: number | null }) {
  if (price === null) return null;
  const rows = ROWS.filter((r) => SITE.payments[r.id] !== false && typeof SITE.priceAdjust[r.id] === 'number');
  if (rows.length === 0) return null;
  const round = (n: number) => Math.ceil(n / 10) * 10;
  return (
    <div className="mt-4 max-w-sm overflow-hidden rounded-xl border border-gray-200 text-sm">
      <div className="flex justify-between bg-[#F4F5F7] px-4 py-2.5">
        <span className="font-semibold text-[#101114]">Cash price</span>
        <span className="font-bold text-[#D71920]">{formatLkr(price)}</span>
      </div>
      {rows.map((r) => (
        <div key={r.id} className="flex justify-between border-t border-gray-200 px-4 py-2.5">
          <span className="text-gray-600">{r.label}</span>
          <span className="font-semibold text-[#101114]">{formatLkr(round(price * (1 + (SITE.priceAdjust[r.id] as number) / 100)))}</span>
        </div>
      ))}
    </div>
  );
}
