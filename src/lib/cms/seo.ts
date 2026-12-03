import 'server-only';
import type { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import { site } from '@/config/site';
import { getDb, isDatabaseConfigured } from '@/lib/db';

/**
 * Page metadata: code defaults per page, with optional title/description overrides managed in
 * Admin → SEO (stored in the `seo` collection keyed by path).
 */

export const SEO_TAG = 'seo';

export interface SeoOverride {
  path: string;
  title?: string;
  description?: string;
}

async function readOverrides(): Promise<Record<string, SeoOverride>> {
  if (!isDatabaseConfigured()) return {};
  try {
    const rows = await (await getDb()).collection<SeoOverride>('seo').find({}, { projection: { _id: 0 } }).toArray();
    return Object.fromEntries(rows.map((r) => [r.path, r]));
  } catch {
    return {};
  }
}

export const getSeoOverrides = unstable_cache(readOverrides, ['seo-overrides'], { tags: [SEO_TAG], revalidate: 300 });

export async function saveSeoOverride(override: SeoOverride): Promise<void> {
  const col = (await getDb()).collection<SeoOverride>('seo');
  if (!override.title && !override.description) {
    await col.deleteOne({ path: override.path });
    return;
  }
  await col.updateOne({ path: override.path }, { $set: override }, { upsert: true });
}

export const readSeoOverridesForAdmin = readOverrides;

interface PageMetaInput {
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
}

/** Builds Next.js metadata with canonical URL, Open Graph and Twitter tags. */
export async function pageMetadata(input: PageMetaInput): Promise<Metadata> {
  const override = (await getSeoOverrides())[input.path];
  const title = override?.title || input.title;
  const description = override?.description || input.description;
  const url = `${site.url}${input.path === '/' ? '' : input.path}`;
  const image = input.image ?? '/images/og-default.jpg';
  return {
    title: input.path === '/' ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    robots: input.noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      type: input.type ?? 'website',
      url,
      title,
      description,
      siteName: site.name,
      locale: site.locale,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
      ...(input.publishedTime ? { publishedTime: input.publishedTime, modifiedTime: input.modifiedTime } : {}),
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
