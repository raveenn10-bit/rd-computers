'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, LayoutGrid, Search, Heart, ShoppingCart } from 'lucide-react';
import { useStore } from '@/store/useStore';

export function MobileBottomNav() {
  const pathname = usePathname();
  const { cart, wishlist } = useStore();
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  const items = [
    { href: '/', label: 'Home', icon: Home, badge: 0 },
    { href: '/shop', label: 'Categories', icon: LayoutGrid, badge: 0 },
    { href: '/search', label: 'Search', icon: Search, badge: 0 },
    { href: '/wishlist', label: 'Wishlist', icon: Heart, badge: wishlist.length },
    { href: '/cart', label: 'Cart', icon: ShoppingCart, badge: cartCount },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 md:hidden grid grid-cols-5 h-16 shadow-lg">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              active ? 'text-[#D71920]' : 'text-gray-600'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span>{item.label}</span>
            {item.badge > 0 && (
              <span className="absolute top-1.5 right-4 min-w-[16px] h-4 rounded-full bg-[#D71920] text-white text-[10px] font-bold flex items-center justify-center px-1">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
