import Image from 'next/image';
import { SOCIAL_SVGS, type SvgIcon } from '@/data/brand-icons';

/** Official brand logo pack supplied by the client (public/images/brands/v2-{color,mono}/<slug>.webp, lossless). */
export const BRAND_PACK: Record<string, { slug: string; name: string; w: number; h: number }> = {
  DELL: { slug: 'dell', name: 'Dell', w: 205, h: 181 },
  ASUS: { slug: 'asus', name: 'ASUS', w: 429, h: 86 },
  HP: { slug: 'hp', name: 'HP', w: 167, h: 162 },
  LENOVO: { slug: 'lenovo', name: 'Lenovo', w: 385, h: 111 },
  CANON: { slug: 'canon', name: 'Canon', w: 425, h: 94 },
  EPSON: { slug: 'epson', name: 'Epson', w: 417, h: 95 },
  ACER: { slug: 'acer', name: 'Acer', w: 387, h: 94 },
  MSI: { slug: 'msi', name: 'MSI', w: 403, h: 142 },
  LOGITECH: { slug: 'logitech', name: 'Logitech', w: 406, h: 117 },
  MICROLAB: { slug: 'microlab', name: 'Microlab', w: 490, h: 83 },
  EZVIZ: { slug: 'ezviz', name: 'EZVIZ', w: 456, h: 121 },
  GAMDIAS: { slug: 'gamdias', name: 'GAMDIAS', w: 481, h: 116 },
  KSTAR: { slug: 'kstar', name: 'KSTAR', w: 415, h: 77 },
  DCP: { slug: 'dcp', name: 'DCP', w: 361, h: 98 },
  'T-WOLF': { slug: 't-wolf', name: 'T-WOLF', w: 440, h: 107 },
  TURBOGEAR: { slug: 'turbogear', name: 'TURBOGEAR', w: 504, h: 90 },
};

/** Product data spells one T-Wolf item "T-VOLF" (awaiting client confirmation) — same brand artwork. */
const ALIASES: Record<string, string> = { 'T-VOLF': 'T-WOLF' };

const packFor = (brand: string) => BRAND_PACK[ALIASES[brand.toUpperCase()] ?? brand.toUpperCase()];
export const hasBrandLogo = (brand: string) => !!packFor(brand);

/** Logo height that gives every brand a similar visual weight (wide wordmarks shorter, square marks taller). */
export function balancedHeight(w: number, h: number, size: number) {
  const ratio = w / h;
  return Math.round(ratio > 6 ? size * 0.7 : ratio > 4 ? size * 0.85 : ratio < 1.5 ? size * 1.35 : size);
}

/**
 * Official brand logo. `size` = nominal logo height in px. Unknown brands fall back to the plain
 * brand name — we never draw a made-up logo.
 */
export function BrandLogo({ brand, size = 16, mono = false, className = '' }: { brand: string; size?: number; mono?: boolean; className?: string }) {
  const p = packFor(brand);
  if (!p) return <span className={`font-semibold uppercase tracking-wider ${className}`}>{brand}</span>;
  const h = balancedHeight(p.w, p.h, size);
  return (
    <span className={`inline-flex items-center ${className}`} title={p.name}>
      <Image
        src={`/images/brands/v2-${mono ? 'mono' : 'color'}/${p.slug}.webp`}
        alt={p.name}
        width={p.w}
        height={p.h}
        quality={95}
        sizes={`${Math.ceil((h * p.w) / p.h) * 2}px`}
        style={{ height: h, width: 'auto' }}
      />
    </span>
  );
}

function Svg({ icon, className, color }: { icon: SvgIcon; className?: string; color?: string }) {
  const [x, y, w, h] = icon.vb;
  return (
    <svg
      viewBox={`${x} ${y} ${w} ${h}`}
      className={className}
      style={{ color: color ?? icon.color }}
      aria-hidden
      fill="currentColor"
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}

/** Official social / messaging icons (WhatsApp, Instagram, Facebook, TikTok). */
export function SocialIcon({ name, className = 'w-4 h-4', brandColor = false }: { name: 'whatsapp' | 'instagram' | 'facebook' | 'tiktok'; className?: string; brandColor?: boolean }) {
  return <Svg icon={SOCIAL_SVGS[name]} className={className} color={brandColor ? undefined : 'currentColor'} />;
}
