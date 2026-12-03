import Image from 'next/image';
import { BRAND_PACK, balancedHeight } from '@/components/BrandLogo';

const ORDER = ['DELL', 'ASUS', 'HP', 'LENOVO', 'ACER', 'MSI', 'CANON', 'EPSON', 'LOGITECH', 'MICROLAB', 'EZVIZ', 'GAMDIAS', 'KSTAR', 'T-WOLF', 'TURBOGEAR', 'DCP'];

/**
 * "Our Brands" band in the spirit of a corporate-clients wall: a wide letter-spaced title and
 * calm monochrome logos with generous spacing that glide horizontally on every screen size.
 * Hover a logo to reveal its original colours; hover the row to pause. Reduced motion → static, swipeable row.
 */
export function BrandShowcase() {
  const items = ORDER.map((k) => BRAND_PACK[k]);
  const row = (copy: number) => (
    <ul className="brand-track flex shrink-0 items-center gap-10 sm:gap-20 pr-10 sm:pr-20" aria-hidden={copy > 0 || undefined}>
      {items.map((b) => {
        const h = balancedHeight(b.w, b.h, 40);
        const w = Math.round((h * b.w) / b.h);
        return (
          <li key={`${b.slug}-${copy}`} className="brand-chip relative shrink-0 grid place-items-center h-14 sm:h-20"
            style={{ ['--w' as string]: `${w}px`, ['--h' as string]: `${h}px` }}>
            <Image src={`/images/brands/v2-mono/${b.slug}.webp`} alt={copy ? '' : b.name} width={b.w} height={b.h} quality={95} sizes={`${w * 2}px`}
              className="brand-mono brand-img absolute inset-0 m-auto" />
            <Image src={`/images/brands/v2-color/${b.slug}.webp`} alt="" width={b.w} height={b.h} quality={95} sizes={`${w * 2}px`}
              className="brand-color brand-img absolute inset-0 m-auto" aria-hidden />
          </li>
        );
      })}
    </ul>
  );

  return (
    <section className="bg-white py-14 sm:py-20 border-y border-gray-100" aria-labelledby="brands-title">
      <div className="max-w-7xl mx-auto px-4">
        <h2 id="brands-title" className="text-center font-heading font-light uppercase text-[#1d2a24] brand-heading text-2xl sm:text-4xl tracking-[0.35em] sm:tracking-[0.45em] pl-[0.35em]">
          Our Brands
        </h2>
        <p className="mt-3 text-center text-xs sm:text-sm text-gray-500 tracking-wide">Genuine products from the names you trust</p>
      </div>
      <div className="brand-marquee group relative mt-10 sm:mt-14 overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-32 z-10 bg-gradient-to-r from-white to-transparent brand-fade" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-32 z-10 bg-gradient-to-l from-white to-transparent brand-fade" />
        <div className="brand-marquee-inner flex w-max">
          {row(0)}
          {row(1)}
        </div>
      </div>
    </section>
  );
}
