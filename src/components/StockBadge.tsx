import { STOCK_META, type StockStatus } from '@/data/catalog';

export function StockBadge({ status, withNote = false, className = '' }: { status: StockStatus; withNote?: boolean; className?: string }) {
  const m = STOCK_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 font-semibold ${m.tone} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${m.dot} ${status === 'In Stock' ? 'animate-pulse' : ''}`} aria-hidden />
      {m.label}
      {withNote && m.note && <span className="font-normal text-gray-500">· {m.note}</span>}
    </span>
  );
}
