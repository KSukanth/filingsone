import { NextResponse } from 'next/server';
import { isDatabaseConfigured, getDb } from '@/lib/db';
import { isCrmConfigured } from '@/lib/crm/client';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Liveness + configuration check (no secrets or data are exposed). */
export async function GET() {
  let database: 'ok' | 'not_configured' | 'error' = 'not_configured';
  if (isDatabaseConfigured()) {
    try {
      await (await getDb()).command({ ping: 1 });
      database = 'ok';
    } catch {
      database = 'error';
    }
  }
  const crm = isCrmConfigured() ? 'configured' : 'not_configured';
  const healthy = database !== 'error' && crm === 'configured';
  return NextResponse.json({ status: healthy ? 'ok' : 'degraded', database, crm }, { status: healthy ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
