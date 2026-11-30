import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { formatLkr } from '@/data/catalog';
import { decodeQuote, formatQuoteDate, quoteTotals, quoteValidUntil } from '@/lib/quotation';

export const runtime = 'nodejs';
export const alt = 'RD Computers quotation preview';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Link-preview image for WhatsApp/Facebook: a miniature of the quotation PDF. */
export default async function Image({ params }: { params: Promise<{ data: string }> }) {
  const { data } = await params;
  const q = decodeQuote(data);
  let logoSrc: string | null = null;
  try {
    const logo = await readFile(path.join(process.cwd(), 'public/images/rd-logo-quote.png'));
    logoSrc = `data:image/png;base64,${logo.toString('base64')}`;
  } catch {
    logoSrc = null; // fall back to a text wordmark
  }
  const t = q ? quoteTotals(q.items, q.includeOnlineFee) : null;
  const shown = q?.items.slice(0, 4) ?? [];
  const more = (q?.items.length ?? 0) - shown.length;
  const money = (n: number | null, qty = 1) => (n === null ? 'On request' : formatLkr(n * qty));

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: '#ffffff', fontFamily: 'sans-serif' }}>
        <div style={{ height: 14, background: '#D71920', display: 'flex' }} />
        <div style={{ display: 'flex', flexDirection: 'column', padding: '36px 56px 0', flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            {logoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoSrc} alt="" height={64} style={{ height: 64 }} />
            ) : (
              <div style={{ display: 'flex', fontSize: 52, fontWeight: 800, color: '#D71920' }}>RD COMPUTERS</div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
              <div style={{ fontSize: 46, fontWeight: 800, color: '#101114', letterSpacing: -1 }}>QUOTATION</div>
              <div style={{ fontSize: 22, color: '#6E727A', marginTop: 4 }}>{q ? q.number : 'Quotation'}</div>
            </div>
          </div>

          {q && t ? (
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: 26 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#6E727A' }}>
                <span>{q.customer.name ? `For ${q.customer.name}` : 'RD Computers, Minuwangoda'}</span>
                <span>
                  {formatQuoteDate(q.date)} · Valid until {formatQuoteDate(quoteValidUntil(q.date))}
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', marginTop: 18, border: '2px solid #ECEDEF', borderRadius: 16 }}>
                {shown.map((it, idx) => (
                  <div
                    key={idx}
                    style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 22px', fontSize: 24, color: '#101114', borderTop: idx ? '2px solid #F1F2F4' : 'none' }}
                  >
                    <span style={{ display: 'flex', maxWidth: 820, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                      {it.qty} × {it.name}
                    </span>
                    <span style={{ fontWeight: 700 }}>{money(it.unitPriceLkr, it.qty)}</span>
                  </div>
                ))}
                {more > 0 && <div style={{ display: 'flex', padding: '10px 22px', fontSize: 20, color: '#6E727A' }}>+ {more} more item{more > 1 ? 's' : ''}</div>}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', fontSize: 30, marginTop: 60, color: '#6E727A' }}>Build your quotation at rdcomputers.lk</div>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#101114', color: '#fff', padding: '22px 56px' }}>
          <span style={{ fontSize: 24, color: '#FFB800' }}>077 393 5750 · rdcomputers.lk</span>
          {t && (
            <span style={{ fontSize: 36, fontWeight: 800 }}>
              Total {formatLkr(t.total)}
              {t.hasUnpriced ? ' +' : ''}
            </span>
          )}
        </div>
      </div>
    ),
    size
  );
}
