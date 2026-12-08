'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, Gift, ShieldCheck, Laptop, Cpu } from 'lucide-react';
import { HeroSlider } from '@/components/HeroSlider';
import { ProductCard } from '@/components/ProductCard';
import { QuickViewModal } from '@/components/QuickViewModal';
import { CustomPCBuilder } from '@/components/CustomPCBuilder';
import { ChristmasSale } from '@/components/christmas/ChristmasSale';
import { Bells, Bokeh, ChristmasTree, FairyLights, GiftStack } from '@/components/christmas/Decor';
import { PromoVideoHero } from '@/components/PromoVideoHero';
import { TOP_LEVEL_CATEGORIES, SERVICES, Product } from '@/data/catalog';
import { useLiveProducts } from '@/components/LiveCatalogProvider';
import { BrandShowcase } from '@/components/BrandShowcase';
import { ChristmasCampaignBanners } from '@/components/ChristmasCampaignBanners';
import { FaqSection } from '@/components/FaqSection';
import { CarbonHero, CarbonCategoryGrid, CarbonBuilderVisual, CarbonRepairLead } from '@/components/carbon/CarbonRed';

export default function HomePage() {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const products = useLiveProducts();

  const christmasOffers = products.filter((p) => p.sections.includes('christmas')).slice(0, 4);
  const featured = products.filter((p) => p.sections.includes('featured')).slice(0, 4);
  const printers = products.filter((p) => p.categorySlugs.includes('printers')).slice(0, 4);
  const components = products.filter((p) => p.categorySlugs.includes('computer-components')).slice(0, 4);

  return (
    <div>
      <PromoVideoHero />

      <div data-fx="hero-out" className="light-only overflow-hidden">
        <HeroSlider />
      </div>
      <div className="carbon-only">
        <CarbonHero />
      </div>

      <section className="bg-[#101114] text-white border-y border-gray-800">
        <div data-fx="stagger3d" className="m-rail rail-auto max-w-7xl md:mx-auto px-4 py-4 grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs sm:text-sm [&>*]:whitespace-nowrap md:[&>*]:whitespace-normal">
          <div className="flex items-center gap-2.5"><Gift className="w-5 h-5 text-[#FFB800] shrink-0" /><span>Free ASUS Backpack on Selected Laptops</span></div>
          <div className="flex items-center gap-2.5"><Laptop className="w-5 h-5 text-[#FFB800] shrink-0" /><span>Cash · Card · Bank Transfer · KOKO</span></div>
          <div className="flex items-center gap-2.5"><ShieldCheck className="w-5 h-5 text-[#FFB800] shrink-0" /><span>Company Warranty on Laptops & Printers</span></div>
          <div className="flex items-center gap-2.5"><Cpu className="w-5 h-5 text-[#FFB800] shrink-0" /><span>Open Daily 9.30 AM – 6.30 PM</span></div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#D71920]">01 / Categories</span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#101114] tracking-tight">Shop by Category</h2>
          </div>
          <Link href="/shop" className="text-sm font-semibold text-[#D71920] flex items-center gap-1 hover:underline">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div data-fx="stagger3d" className="light-only m-rail rail-cat flex gap-4 overflow-x-auto no-scrollbar pb-2 pt-2">
          {TOP_LEVEL_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="group shrink-0 w-36 bg-[#F4F5F7] hover:bg-white border border-gray-200 hover:border-[#D71920] rounded-2xl p-3 text-center transition"
            >
              <div className="relative w-20 h-20 mx-auto mb-2.5 bg-white rounded-xl p-1.5 overflow-hidden">
                <Image src={cat.image} alt={cat.name} fill className="object-contain group-hover:scale-105 transition" />
              </div>
              <p className="font-heading font-bold text-xs text-[#101114] line-clamp-1">{cat.name}</p>
              <p className="text-[11px] text-gray-500">{cat.count} items</p>
            </Link>
          ))}
        </div>
        <div className="carbon-only">
          <CarbonCategoryGrid />
        </div>
      </section>

      <BrandShowcase />

      <ChristmasSale />

      <section className="xmas-offers relative overflow-hidden pt-16 pb-36 sm:pb-44">
        <Bokeh tone="light" />
        <FairyLights count={30} />
        <div className="max-w-7xl mx-auto px-4 relative">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#D71920]">02 / Seasonal Deals</span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#101114] tracking-tight">🎁 Christmas Special Offers</h2>
          </div>
          <Link data-sparkle href="/shop?tab=offers" className="text-sm font-semibold text-[#D71920] flex items-center gap-1 hover:underline">
            All Special Offers <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div data-fx="stagger3d" className="m-rail grid grid-cols-2 md:grid-cols-4 gap-4">
          {christmasOffers.map((product) => (
            <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
          ))}
        </div>
        <div className="mt-8 flex justify-center">
          <Link href="/shop?tab=offers" className="inline-flex items-center gap-2 rounded-full border-2 border-[#D71920] px-6 py-2.5 text-sm font-bold text-[#D71920] hover:bg-[#D71920] hover:text-white transition">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        </div>
        <ChristmasTree className="pointer-events-none absolute bottom-0 left-[92px] sm:left-[140px] lg:left-[170px] z-0 h-[110px] sm:h-[140px] lg:h-[160px] w-auto" />
        <ChristmasTree className="pointer-events-none absolute bottom-0 right-[92px] sm:right-[140px] lg:right-[170px] z-0 h-[90px] sm:h-[120px] lg:h-[140px] w-auto" />
        <GiftStack side="left" />
        <GiftStack side="right" />
        <Bells className="absolute top-8 right-3 sm:right-6 w-11 sm:w-14 z-10" delay={0.6} />
      </section>

      <ChristmasCampaignBanners />

      <section className="bg-[#F4F5F7] py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#D71920]">03 / Best Sellers</span>
              <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#101114] tracking-tight">Featured & Best Sellers</h2>
            </div>
            <Link href="/shop" className="text-sm font-semibold text-[#D71920] flex items-center gap-1 hover:underline">
              Browse Shop <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div data-fx="stagger3d" className="m-rail grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        <div className="mt-8 flex justify-center">
          <Link href="/shop" className="inline-flex items-center gap-2 rounded-full border-2 border-[#D71920] px-6 py-2.5 text-sm font-bold text-[#D71920] hover:bg-[#D71920] hover:text-white transition">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12 space-y-12">
        {printers.length > 0 && (
        <div>
          <div className="flex items-end justify-between mb-6">
            <h2 className="font-heading font-bold text-2xl text-[#101114] tracking-tight">Printers</h2>
            <Link href="/category/printers" className="text-sm font-semibold text-[#D71920]">All Printers →</Link>
          </div>
          <div data-fx="stagger3d" className="m-rail grid grid-cols-2 md:grid-cols-4 gap-4">
            {printers.map((product) => (
              <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        <div className="mt-8 flex justify-center">
          <Link href="/category/printers" className="inline-flex items-center gap-2 rounded-full border-2 border-[#D71920] px-6 py-2.5 text-sm font-bold text-[#D71920] hover:bg-[#D71920] hover:text-white transition">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        </div>
        )}

        {components.length > 0 && (
        <div>
          <div className="flex items-end justify-between mb-6">
            <h2 className="font-heading font-bold text-2xl text-[#101114] tracking-tight">Computer Components</h2>
            <Link href="/category/computer-components" className="text-sm font-semibold text-[#D71920]">All Components →</Link>
          </div>
          <div data-fx="stagger3d" className="m-rail grid grid-cols-2 md:grid-cols-4 gap-4">
            {components.map((product) => (
              <ProductCard key={product.id} product={product} onQuickView={setQuickViewProduct} />
            ))}
          </div>
        <div className="mt-8 flex justify-center">
          <Link href="/category/computer-components" className="inline-flex items-center gap-2 rounded-full border-2 border-[#D71920] px-6 py-2.5 text-sm font-bold text-[#D71920] hover:bg-[#D71920] hover:text-white transition">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        </div>
        )}
      </section>

      <section className="bg-[#F4F5F7] py-14 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="mb-8">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#D71920]">04 / Interactive Configurator</span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#101114] tracking-tight">Custom PC Builder</h2>
          </div>
          <div className="carbon-builder-grid">
            <CarbonBuilderVisual />
            <div data-fx="rise3d" className="min-w-0">
              <CustomPCBuilder />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#D71920]">05 / Technical Lab</span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#101114] tracking-tight">IT, Repair & CCTV Services</h2>
          </div>
          <Link href="/services" className="text-sm font-semibold text-[#D71920]">All Services →</Link>
        </div>
        <CarbonRepairLead />
        <div data-fx="stagger3d" className="m-rail rail-wide grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES.slice(0, 6).map((svc) => (
            <div key={svc.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm flex flex-col">
              <div className="relative h-44 bg-gray-100">
                <Image src={svc.image} alt={svc.title} fill className="object-cover" />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#D71920]">{svc.turnaround}</span>
                  <h3 className="font-heading font-bold text-lg text-[#101114] mt-1">{svc.title}</h3>
                  <p className="text-xs text-gray-600 mt-2 leading-relaxed">{svc.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#101114]">{svc.startingPrice}</span>
                  <Link href="/services" className="font-bold text-[#D71920] hover:underline">Book Service →</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <FaqSection />
      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
}
