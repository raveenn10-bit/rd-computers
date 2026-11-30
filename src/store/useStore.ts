'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Product } from '@/data/catalog';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface StoreState {
  cart: CartItem[];
  wishlist: string[];
  compareIds: string[];
  recentSearches: string[];
  user: { name: string; email: string; phone: string } | null;
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  addSearchHistory: (term: string) => void;
  setUser: (user: { name: string; email: string; phone: string } | null) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      compareIds: [],
      recentSearches: ['ASUS Vivobook', 'Dell 15', 'Canon PIXMA'],
      user: null,

      addToCart: (product, qty = 1) => {
        if (product.priceLkr === null || product.stockStatus === 'Out of Stock') return;
        const existing = get().cart.find((c) => c.product.id === product.id);
        if (existing) {
          set({
            cart: get().cart.map((c) =>
              c.product.id === product.id ? { ...c, quantity: c.quantity + qty } : c
            ),
          });
        } else {
          set({ cart: [...get().cart, { product, quantity: qty }] });
        }
      },

      removeFromCart: (productId) =>
        set({ cart: get().cart.filter((c) => c.product.id !== productId) }),

      updateQty: (productId, qty) => {
        if (qty <= 0) {
          get().removeFromCart(productId);
          return;
        }
        set({
          cart: get().cart.map((c) =>
            c.product.id === productId ? { ...c, quantity: qty } : c
          ),
        });
      },

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productId) => {
        const exists = get().wishlist.includes(productId);
        set({
          wishlist: exists
            ? get().wishlist.filter((id) => id !== productId)
            : [...get().wishlist, productId],
        });
      },

      toggleCompare: (productId) => {
        const current = get().compareIds;
        if (current.includes(productId)) {
          set({ compareIds: current.filter((id) => id !== productId) });
        } else if (current.length < 4) {
          set({ compareIds: [...current, productId] });
        }
      },

      clearCompare: () => set({ compareIds: [] }),

      addSearchHistory: (term) => {
        const clean = term.trim();
        if (!clean) return;
        const next = [clean, ...get().recentSearches.filter((t) => t !== clean)].slice(0, 6);
        set({ recentSearches: next });
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: 'rd-computers-store-v1',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
