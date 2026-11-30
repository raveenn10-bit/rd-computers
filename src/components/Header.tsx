'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Search, Heart, ShoppingCart, User, Phone, Clock, Menu, X, ChevronDown, Cpu, MessageCircle,
} from 'lucide-react';
import { ANNOUNCEMENTS, BUSINESS_INFO, CATEGORIES, PRODUCTS } from '@/data/catalog';
import { useStore } from '@/store/useStore';
import { ChristmasLights } from '@/components/christmas/ChristmasLights';

export function Header() {
  const router = useRouter();
  const { cart, wishlist, addSearchHistory } = useStore();
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const suggestions = query.trim().length > 1
    ? PRODUCTS.filter((p) =>
        `${p.name} ${p.brand} ${p.category} ${p.shortSpecs}`.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    addSearchHistory(query);
    setShowSuggestions(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className={`sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200/80 transition-shadow duration-300 ${scrolled ? 'shadow-[0_8px_30px_-12px_rgba(16,17,20,0.25)]' : 'shadow-sm'}`}>
      <div className="xmas-bar relative bg-[#101114] text-white text-xs py-2 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <span className="truncate font-medium text-[#FFB800]">{ANNOUNCEMENTS[announcementIdx]}</span>
          <div className="hidden md:flex items-center gap-4 shrink-0 text-gray-300">
            <a href={`tel:${BUSINESS_INFO.telephone.replace(/\s/g, '')}`} className="flex items-center gap-1 hover:text-white">
              <Phone className="w-3.5 h-3.5 text-[#D71920]" /> {BUSINESS_INFO.telephone}
            </a>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#D71920]" /> Open {BUSINESS_INFO.openingHours}</span>
            <Link href="/quotation" className="hover:text-white font-semibold text-[#FFB800]">Get a Quote</Link>
            <Link href="/warranty" className="hover:text-white">Warranty</Link>
            <Link href="/contact" className="hover:text-white">Minuwangoda Store</Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-2 rounded-lg border border-gray-200 hover:bg-gray-100"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/images/rd-logo.webp"
              alt="RD Computers Minuwangoda"
              width={900}
              height={111}
              className="h-[18px] min-[400px]:h-5 sm:h-7 lg:h-8 w-auto object-contain"
              priority
            />
          </Link>
        </div>

        <div className="hidden md:block flex-1 max-w-xl relative">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <input
              type="search"
              value={query}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search laptops, printers, PC casings..."
              className="w-full h-10 pl-4 pr-12 rounded-xl bg-[#F4F5F7] border border-gray-200 text-sm focus:outline-none focus:border-[#D71920] focus:bg-white transition"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 h-7 px-3 rounded-lg bg-[#D71920] text-white hover:bg-[#B01218] transition flex items-center justify-center"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-11 bg-white border border-gray-200 rounded-xl shadow-xl overflow-hidden z-50">
              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  href={`/product/${item.slug}`}
                  className="flex items-center justify-between px-4 py-2.5 hover:bg-[#F4F5F7] text-sm border-b last:border-0 border-gray-100"
                >
                  <div>
                    <p className="font-medium text-[#101114]">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.category} • {item.brand}</p>
                  </div>
                  <span className="font-heading font-bold text-[#D71920]">
                    Rs. {item.priceLkr.toLocaleString('en-LK')}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <a
            href={BUSINESS_INFO.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden xl:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp
          </a>
          <Link href="/account" className="p-2 rounded-xl hover:bg-[#F4F5F7] text-[#101114]" aria-label="Account">
            <User className="w-5 h-5" />
          </Link>
          <Link href="/wishlist" className="relative hidden sm:block p-2 rounded-xl hover:bg-[#F4F5F7] text-[#101114]" aria-label="Wishlist">
            <Heart className="w-5 h-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-[#D71920] text-white text-[10px] font-bold flex items-center justify-center px-1">
                {wishlist.length}
              </span>
            )}
          </Link>
          <Link
            href="/cart"
            className="relative flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#101114] text-white hover:bg-[#D71920] transition text-sm font-medium"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            <span key={cartCount} className="cart-bump min-w-[20px] h-5 rounded-full bg-[#FFB800] text-[#101114] text-xs font-bold flex items-center justify-center px-1">
              {cartCount}
            </span>
          </Link>
        </div>
      </div>

      <nav className="hidden lg:block bg-[#F4F5F7]/80 border-t border-gray-200/80 relative">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-11 text-sm font-medium">
          <div className="flex items-center gap-5">
            <div
              className="relative"
              onMouseEnter={() => setMegaMenuOpen(true)}
              onMouseLeave={() => setMegaMenuOpen(false)}
            >
              <button
                type="button"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D71920] text-white font-semibold text-xs uppercase tracking-wider"
              >
                All Categories <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {megaMenuOpen && (
                <div className="absolute left-0 top-full w-[720px] bg-white border border-gray-200 rounded-b-2xl shadow-2xl p-5 grid grid-cols-3 gap-x-4 gap-y-3 z-50">
                  {CATEGORIES.filter((c) => !c.parent).map((cat) => (
                    <div key={cat.slug} className="p-2.5 rounded-xl hover:bg-[#F4F5F7] transition">
                      <Link href={`/category/${cat.slug}`} className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#101114] text-sm">{cat.name}</span>
                        {cat.count > 0 && <span className="text-[10px] font-bold text-[#D71920]">{cat.count}</span>}
                      </Link>
                      {CATEGORIES.filter((sub) => sub.parent === cat.slug).map((sub) => (
                        <div key={sub.slug}>
                          <Link href={`/category/${sub.slug}`} className="mt-1 block text-xs text-gray-500 hover:text-[#D71920]">
                            {sub.name}
                          </Link>
                          {CATEGORIES.filter((g) => g.parent === sub.slug).map((g) => (
                            <Link key={g.slug} href={`/category/${g.slug}`} className="mt-0.5 ml-3 block text-[11px] text-gray-400 hover:text-[#D71920]">
                              — {g.name}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {CATEGORIES.filter((c) => !c.parent).map((c) => (
              <Link key={c.slug} href={`/category/${c.slug}`} className="hover:text-[#D71920] transition whitespace-nowrap">
                {c.name}
              </Link>
            ))}
            <Link href="/special-offers" className="text-[#D71920] font-bold">Special Offers</Link>
          </div>
          <Link
            href="/pc-builder"
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#101114] hover:text-[#D71920]"
          >
            <Cpu className="w-4 h-4 text-[#D71920]" /> Custom PC Builder
          </Link>
        </div>
      </nav>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 lg:hidden">
          <div className="w-80 max-w-full h-full bg-white p-5 overflow-y-auto flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <Image src="/images/rd-logo.webp" alt="RD Computers" width={900} height={111} className="h-6 w-auto object-contain" />
                <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="py-4 space-y-2 text-sm font-medium">
                <Link href="/special-offers" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-lg bg-red-50 text-[#D71920] font-bold">
                  🎄 Christmas Special Offers
                </Link>
                <Link href="/pc-builder" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-lg hover:bg-gray-100">
                  Custom PC Builder
                </Link>
                <Link href="/shop" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-lg hover:bg-gray-100">
                  Shop All Products
                </Link>
                {CATEGORIES.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/category/${c.slug}`}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-1.5 px-3 rounded-lg text-gray-700 hover:bg-gray-100"
                  >
                    {c.name}
                  </Link>
                ))}
                <Link href="/services" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-lg hover:bg-gray-100">
                  Services
                </Link>
                <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-lg hover:bg-gray-100">
                  About Us
                </Link>
                <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 rounded-lg hover:bg-gray-100">
                  Contact Us
                </Link>
              </div>
            </div>
            <div className="pt-4 border-t border-gray-200 text-xs text-gray-500">
              <p>{BUSINESS_INFO.address}</p>
              <p className="mt-1 font-semibold text-[#101114]">{BUSINESS_INFO.telephone}</p>
            </div>
          </div>
        </div>
      )}
      <ChristmasLights />
    </header>
  );
}
