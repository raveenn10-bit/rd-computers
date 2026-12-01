import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import { BUSINESS_INFO, ONLINE_ORDER_FEE_RATE, PAYMENT_METHODS, formatLkr } from '@/data/catalog';

export interface QuoteItem {
  name: string;
  description?: string;
  qty: number;
  /** null = price on request (e.g. PC builder parts not sold on the site). */
  unitPriceLkr: number | null;
}

export interface QuoteCustomer {
  name: string;
  phone: string;
  email: string;
  company: string;
  notes: string;
}

export interface Quote {
  number: string;
  date: Date;
  customer: QuoteCustomer;
  items: QuoteItem[];
  includeOnlineFee: boolean;
}

const HANDOFF_KEY = 'rd-quote-items';

/** Shop terms & conditions (from RD Computers' printed invoice). */
export const SHOP_TERMS = [
  'Warranty one year less than 15 working days for Hardware, Printers, Scanners, due to manufacturer defects only.',
  'No warranty for burnt chips or physical damages.',
  'Defective parts will be repaired or replaced within 18 days.',
  'No warranty for other accessories, peripherals or software.',
  'No returns will be entertained once goods are sold.',
  'Invoice must be produced for warranty.',
];

/** Quotations are valid for 90 days from the date of issue (client confirmed 2026-11-30). */
export const QUOTE_VALID_DAYS = 90;

export function quoteValidUntil(date: Date) {
  const d = new Date(date);
  d.setDate(d.getDate() + QUOTE_VALID_DAYS);
  return d;
}

/** Lets another page (PC builder) hand a list of items to /quotation. */
export function stashQuoteItems(items: QuoteItem[]) {
  try {
    sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable — quotation page falls back to the cart */
  }
}

export function readStashedQuoteItems(): QuoteItem[] | null {
  try {
    const raw = sessionStorage.getItem(HANDOFF_KEY);
    return raw ? (JSON.parse(raw) as QuoteItem[]) : null;
  } catch {
    return null;
  }
}

export function newQuoteNumber(date = new Date()) {
  const ymd = `${String(date.getFullYear()).slice(2)}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `RDC-Q${ymd}-${rand}`;
}

export function quoteTotals(items: QuoteItem[], includeOnlineFee: boolean) {
  const subtotal = items.reduce((s, i) => s + (i.unitPriceLkr ?? 0) * i.qty, 0);
  const onlineFee = includeOnlineFee ? Math.round(subtotal * ONLINE_ORDER_FEE_RATE) : 0;
  const hasUnpriced = items.some((i) => i.unitPriceLkr === null);
  return { subtotal, onlineFee, total: subtotal + onlineFee, hasUnpriced };
}

export function formatQuoteDate(d: Date) {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function quoteWhatsAppText(q: Quote, link?: string) {
  const t = quoteTotals(q.items, q.includeOnlineFee);
  const lines = q.items.map(
    (i) => `• ${i.name} × ${i.qty} — ${i.unitPriceLkr === null ? 'Price on request' : formatLkr(i.unitPriceLkr * i.qty)}`
  );
  return (
    `Hello RD Computers, I generated quotation ${q.number} on your website.\n\n` +
    `Name: ${q.customer.name || '-'}\nPhone: ${q.customer.phone || '-'}\n\n` +
    lines.join('\n') +
    `\n\nSubtotal: ${formatLkr(t.subtotal)}` +
    (q.includeOnlineFee ? `\nOnline Order Fee (3%): ${formatLkr(t.onlineFee)}` : '') +
    `\nTotal: ${formatLkr(t.total)}${t.hasUnpriced ? ' + items priced on request' : ''}` +
    `\nValid until: ${formatQuoteDate(quoteValidUntil(q.date))} (${QUOTE_VALID_DAYS} days)` +
    `\n\nPlease confirm availability.` +
    (link ? `\n\n📄 View / download the PDF quotation:\n${link}` : '')
  );
}

async function loadImageDataUrl(src: string): Promise<{ data: string; w: number; h: number }> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  return { data: canvas.toDataURL('image/png'), w: img.naturalWidth, h: img.naturalHeight };
}

/* ── Shareable quotation links ─────────────────────────────────────────────
   The whole quotation is compressed into the URL (/q/<data>), so no database is needed.
   WhatsApp shows the link with a preview image of the quotation (app/q/[data]/opengraph-image). */
const MAX_ITEMS = 40;
const clip = (v: unknown, n: number) => String(v ?? '').slice(0, n);

export function encodeQuote(q: Quote): string {
  const compact = {
    n: q.number,
    d: q.date.toISOString().slice(0, 10),
    c: [q.customer.name, q.customer.phone, q.customer.email, q.customer.company, q.customer.notes],
    i: q.items.slice(0, MAX_ITEMS).map((i) => [i.name, i.qty, i.unitPriceLkr, i.description ?? '']),
    f: q.includeOnlineFee ? 1 : 0,
  };
  // '+' and '$' are not path-safe in every router/messenger: map them to '_' and '~'
  return compressToEncodedURIComponent(JSON.stringify(compact)).replace(/\+/g, '_').replace(/\$/g, '~');
}

/** Parses untrusted link data defensively; returns null if it is not a valid quotation. */
export function decodeQuote(data: string): Quote | null {
  try {
    const safe = decodeURIComponent(data).replace(/_/g, '+').replace(/~/g, '$').replace(/ /g, '+');
    const raw = JSON.parse(decompressFromEncodedURIComponent(safe) ?? '');
    if (!raw || !Array.isArray(raw.i) || !Array.isArray(raw.c)) return null;
    const date = new Date(`${clip(raw.d, 10)}T00:00:00+05:30`);
    if (Number.isNaN(date.getTime())) return null;
    const [name, phone, email, company, notes] = raw.c;
    return {
      number: clip(raw.n, 32),
      date,
      customer: { name: clip(name, 80), phone: clip(phone, 30), email: clip(email, 80), company: clip(company, 80), notes: clip(notes, 500) },
      items: raw.i.slice(0, MAX_ITEMS).map((it: unknown[]) => ({
        name: clip(it[0], 200),
        qty: Math.min(999, Math.max(1, Math.floor(Number(it[1]) || 1))),
        unitPriceLkr: typeof it[2] === 'number' && Number.isFinite(it[2]) && it[2] >= 0 ? it[2] : null,
        description: clip(it[3], 120) || undefined,
      })),
      includeOnlineFee: raw.f === 1,
    };
  } catch {
    return null;
  }
}

export function quoteShareUrl(q: Quote, origin = typeof window !== 'undefined' ? window.location.origin : `https://${BUSINESS_INFO.domain}`) {
  return `${origin}/q/${encodeQuote(q)}`;
}

