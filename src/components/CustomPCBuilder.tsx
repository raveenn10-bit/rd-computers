'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { stashQuoteItems } from '@/lib/quotation';
import { Cpu, AlertTriangle, RotateCcw, CheckCircle2, FileText } from 'lucide-react';
import { PC_BUILDER_PARTS, formatLkr, buildWhatsAppOrderUrl } from '@/data/catalog';
import { SocialIcon } from '@/components/BrandLogo';

const SLOTS = [
  { key: 'cpu', label: '1. Processor (CPU)' },
  { key: 'motherboard', label: '2. Motherboard' },
  { key: 'gpu', label: '3. Graphics Card (GPU)' },
  { key: 'ram', label: '4. Memory (RAM)' },
  { key: 'storage', label: '5. Storage (NVMe SSD)' },
  { key: 'psu', label: '6. Power Supply (PSU)' },
  { key: 'casing', label: '7. PC Casing' },
  { key: 'cooling', label: '8. Cooling System' },
];

export function CustomPCBuilder() {
  const [selected, setSelected] = useState<Record<string, string>>({
    cpu: PC_BUILDER_PARTS.cpu[0].id,
    motherboard: PC_BUILDER_PARTS.motherboard[0].id,
    gpu: PC_BUILDER_PARTS.gpu[1].id,
    ram: PC_BUILDER_PARTS.ram[2].id,
    storage: PC_BUILDER_PARTS.storage[1].id,
    psu: PC_BUILDER_PARTS.psu[1].id,
    casing: PC_BUILDER_PARTS.casing[0].id,
    cooling: PC_BUILDER_PARTS.cooling[1].id,
  });

  const chosenParts = SLOTS.map((slot) => {
    const part = PC_BUILDER_PARTS[slot.key].find((p) => p.id === selected[slot.key]);
    return { slot: slot.label, key: slot.key, part };
  });

  const router = useRouter();
  const openQuotation = () => {
    stashQuoteItems(
      chosenParts
        .filter((c) => c.part)
        .map((c) => ({ name: `${c.slot}: ${c.part!.name}`, qty: 1, unitPriceLkr: c.part!.priceLkr ?? null }))
    );
    router.push('/services?tab=quotation&source=builder');
  };

  const pricedTotal = chosenParts.reduce((sum, item) => sum + (item.part?.priceLkr || 0), 0);
  const unpricedCount = chosenParts.filter((c) => !c.part?.priceLkr).length;

  const cpuPart = chosenParts.find((c) => c.key === 'cpu')?.part;
  const moboPart = chosenParts.find((c) => c.key === 'motherboard')?.part;
  const ramPart = chosenParts.find((c) => c.key === 'ram')?.part;

  const socketMismatch = cpuPart?.socket && moboPart?.socket && cpuPart.socket !== moboPart.socket;
  const ramMismatch = moboPart?.ramType && ramPart?.ramType && moboPart.ramType !== ramPart.ramType;

  const waQuoteUrl = buildWhatsAppOrderUrl(
    `Hello RD Computers, I'd like an official quotation for this Custom PC Build:\n` +
      chosenParts.map((c) => `• ${c.slot}: ${c.part?.name}${c.part?.priceLkr ? ` (${formatLkr(c.part.priceLkr)})` : ''}`).join('\n') +
      `\n\nPlease send me prices and confirm compatibility & availability.`
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        {SLOTS.map((slot) => {
          const options = PC_BUILDER_PARTS[slot.key];
          return (
            <div key={slot.key} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <label className="block font-heading font-bold text-sm text-[#101114] mb-2">
                {slot.label}
              </label>
              <select
                value={selected[slot.key]}
                onChange={(e) => setSelected((prev) => ({ ...prev, [slot.key]: e.target.value }))}
                className="w-full h-11 px-3 rounded-lg bg-[#F4F5F7] border border-gray-200 text-sm font-medium focus:outline-none focus:border-[#D71920]"
              >
                {options.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.name}{opt.priceLkr ? ` — ${formatLkr(opt.priceLkr)}` : ''} ({opt.note})
                  </option>
                ))}
              </select>
            </div>
          );
        })}
      </div>

      <div className="lg:col-span-1">
        <div className="sticky top-28 bg-[#101114] text-white rounded-2xl p-6 shadow-xl border border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#D71920]" />
              <h3 className="font-heading font-bold text-lg">Build Summary</h3>
            </div>
            <button
              type="button"
              onClick={() =>
                setSelected({
                  cpu: PC_BUILDER_PARTS.cpu[0].id,
                  motherboard: PC_BUILDER_PARTS.motherboard[0].id,
                  gpu: PC_BUILDER_PARTS.gpu[1].id,
                  ram: PC_BUILDER_PARTS.ram[2].id,
                  storage: PC_BUILDER_PARTS.storage[1].id,
                  psu: PC_BUILDER_PARTS.psu[1].id,
                  casing: PC_BUILDER_PARTS.casing[0].id,
                  cooling: PC_BUILDER_PARTS.cooling[1].id,
                })
              }
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>

          <div className="space-y-2.5 text-xs border-y border-gray-800 py-4">
            {chosenParts.map((c) => (
              <div key={c.key} className="flex items-start justify-between gap-3">
                <span className="text-gray-400">{c.part?.name}</span>
                <span className="font-semibold text-white shrink-0">{c.part?.priceLkr ? formatLkr(c.part.priceLkr) : 'On request'}</span>
              </div>
            ))}
          </div>

          {(socketMismatch || ramMismatch) ? (
            <div className="mt-4 p-3 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs flex gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#FFB800]" />
              <div>
                <p className="font-bold">Compatibility Notice:</p>
                {socketMismatch && <p>CPU socket ({cpuPart?.socket}) differs from Motherboard ({moboPart?.socket}).</p>}
                {ramMismatch && <p>RAM type ({ramPart?.ramType}) differs from Motherboard ({moboPart?.ramType}).</p>}
              </div>
            </div>
          ) : (
            <div className="mt-4 p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-xs flex gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <span>Preliminary socket & memory check passed. Final technician compatibility confirmation required before assembly.</span>
            </div>
          )}

          <div className="mt-5 flex items-baseline justify-between">
            <span className="text-sm text-gray-400">Price</span>
            <span className="font-heading font-bold text-lg text-[#FFB800] text-right">
              {unpricedCount === 0 ? formatLkr(pricedTotal) : 'Quotation on WhatsApp'}
            </span>
          </div>

          <a
            href={waQuoteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
          >
            <SocialIcon name="whatsapp" className="w-4 h-4" /> Request WhatsApp Quotation
          </a>
          <button
            type="button"
            onClick={openQuotation}
            className="mt-2.5 w-full py-3 px-4 rounded-xl border border-white/25 hover:bg-white/10 text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
          >
            <FileText className="w-4 h-4" /> Download Quotation (PDF)
          </button>
          <p className="text-[11px] text-gray-400 text-center mt-2">
            Part prices and availability are confirmed by RD Computers on WhatsApp.
          </p>
        </div>
      </div>
    </div>
  );
}
