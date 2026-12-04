import { timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { processQueue, redactDelivered } from '@/lib/leads/outbox';
import { logEvent } from '@/lib/log';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Retry worker for queued enquiries. Call every 5 minutes from a scheduler
 * (Netlify scheduled function, Vercel cron, GitHub Actions, cron-job.org …):
 *
 *   POST /api/cron/deliver-leads
 *   Authorization: Bearer <CRON_SECRET>
 */
function authorised(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

function safeErrorCode(error: unknown): string {
  if (!error || typeof error !== 'object') return 'unknown';
  const value = error as { code?: unknown; name?: unknown };
  if (typeof value.code === 'number') return `E${value.code}`;
  if (typeof value.code === 'string' && /^[A-Za-z0-9_-]{1,32}$/.test(value.code)) return value.code;
  if (typeof value.name === 'string' && /^[A-Za-z][A-Za-z0-9]{0,40}$/.test(value.name)) return value.name;
  return 'unknown';
}

async function handle(request: NextRequest) {
  if (!authorised(request)) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 });
  try {
    const stats = await processQueue(50);
    const redacted = await redactDelivered();
    logEvent('info', 'cron.deliver_leads', { ...stats, redacted });
    return NextResponse.json({ ...stats, redacted }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    logEvent('error', 'cron.deliver_leads_failed', { errorCode: safeErrorCode(error) });
    return NextResponse.json({ error: 'Queue processing failed.' }, { status: 500 });
  }
}

export const POST = handle;
export const GET = handle;
