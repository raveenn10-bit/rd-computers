'use client';

import { useState } from 'react';
import { X, ArrowLeftRight } from 'lucide-react';
import { formatLkr, priceLabel } from '@/data/catalog';
import { useLiveProducts } from '@/components/LiveCatalogProvider';
import { useStore } from '@/store/useStore';

export function CompareBar() {
  const { compareIds, toggleCompare, clearCompare } = useStore();
  const products = useLiveProducts();
  const [open, setOpen] = useState(false);

  if (compareIds.length === 0) return null;
  const items = products.filter((p) => compareIds.includes(p.id));

  return (
    <>
      <div className="fixed bottom-20 md:bottom-4 left-4 z-40 bg-[#101114] text-white px-4 py-2.5 rounded-xl shadow-2xl border border-gray-700 flex items-center gap-3">
        <ArrowLeftRight className="w-4 h-4 text-[#FFB800]" />
        <span className="text-xs font-semibold">{items.length} products in compare</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="px-3 py-1 rounded-md bg-[#D71920] text-xs font-bold hover:bg-[#B01218]"
        >
          Compare Now
        </button>
        <button type="button" onClick={clearCompare} aria-label="Clear compare" className="text-gray-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div className="bg-white rounded-2xl max-w-5xl w-full p-6 max-h-[85vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-gray-200">
              <h3 className="font-heading font-bold text-xl">Product Comparison</h3>
              <button type="button" onClick={() => setOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto mt-4">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="py-2 pr-4 text-gray-500 font-medium">Attribute</th>
                    {items.map((item) => (
                      <th key={item.id} className="py-2 px-3 font-heading font-bold text-[#101114] min-w-[180px]">
                        <div className="flex items-center justify-between gap-2">
                          <span>{item.name}</span>
                          <button type="button" onClick={() => toggleCompare(item.id)} className="text-xs text-red-600">
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-gray-500">Price</td>
                    {items.map((item) => (
                      <td key={item.id} className="py-2.5 px-3 font-bold text-[#D71920]">{priceLabel(item)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-gray-500">Brand</td>
                    {items.map((item) => (
                      <td key={item.id} className="py-2.5 px-3">{item.brand || '—'}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-gray-500">Key Specs</td>
                    {items.map((item) => (
                      <td key={item.id} className="py-2.5 px-3 text-xs text-gray-700">{item.shortSpecs}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-medium text-gray-500">Warranty</td>
                    {items.map((item) => (
                      <td key={item.id} className="py-2.5 px-3 text-xs">{item.warranty ?? '—'}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
