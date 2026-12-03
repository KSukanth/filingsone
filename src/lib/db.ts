import 'server-only';
import { MongoClient, type Db } from 'mongodb';

/**
 * Website database (separate from the CRM database). Holds the lead outbox, CMS content,
 * site settings, rate-limit counters and uploaded media. Leads themselves live in the CRM.
 *
 * MONGO_WEB_URI       e.g. mongodb+srv://…  (can be the same cluster as the CRM)
 * MONGO_WEB_DATABASE  e.g. filingsone_web
 */

const globalForMongo = globalThis as unknown as { __webMongo?: Promise<MongoClient>; __webIndexes?: Promise<void> };

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGO_WEB_URI && process.env.MONGO_WEB_DATABASE);
}

async function client(): Promise<MongoClient> {
  const uri = process.env.MONGO_WEB_URI;
  if (!uri) throw new Error('MONGO_WEB_URI is not configured.');
  globalForMongo.__webMongo ??= new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10,
    appName: 'filingsone-website',
  })
    .connect()
    .catch((error) => {
      globalForMongo.__webMongo = undefined;
      throw error;
    });
  return globalForMongo.__webMongo;
}

export async function getDb(): Promise<Db> {
  const db = (await client()).db(process.env.MONGO_WEB_DATABASE);
  globalForMongo.__webIndexes ??= ensureIndexes(db).catch((error) => {
    globalForMongo.__webIndexes = undefined;
    throw error;
  });
  await globalForMongo.__webIndexes;
  return db;
}

async function ensureIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection('enquiries').createIndexes([
      { key: { submissionId: 1 }, unique: true, name: 'submissionId_unique' },
      { key: { crmLeadId: 1 }, unique: true, name: 'crmLeadId_unique' },
      { key: { status: 1, nextAttemptAt: 1 }, name: 'delivery_queue' },
      { key: { dedupeKey: 1, createdAt: -1 }, name: 'dedupe_window' },
    ]),
    db.collection('rate_limits').createIndexes([
      { key: { expiresAt: 1 }, expireAfterSeconds: 0, name: 'ttl' },
    ]),
    db.collection('articles').createIndexes([
      { key: { slug: 1 }, unique: true, name: 'slug_unique' },
      { key: { status: 1, publishedAt: -1 }, name: 'published' },
    ]),
    db.collection('categories').createIndexes([{ key: { slug: 1 }, unique: true, name: 'slug_unique' }]),
    db.collection('seo').createIndexes([{ key: { path: 1 }, unique: true, name: 'path_unique' }]),
  ]);
}
