import type { MetadataRoute } from 'next';
import { CATEGORIES, PRODUCTS } from '@/data/catalog';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://rdcomputers.lk';
  const staticRoutes = [
    '',
    '/shop',
    '/pc-builder',
    '/special-offers',
    '/services',
    '/about',
    '/contact',
    '/cart',
    '/wishlist',
    '/checkout',
    '/account',
    '/warranty',
    '/privacy-policy',
    '/terms',
    '/search',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  // Empty categories are left out until they have products (thin pages)
  const categoryRoutes = CATEGORIES.filter((cat) => cat.count > 0).map((cat) => ({
    url: `${baseUrl}/category/${cat.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const productRoutes = PRODUCTS.map((prod) => ({
    url: `${baseUrl}/product/${prod.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
