import 'server-only';
import { createHash } from 'node:crypto';
import type { NextRequest } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/lib/db';

/** Client IP from the proxy headers set by the hosting platform. */
export function clientIp(request: NextRequest): string {
  return (
    request.headers.get('x-nf-client-connection-ip') ||
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

/** IPs are only stored hashed. */
export function hashIp(ip: string): string {
  return createHash('sha256').update(`${process.env.RATE_LIMIT_SALT || 'filingsone'}:${ip}`).digest('hex').slice(0, 32);
}

const memory = new Map<string, { count: number; resetAt: number }>();

/**
 * Fixed-window rate limit. Uses MongoDB (shared across serverless instances) when configured,
 * otherwise an in-process map.
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number): Promise<{ allowed: boolean; retryAfter: number }> {
  const now = Date.now();
  const windowStart = Math.floor(now / (windowSeconds * 1000)) * windowSeconds * 1000;
  const id = `${key}:${windowStart}`;
  const resetAt = windowStart + windowSeconds * 1000;
  const retryAfter = Math.ceil((resetAt - now) / 1000);

  if (isDatabaseConfigured()) {
    try {
      const db = await getDb();
      const doc = await db.collection<{ _id: string; count: number; expiresAt: Date }>('rate_limits').findOneAndUpdate(
        { _id: id },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(resetAt + 60_000) } },
        { upsert: true, returnDocument: 'after' },
      );
      return { allowed: (doc?.count ?? 1) <= limit, retryAfter };
    } catch {
      // fall through to the in-memory limiter
    }
  }
  const entry = memory.get(id) ?? { count: 0, resetAt };
  entry.count++;
  memory.set(id, entry);
  if (memory.size > 5000) for (const [k, v] of memory) if (v.resetAt < now) memory.delete(k);
  return { allowed: entry.count <= limit, retryAfter };
}

/** Optional Cloudflare Turnstile verification (enabled when TURNSTILE_SECRET_KEY is set). */
export async function verifyTurnstile(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      cache: 'no-store',
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

/** Rejects cross-site POSTs (forms are only submitted from this site). */
export function isSameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return request.headers.get('sec-fetch-site') !== 'cross-site';
  try {
    return new URL(origin).host === request.headers.get('host');
  } catch {
    return false;
  }
}
