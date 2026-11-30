'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

type Campaign = {
  id: string;
  title: string;
  href: string;
  desktop: string;
  mobile: string;
};

const CAMPAIGNS: Campaign[] = [
  {
    id: 'laptops',
    title: 'Christmas laptop offers',
    href: '/category/brand-new-laptops',
    desktop: '/images/campaigns/christmas-laptops-desktop.webp',
    mobile: '/images/campaigns/christmas-laptops-mobile.webp',
  },
  {
    id: 'printers',
    title: 'Christmas printer offers',
    href: '/category/printers',
    desktop: '/images/campaigns/christmas-printers-desktop.webp',
    mobile: '/images/campaigns/christmas-printers-mobile.webp',
  },
  {
    id: 'gaming',
    title: 'Christmas custom PC offers',
    href: '/shop?tab=pc-builder',
    desktop: '/images/campaigns/christmas-gaming-desktop.webp',
    mobile: '/images/campaigns/christmas-gaming-mobile.webp',
  },
];

export function ChristmasCampaignBanners() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(CAMPAIGNS);

  useEffect(() => {
    setCampaigns((current) => [...current].sort(() => Math.random() - 0.5));
  }, []);

  return (
    <section aria-label="Christmas promotions" className="max-w-[1500px] mx-auto px-3 sm:px-4 py-8 sm:py-12">
      <div className="space-y-4 sm:space-y-6">
        {campaigns.map((campaign, index) => (
          <Link
            key={campaign.id}
            href={campaign.href}
            className="group relative block overflow-hidden rounded-[22px] sm:rounded-[28px] bg-[#101114] border border-black/10 shadow-[0_20px_55px_-30px_rgba(16,17,20,0.55)] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D71920]/30"
          >
            <div className="relative aspect-[4/5] sm:hidden">
              <Image
                src={campaign.mobile}
                alt={campaign.title}
                fill
                priority={index === 0}
                sizes="100vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.015]"
              />
            </div>
            <div className="relative hidden sm:block aspect-[8/3]">
              <Image
                src={campaign.desktop}
                alt={campaign.title}
                fill
                priority={index === 0}
                sizes="(max-width: 1536px) 100vw, 1500px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.015]"
              />
            </div>
            <span className="sr-only">Open {campaign.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