/** Builds the branded A4 quotation PDF and saves it. */
export async function downloadQuotePdf(q: Quote) {
  const blob = await buildQuotePdf(q);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${q.number}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Builds the branded A4 quotation PDF as a Blob. */
export async function buildQuotePdf(q: Quote): Promise<Blob> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 14;
  const RED: [number, number, number] = [215, 25, 32];
  const INK: [number, number, number] = [16, 17, 20];
  const GREY: [number, number, number] = [110, 114, 122];
  const money = (n: number) => `Rs. ${n.toLocaleString('en-LK')}`;

  // Header: red top rule, logo, company block
  doc.setFillColor(...RED);
  doc.rect(0, 0, W, 4, 'F');
  try {
    const logo = await loadImageDataUrl('/images/rd-logo-quote.png');
    const lw = 70;
    doc.addImage(logo.data, 'PNG', M, 12, lw, (lw * logo.h) / logo.w);
  } catch {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.setTextColor(...INK);
    doc.text('RD COMPUTERS', M, 20);
  }
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...GREY);
  const company = [
    BUSINESS_INFO.name,
    BUSINESS_INFO.address,
    `Tel / WhatsApp: ${BUSINESS_INFO.telephone}`,
    BUSINESS_INFO.email,
    `Open ${BUSINESS_INFO.openingHours}`,
    BUSINESS_INFO.domain,
  ];
  company.forEach((line, i) => doc.text(String(line), W - M, 13 + i * 4.2, { align: 'right' }));

  // Title + meta
  doc.setDrawColor(230, 231, 234);
  doc.line(M, 42, W - M, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...INK);
  doc.text('QUOTATION', M, 54);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...GREY);
  doc.text('Quotation No.', W - M - 78, 49);
  doc.text('Date', W - M - 78, 55);
  doc.text('Valid Until', W - M - 78, 61);
  doc.setTextColor(...INK);
  doc.setFont('helvetica', 'bold');
  doc.text(q.number, W - M, 49, { align: 'right' });
  doc.text(formatQuoteDate(q.date), W - M, 55, { align: 'right' });
  doc.setTextColor(...RED);
  doc.text(formatQuoteDate(quoteValidUntil(q.date)), W - M, 61, { align: 'right' });

  // Customer box
  doc.setFillColor(246, 247, 249);
  doc.roundedRect(M, 66, W - 2 * M, 24, 2, 2, 'F');
  doc.setFontSize(8);
  doc.setTextColor(...RED);
  doc.text('PREPARED FOR', M + 5, 73);
  doc.setFontSize(10);
  doc.setTextColor(...INK);
  doc.text(q.customer.name || 'Customer', M + 5, 79);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...GREY);
  const contact = [q.customer.company, q.customer.phone, q.customer.email].filter(Boolean).join('   •   ');
  if (contact) doc.text(contact, M + 5, 84.5);

  // Items
  const t = quoteTotals(q.items, q.includeOnlineFee);
  autoTable(doc, {
    startY: 96,
    margin: { left: M, right: M },
    head: [['#', 'Item', 'Qty', 'Unit Price', 'Amount']],
    body: q.items.map((i, idx) => [
      String(idx + 1),
      i.description ? `${i.name}\n${i.description}` : i.name,
      String(i.qty),
      i.unitPriceLkr === null ? 'On request' : money(i.unitPriceLkr),
      i.unitPriceLkr === null ? 'On request' : money(i.unitPriceLkr * i.qty),
    ]),
    theme: 'plain',
    styles: { font: 'helvetica', fontSize: 8.5, cellPadding: 3, textColor: INK, valign: 'middle' },
    headStyles: { fillColor: INK, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
    alternateRowStyles: { fillColor: [249, 250, 251] },
    columnStyles: {
      0: { cellWidth: 9, halign: 'center' },
      2: { cellWidth: 13, halign: 'center' },
      3: { cellWidth: 30, halign: 'right' },
      4: { cellWidth: 32, halign: 'right', fontStyle: 'bold' },
    },
  });

  // Totals
  type WithTable = { lastAutoTable?: { finalY: number } };
  let y = ((doc as unknown as WithTable).lastAutoTable?.finalY ?? 120) + 6;
  if (y > H - 70) {
    doc.addPage();
    y = 20;
  }
  const row = (label: string, value: string, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(bold ? 11 : 9);
    doc.setTextColor(...(bold ? INK : GREY));
    doc.text(label, W - M - 62, y);
    doc.setTextColor(...INK);
    doc.text(value, W - M, y, { align: 'right' });
    y += bold ? 8 : 6;
  };
  row('Subtotal', money(t.subtotal));
  if (q.includeOnlineFee) row('Online Order Fee (3%)', money(t.onlineFee));
  doc.setDrawColor(...RED);
  doc.setLineWidth(0.6);
  doc.line(W - M - 62, y - 3, W - M, y - 3);
  y += 2;
  row('TOTAL', money(t.total), true);
  if (t.hasUnpriced) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(...GREY);
    doc.text('+ items marked "On request" will be priced by RD Computers.', W - M, y, { align: 'right' });
    y += 6;
  }

  // Notes + terms
  y += 4;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...INK);
  doc.text('Payment methods', M, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...GREY);
  doc.text(PAYMENT_METHODS.map((m) => m.label).join('  •  '), M, y + 5);
  y += 12;
  if (q.customer.notes) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...INK);
    doc.text('Customer notes', M, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...GREY);
    const lines = doc.splitTextToSize(q.customer.notes, W - 2 * M);
    doc.text(lines, M, y + 5);
    y += 6 + lines.length * 4;
  }
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...INK);
  doc.text('Terms', M, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...GREY);
  const terms = [
    `This quotation is valid for ${QUOTE_VALID_DAYS} days from the date of issue (until ${formatQuoteDate(quoteValidUntil(q.date))}), subject to stock availability.`,
    'Prices are in Sri Lankan Rupees (LKR).',
    'This quotation was generated online by the customer. Please confirm with RD Computers before purchase.',
    q.includeOnlineFee ? 'A 3% online order fee applies to orders placed through the website.' : '',
  ].filter(Boolean);
  y += 5;
  for (const line of terms) {
    const wrapped = doc.splitTextToSize(`• ${line}`, W - 2 * M);
    doc.text(wrapped, M, y);
    y += wrapped.length * 4.2;
  }
  // Shop terms & conditions
  y += 3;
  if (y > H - 60) { doc.addPage(); y = M; }
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...INK);
  doc.text('Terms & Conditions', M, y);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...GREY);
  y += 5;
  for (const line of SHOP_TERMS) {
    const wrapped = doc.splitTextToSize(`• ${line}`, W - 2 * M);
    if (y + wrapped.length * 4.2 > H - 18) { doc.addPage(); y = M; }
    doc.text(wrapped, M, y);
    y += wrapped.length * 4.2;
  }

  // Footer
  doc.setFillColor(...INK);
  doc.rect(0, H - 14, W, 14, 'F');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text('Thank you for choosing RD Computers!', M, H - 5.5);
  doc.setTextColor(255, 184, 0);
  doc.text('077 393 5750  •  rdcomputers.lk', W - M, H - 5.5, { align: 'right' });

  return doc.output('blob');
}
