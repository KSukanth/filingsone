import 'server-only';
import { createHash } from 'node:crypto';

/** FilingsOne backend client for the CRM's dedicated FilingsOne partner endpoint. */
export interface CrmLeadPayload {
  /** Stable outbox reference retained for compatibility with saved pre-integration queue records. */
  lead_id: string;
  submitted_at: string;
  form_type: 'enquiry' | 'contact' | 'callback';
  name: string;
  mobile: string;
  email: string;
  business_name: string;
  business_type: string;
  service: string;
  requirement: string;
  source_page: string;
  landing_page: string;
  referrer: string;
  utm: { source: string; medium: string; campaign: string; term: string; content: string };
}

export type CrmDeliveryResult =
  | { ok: true; leadId: string; duplicate: boolean; status: number }
  | { ok: false; retryable: boolean; status: number | null; error: string; retryAfterMs?: number };

const endpoint = '/api/integrations/partners/filingsone/leads';
const TIMEOUT_MS = Number(process.env.CRM_TIMEOUT_MS || 8000);

export function isCrmConfigured(): boolean {
  return Boolean(process.env.CRM_BASE_URL && process.env.FILINGS_ONE_PARTNER_API_KEY);
}

/** Server-derived partner reference; stable when the browser retries the same saved form attempt. */
export function partnerSubmissionIdFor(submissionId: string): string {
  const digest = createHash('sha256').update(`filingsone:${submissionId}`).digest('hex').slice(0, 40);
  return `FO-${digest}`;
}

/** Temporary outbox display value replaced with the CRM-generated lead ID after confirmation. */
export function crmLeadIdFor(submissionId: string, submittedAt: Date): string {
  const year = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric' }).format(submittedAt);
  const digest = createHash('sha256').update(`filingsone-outbox:${submissionId}`).digest('hex').slice(0, 20).toUpperCase();
  return `FO-PENDING-${year}-${digest}`;
}

function localSubmissionDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}

function notesFor(payload: CrmLeadPayload): string {
  const utm = Object.entries(payload.utm).filter(([, value]) => value).map(([key, value]) => `${key}=${value}`).join(', ');
  return [
    `FilingsOne form: ${payload.form_type}`,
    `FilingsOne service selection: ${payload.service}`,
    payload.business_type ? `Business type: ${payload.business_type}` : '',
    payload.source_page ? `Source page: ${payload.source_page}` : '',
    payload.landing_page ? `Landing page: ${payload.landing_page}` : '',
    payload.referrer ? `Referrer: ${payload.referrer}` : '',
    utm ? `UTM: ${utm}` : '',
    `Submitted at: ${payload.submitted_at}`,
  ].filter(Boolean).join('\n');
}

function requestBody(payload: CrmLeadPayload, partnerSubmissionId: string): string {
  return JSON.stringify({
    partner_submission_id: partnerSubmissionId,
    lead: {
      date: localSubmissionDate(payload.submitted_at),
      client_name: payload.name,
      mobile_number: payload.mobile,
      email: payload.email,
      company_name: payload.business_name,
      service_required: payload.service,
      business_type: payload.business_type,
      requirement: payload.requirement,
      notes: notesFor(payload),
    },
  });
}

function parseRetryAfter(value: string | null, now = Date.now()): number | undefined {
  if (!value) return undefined;
  const seconds = Number(value.trim());
  if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds * 1000, 30 * 24 * 60 * 60 * 1000);
  const date = Date.parse(value);
  if (!Number.isFinite(date) || date <= now) return undefined;
  return Math.min(date - now, 30 * 24 * 60 * 60 * 1000);
}

export async function deliverToCrm(
  payload: CrmLeadPayload,
  partnerSubmissionId = partnerSubmissionIdFor(payload.lead_id),
): Promise<CrmDeliveryResult> {
  const base = process.env.CRM_BASE_URL;
  const apiKey = process.env.FILINGS_ONE_PARTNER_API_KEY;
  if (!base || !apiKey) return { ok: false, retryable: true, status: null, error: 'CRM partner integration is not configured.' };

  let target: URL;
  try {
    target = new URL(endpoint, base.endsWith('/') ? base : `${base}/`);
    if (process.env.NODE_ENV === 'production' && target.protocol !== 'https:') {
      return { ok: false, retryable: false, status: null, error: 'CRM partner endpoint must use HTTPS in production.' };
    }
  } catch {
    return { ok: false, retryable: false, status: null, error: 'CRM_BASE_URL is invalid.' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(target, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
        'Idempotency-Key': partnerSubmissionId,
      },
      body: requestBody(payload, partnerSubmissionId),
      signal: controller.signal,
      cache: 'no-store',
    });
    const data = (await response.json().catch(() => ({}))) as {
      success?: boolean;
      data?: { lead_id?: string; duplicate?: boolean };
      error?: { code?: string; message?: string } | string;
    };
    const leadId = data.data?.lead_id;
    if (response.ok && data.success === true && typeof leadId === 'string' && leadId) {
      return { ok: true, leadId, duplicate: Boolean(data.data?.duplicate), status: response.status };
    }
    if (response.ok) return { ok: false, retryable: true, status: response.status, error: 'CRM response did not confirm a lead ID.' };

    const retryable = response.status >= 500 || response.status === 408 || response.status === 429;
    const errorCode = typeof data.error === 'object' && data.error && typeof data.error.code === 'string'
      && /^[a-z0-9_-]{1,64}$/i.test(data.error.code) ? ` (${data.error.code})` : '';
    return {
      ok: false,
      retryable,
      status: response.status,
      error: `CRM returned HTTP ${response.status}${errorCode}.`,
      ...(response.status === 429 ? { retryAfterMs: parseRetryAfter(response.headers.get('retry-after')) } : {}),
    };
  } catch (error) {
    const timedOut = error instanceof Error && error.name === 'AbortError';
    return { ok: false, retryable: true, status: null, error: timedOut ? 'CRM request timed out.' : 'CRM network request failed.' };
  } finally {
    clearTimeout(timer);
  }
}
