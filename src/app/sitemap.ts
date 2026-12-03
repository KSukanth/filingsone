import type { MetadataRoute } from 'next';
import { site } from '@/config/site';
import { services } from '@/content/services';
import { getPublishedArticles } from '@/lib/cms/articles';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${site.url}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${site.url}/services`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${site.url}/about`, lastModified: now, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${site.url}/resources`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${site.url}/contact`, lastModified: now, changeFrequency: 'yearly', priority: 0.8 },
    { url: `${site.url}/privacy-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${site.url}/terms-and-conditions`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${site.url}/disclaimer`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
  ];
  const servicePages: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${site.url}/services/${s.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.9,
  }));
  const articles = (await getPublishedArticles()).map((a) => ({
    url: `${site.url}/resources/${a.slug}`,
    lastModified: new Date(a.updatedAt),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));
  return [...staticPages, ...servicePages, ...articles];
}
