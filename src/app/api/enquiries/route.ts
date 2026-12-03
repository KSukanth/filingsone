import { NextResponse, type NextRequest } from 'next/server';
import { after } from 'next/server';
import { fieldErrors, submissionSchema } from '@/lib/leads/schema';
import { acceptSubmission, processQueue } from '@/lib/leads/outbox';
import { clientIp, hashIp, isSameOrigin, rateLimit, verifyTurnstile } from '@/lib/security';
import { notifyNewEnquiry } from '@/lib/notify';
import { serviceLabel } from '@/content/services';
import { logEvent } from '@/lib/log';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MIN_FILL_MS = 2500;

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

/**
 * POST /api/enquiries — enquiry, contact and callback forms.
 * 200 { ok: true, reference }    → saved in the CRM, or safely queued for CRM delivery
 * 422 { ok: false, fieldErrors } → validation errors
 * 429 / 403 / 503                → rate limited / rejected / temporarily unavailable (nothing saved)
 */
export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) return reply(403, { ok: false, error: 'Request rejected.' });

  const ip = clientIp(request);
  const ipKey = hashIp(ip);
  const [burst, hourly] = await Promise.all([rateLimit(`enq:m:${ipKey}`, 5, 60), rateLimit(`enq:h:${ipKey}`, 20, 3600)]);
  if (!burst.allowed || !hourly.allowed) {
    return reply(429, { ok: false, error: 'Too many submissions. Please wait a few minutes and try again.' });
  }

  const raw = await request.json().catch(() => null);
  if (!raw || typeof raw !== 'object') return reply(400, { ok: false, error: 'Invalid request.' });

  const parsed = submissionSchema.safeParse(raw);
  if (!parsed.success) {
    return reply(422, { ok: false, error: 'Please correct the highlighted fields.', fieldErrors: fieldErrors(parsed.error) });
  }
  const input = parsed.data;

  // Spam checks. We answer 400 (never a fake success) so a real visitor caught by mistake knows
  // to retry, without revealing which check failed.
  if (input.website || input.elapsedMs < MIN_FILL_MS) {
    logEvent('warn', 'enquiry.spam_rejected', { reason: input.website ? 'honeypot' : 'too_fast' });
    return reply(400, { ok: false, error: 'We could not verify your submission. Please wait a moment and try again.' });
  }
  if (!(await verifyTurnstile(input.turnstileToken, ip))) {
    return reply(400, { ok: false, error: 'Please complete the verification and try again.' });
  }

  const result = await acceptSubmission(input);
  if (!result.ok) {
    return reply(503, {
      ok: false,
      error: 'We could not save your enquiry right now. Please try again in a few minutes, or call or WhatsApp us directly.',
    });
  }

  if (result.state !== 'duplicate') {
    after(async () => {
      await notifyNewEnquiry({ leadId: result.reference, service: serviceLabel(input.service), formType: input.formType, state: result.state });
      // Opportunistically drain any older queued enquiries.
      if (result.state === 'delivered') await processQueue(5).catch(() => undefined);
    });
  }

  return reply(200, { ok: true, reference: result.reference });
}
