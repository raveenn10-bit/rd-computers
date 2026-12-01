'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PRODUCTS, type Product } from '@/data/catalog';

const LiveCatalogContext = createContext<Product[]>(PRODUCTS);

export function LiveCatalogProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/public/catalog', { cache: 'no-store' });
      if (!response.ok) return;
      const body = await response.json() as { products?: Product[] };
      if (Array.isArray(body.products)) setProducts(body.products);
    } catch { /* Keep the deployed snapshot during a temporary backend outage. */ }
  }, []);

  useEffect(() => {
    void refresh();
    const onFocus = () => void refresh();
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener('focus', onFocus);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', onFocus); };
  }, [refresh]);

  return <LiveCatalogContext.Provider value={products}>{children}</LiveCatalogContext.Provider>;
}

export function useLiveProducts() { return useContext(LiveCatalogContext); }
