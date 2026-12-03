import Image from 'next/image';
import { SITE } from '@/data/site';

export function FestiveLogo({ className = '' }: { className?: string }) {
  const festive = Object.values(SITE.christmas).some(Boolean);
  return (
    <span className="relative inline-flex shrink-0" aria-label="RD Computers Minuwangoda">
      <Image
        src="/images/rd-logo-stacked.webp"
        alt="RD Computers Minuwangoda"
        width={640}
        height={317}
        className={`logo-on-light w-auto object-contain ${className}`}
        priority
      />
      <Image
        src="/images/rd-logo-stacked-light.webp"
        alt=""
        aria-hidden
        width={640}
        height={317}
        className={`logo-on-dark w-auto object-contain ${className}`}
        priority
      />
      {festive && (
        <Image
          src="/images/rd-christmas-hat.webp"
          alt=""
          aria-hidden="true"
          width={768}
          height={512}
          className="pointer-events-none absolute -top-[32%] left-1/2 h-auto w-[40%] max-w-none"
        />
      )}
    </span>
  );
}
