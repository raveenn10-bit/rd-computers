import { SITE } from '@/data/site';
import { formatLkr, type Product } from '@/data/catalog';

const roundToTen = (amount: number) => Math.ceil(amount / 10) * 10;

export type PaymentPricing = Pick<Product, 'priceLkr' | 'cardPriceLkr' | 'bankPriceLkr' | 'kokoMonthlyPrice' | 'kokoFeePercent'>;

export function getPaymentUnitPrice(product: PaymentPricing, method: string): number | null {
  const cash = product.priceLkr;
  if (cash === null) return null;
  if (method === 'card') {
    if (typeof product.cardPriceLkr === 'number' && product.cardPriceLkr > 0) return product.cardPriceLkr;
    const fee = SITE.priceAdjust.card;
    return typeof fee === 'number' ? roundToTen(cash * (1 + fee / 100)) : cash;
  }
  if (method === 'bank') {
    if (typeof product.bankPriceLkr === 'number' && product.bankPriceLkr > 0) return product.bankPriceLkr;
    const fee = SITE.priceAdjust.bank;
    return typeof fee === 'number' ? roundToTen(cash * (1 + fee / 100)) : cash;
  }
  if (method === 'koko') return getKokoPricing(product)?.total ?? cash;
  return cash;
}

export function getKokoPricing(product: PaymentPricing) {
  if (product.priceLkr === null || SITE.payments.koko === false) return null;
  if (typeof product.kokoMonthlyPrice === 'number' && product.kokoMonthlyPrice > 0) {
    const monthly = Math.round(product.kokoMonthlyPrice);
    return { total: monthly * 3, monthly };
  }
  const fee = product.kokoFeePercent ?? SITE.priceAdjust.koko;
  if (typeof fee !== 'number' || fee < 0) return null;
  const total = roundToTen(product.priceLkr * (1 + fee / 100));
  return { total, monthly: Math.ceil(total / 3) };
}

/** Product payment prices with a clear KOKO 3-instalment breakdown. */
export function PaymentPriceTable({ product }: { product: PaymentPricing }) {
  const cash = product.priceLkr;
  if (cash === null) return null;

  const adjusted = (method: 'card' | 'bank', explicit?: number | null) => {
    if (SITE.payments[method] === false) return null;
    if (typeof explicit === 'number' && explicit > 0) return explicit;
    const rate = SITE.priceAdjust[method];
    return typeof rate === 'number' ? roundToTen(cash * (1 + rate / 100)) : null;
  };

  const card = adjusted('card', product.cardPriceLkr);
  const bank = adjusted('bank', product.bankPriceLkr);
  const koko = getKokoPricing(product);

  return (
    <div className="mt-5 max-w-md overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm" aria-label="Payment prices">
      <div className="flex items-center justify-between bg-[#101114] px-4 py-3 text-white">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/60">Best price</p>
          <p className="text-sm font-semibold">Cash price</p>
        </div>
        <span className="font-heading text-lg font-bold">{formatLkr(cash)}</span>
      </div>

      <div className="divide-y divide-gray-100">
        {card !== null && (
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm font-medium text-gray-600">Card price</span>
            <span className="font-semibold text-[#101114]">{formatLkr(card)}</span>
          </div>
        )}
        {bank !== null && (
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-sm font-medium text-gray-600">Bank transfer price</span>
            <span className="font-semibold text-[#101114]">{formatLkr(bank)}</span>
          </div>
        )}
        {koko && (
          <div className="koko-row bg-gradient-to-r from-[#fff8e1] to-white px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm font-bold text-[#101114]">
                KOKO

              </span>
              <span className="font-semibold text-[#101114]">{formatLkr(koko.total)}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between koko-box rounded-xl border border-[#F5C542]/40 bg-white px-3 py-2">
              <span className="text-xs font-semibold text-gray-500">Pay in 3 monthly instalments</span>
              <span className="font-heading text-base font-extrabold text-[#D71920]">3 × {formatLkr(koko.monthly)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
