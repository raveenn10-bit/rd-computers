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
        className={`w-auto object-contain ${className}`}
        priority
      />
      {festive && (
        <svg
          viewBox="0 0 80 60"
          className="pointer-events-none absolute -top-[13%] left-[20%] w-[28%] h-auto rotate-[-16deg] drop-shadow-[0_2px_2px_rgba(0,0,0,.18)]"
          aria-hidden="true"
        >
          <path d="M9 42 C22 21 37 11 54 5 C59 14 60 24 58 37 C65 39 70 44 71 49 C55 45 38 44 13 50 Z" fill="#C8102E" />
          <path d="M16 39 C29 19 43 11 54 5 C48 12 45 25 48 40 Z" fill="#E21A26" opacity=".85" />
          <path d="M11 43 Q39 36 66 44 Q71 46 70 51 Q45 45 13 53 Q6 51 11 43 Z" fill="#fffaf2" />
          <path d="M12 47 Q39 41 67 47" stroke="#d6d4cf" strokeWidth="1.6" fill="none" opacity=".7" />
          <circle cx="57" cy="8" r="7" fill="#fffaf2" />
          <circle cx="55" cy="6" r="2" fill="#fff" opacity=".75" />
        </svg>
      )}
    </span>
  );
}
