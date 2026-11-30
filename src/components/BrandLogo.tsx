import Image from 'next/image';
import { BRAND_SVGS, SOCIAL_SVGS, type SvgIcon } from '@/data/brand-icons';

/** Brand artwork that is not in Simple Icons, cut from the client's own supplied promo posters. */
const BRAND_IMAGES: Record<string, { src: string; w: number; h: number }> = {
  CANON: { src: '/images/brands/canon.png', w: 264, h: 58 },
  MICROLAB: { src: '/images/brands/microlab.png', w: 386, h: 72 },
};

export const hasBrandLogo = (brand: string) => !!(BRAND_SVGS[brand.toUpperCase()] || BRAND_IMAGES[brand.toUpperCase()]);

function Svg({ icon, height, className, label, color }: { icon: SvgIcon; height?: number; className?: string; label?: string; color?: string }) {
  const [x, y, w, h] = icon.vb;
  return (
    <svg
      viewBox={`${x} ${y} ${w} ${h}`}
      height={height}
      width={height ? (height * w) / h : undefined}
      className={className}
      style={{ color: color ?? icon.color }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      fill="currentColor"
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}

/**
 * Official brand logo (Simple Icons SVG, or client-supplied artwork). Brands with no verified
 * logo fall back to the plain brand name — we never draw a made-up logo.
 * `size` sets the logo height in px; width follows the artwork.
 */
export function BrandLogo({ brand, size = 16, mono = false, className = '' }: { brand: string; size?: number; mono?: boolean; className?: string }) {
  const key = brand.toUpperCase();
  const svg = BRAND_SVGS[key];
  if (svg) {
    // Wide wordmarks (ASUS, Epson, Acer, Lenovo) read best a little shorter than round marks (HP, Dell, MSI).
    const wide = svg.vb[2] / svg.vb[3] > 2.5;
    return (
      <span className={`inline-flex items-center ${className}`} title={brand}>
        <Svg icon={svg} label={brand} height={Math.round(wide ? size * 0.8 : size * 1.25)} color={mono ? 'currentColor' : undefined} />
      </span>
    );
  }
  const img = BRAND_IMAGES[key];
  if (img) {
    return (
      <span className={`inline-flex items-center ${className}`} title={brand}>
        <Image src={img.src} alt={brand} width={img.w} height={img.h} style={{ height: size, width: 'auto' }} className={mono ? 'grayscale' : ''} />
      </span>
    );
  }
  return <span className={`font-semibold uppercase tracking-wider ${className}`}>{brand}</span>;
}

/** Official social / messaging icons (WhatsApp, Instagram, Facebook, TikTok). */
export function SocialIcon({ name, className = 'w-4 h-4', brandColor = false }: { name: 'whatsapp' | 'instagram' | 'facebook' | 'tiktok'; className?: string; brandColor?: boolean }) {
  const icon = SOCIAL_SVGS[name];
  return <Svg icon={icon} className={className} color={brandColor ? undefined : 'currentColor'} />;
}
