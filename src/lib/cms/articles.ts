import 'server-only';
import { ObjectId, type WithId } from 'mongodb';
import { unstable_cache } from 'next/cache';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { logEvent } from '@/lib/log';

export const ARTICLES_TAG = 'articles';

export interface Category {
  slug: string;
  name: string;
  description: string;
  order: number;
}

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  /** Markdown. */
  body: string;
  categorySlug: string;
  featuredImageId: string | null;
  featuredImageAlt: string;
  seoTitle: string;
  seoDescription: string;
  status: 'draft' | 'published';
  /** Who reviewed the regulatory content before publication (required to publish). */
  reviewedBy: string;
  reviewedAt: Date | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type ArticleSummary = Pick<Article, 'slug' | 'title' | 'excerpt' | 'categorySlug' | 'featuredImageId' | 'featuredImageAlt' | 'publishedAt' | 'updatedAt'>;

/** Default categories (also created by `npm run cms:seed`). */
export const defaultCategories: Category[] = [
  { slug: 'business-guides', name: 'Business Guides', description: 'Practical guides to starting and structuring a business in India.', order: 1 },
  { slug: 'tax-compliance-updates', name: 'Tax & Compliance Updates', description: 'GST, income tax, TDS, ROC, MCA, ESI and EPF updates.', order: 2 },
  { slug: 'import-export-guides', name: 'Import & Export Guides', description: 'IEC registration and import–export documentation basics.', order: 3 },
];

/** Topics shown under each category while articles are being prepared and reviewed. */
export const categoryTopics: Record<string, string[]> = {
  'business-guides': ['How to Start a Business in India', 'Proprietorship vs Partnership vs LLP', 'Private Limited Company Registration Guide', 'Essential Registrations for New Businesses'],
  'tax-compliance-updates': ['GST Updates', 'Income Tax Updates', 'TDS Updates', 'ROC and MCA Updates', 'ESI and EPF Updates'],
  'import-export-guides': ['IEC Registration Guide', 'Import Documentation Basics', 'Export Documentation Basics', 'Import & Export Compliance'],
};

const summaryProjection = { slug: 1, title: 1, excerpt: 1, categorySlug: 1, featuredImageId: 1, featuredImageAlt: 1, publishedAt: 1, updatedAt: 1, _id: 0 } as const;

async function readCategories(): Promise<Category[]> {
  if (!isDatabaseConfigured()) return defaultCategories;
  try {
    const rows = await (await getDb()).collection<Category>('categories').find({}, { projection: { _id: 0 } }).sort({ order: 1, name: 1 }).toArray();
    return rows.length ? rows : defaultCategories;
  } catch (error) {
    logEvent('warn', 'cms.categories_read_failed', { message: (error as Error).message });
    return defaultCategories;
  }
}

async function readPublished(): Promise<ArticleSummary[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    return await (await getDb())
      .collection<Article>('articles')
      .find({ status: 'published' }, { projection: summaryProjection })
      .sort({ publishedAt: -1 })
      .limit(500)
      .toArray() as ArticleSummary[];
  } catch (error) {
    logEvent('warn', 'cms.articles_read_failed', { message: (error as Error).message });
    return [];
  }
}

async function readPublishedArticle(slug: string): Promise<Article | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    return await (await getDb()).collection<Article>('articles').findOne({ slug, status: 'published' }, { projection: { _id: 0 } });
  } catch {
    return null;
  }
}

export const getCategories = unstable_cache(readCategories, ['cms-categories'], { tags: [ARTICLES_TAG], revalidate: 300 });
export const getPublishedArticles = unstable_cache(readPublished, ['cms-published'], { tags: [ARTICLES_TAG], revalidate: 300 });
export const getPublishedArticle = unstable_cache(readPublishedArticle, ['cms-article'], { tags: [ARTICLES_TAG], revalidate: 300 });

// ------------------------------------------------------------------ admin (uncached)

export type AdminArticle = WithId<Article>;

export async function adminListArticles(): Promise<AdminArticle[]> {
  return (await getDb()).collection<Article>('articles').find({}, { projection: { body: 0 } }).sort({ updatedAt: -1 }).toArray() as Promise<AdminArticle[]>;
}

export async function adminGetArticle(id: string): Promise<AdminArticle | null> {
  if (!ObjectId.isValid(id)) return null;
  return (await getDb()).collection<Article>('articles').findOne({ _id: new ObjectId(id) });
}

export async function adminSaveArticle(id: string | null, data: Omit<Article, 'createdAt' | 'updatedAt' | 'publishedAt' | 'reviewedAt'>): Promise<string> {
  const col = (await getDb()).collection<Article>('articles');
  const now = new Date();
  const existing = id && ObjectId.isValid(id) ? await col.findOne({ _id: new ObjectId(id) }) : null;
  const publishedAt = data.status === 'published' ? existing?.publishedAt ?? now : existing?.publishedAt ?? null;
  const reviewedAt = data.reviewedBy ? (existing?.reviewedBy === data.reviewedBy ? existing.reviewedAt ?? now : now) : null;
  if (existing) {
    await col.updateOne({ _id: existing._id }, { $set: { ...data, publishedAt, reviewedAt, updatedAt: now } });
    return existing._id.toHexString();
  }
  const res = await col.insertOne({ ...data, publishedAt, reviewedAt, createdAt: now, updatedAt: now } as Article);
  return res.insertedId.toHexString();
}

export async function adminDeleteArticle(id: string): Promise<void> {
  if (!ObjectId.isValid(id)) return;
  await (await getDb()).collection('articles').deleteOne({ _id: new ObjectId(id) });
}

export async function adminSetStatus(id: string, status: Article['status']): Promise<void> {
  if (!ObjectId.isValid(id)) return;
  const col = (await getDb()).collection<Article>('articles');
  const set: Partial<Article> = { status, updatedAt: new Date() };
  if (status === 'published') {
    const current = await col.findOne({ _id: new ObjectId(id) }, { projection: { publishedAt: 1, reviewedBy: 1 } });
    if (!current?.reviewedBy) throw new Error('Record who reviewed this article before publishing it.');
    if (!current.publishedAt) set.publishedAt = new Date();
  }
  await col.updateOne({ _id: new ObjectId(id) }, { $set: set });
}

export async function adminListCategories(): Promise<Category[]> {
  return readCategories();
}

export async function adminSaveCategory(category: Category, originalSlug: string | null): Promise<void> {
  const db = await getDb();
  const col = db.collection<Category>('categories');
  if (!(await col.countDocuments())) await col.insertMany(defaultCategories.map((c) => ({ ...c })));
  if (originalSlug && originalSlug !== category.slug) {
    await col.updateOne({ slug: originalSlug }, { $set: category });
    await db.collection('articles').updateMany({ categorySlug: originalSlug }, { $set: { categorySlug: category.slug } });
  } else {
    await col.updateOne({ slug: category.slug }, { $set: category }, { upsert: true });
  }
}

export async function adminDeleteCategory(slug: string): Promise<void> {
  const db = await getDb();
  if (await db.collection('articles').countDocuments({ categorySlug: slug })) {
    throw new Error('Move or delete the articles in this category first.');
  }
  const col = db.collection<Category>('categories');
  if (!(await col.countDocuments())) await col.insertMany(defaultCategories.map((c) => ({ ...c })));
  await col.deleteOne({ slug });
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
}
