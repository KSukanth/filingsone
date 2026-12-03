import 'server-only';
import { createHash, createHmac } from 'node:crypto';

/**
 * Server-to-server client for the MNC Filings CRM website-lead intake endpoint:
 *   POST {CRM_BASE_URL}/api/integrations/website-leads
 * (implemented in the CRM repo: src/app/api/integrations/website-leads/route.ts).
 *
 * Authentication: HMAC-SHA256 over `${timestamp}.${rawBody}` with CRM_WEBSITE_LEAD_SECRET,
 * sent as `X-FilingsOne-Signature: sha256=<hex>` with `X-FilingsOne-Timestamp: <unix seconds>`.
 * The secret never leaves the server.
 *
 * Idempotency: the CRM lead id is derived from the website submission id, so a retried delivery
 * of the same enquiry targets the same CRM primary key and can never create a second lead.
 */

export interface CrmLeadPayload {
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
  | { ok: true; leadId: string; duplicate: boolean }
  | { ok: false; retryable: boolean; status: number | null; error: string };

export function isCrmConfigured(): boolean {
  return Boolean(process.env.CRM_BASE_URL && process.env.CRM_WEBSITE_LEAD_SECRET);
}

/** MNC-<year>-<12 hex chars>, matching the CRM's generateLeadId() format and LEAD_ID pattern. */
export function crmLeadIdFor(submissionId: string, submittedAt: Date): string {
  const salt = process.env.CRM_WEBSITE_LEAD_SECRET ?? '';
  const digest = createHash('sha256').update(`filingsone:${salt}:${submissionId}`).digest('hex');
  const year = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric' }).format(submittedAt);
  return `MNC-${year}-${digest.slice(0, 12).toUpperCase()}`;
}

export function signBody(body: string, timestamp: number, secret: string): string {
  return 'sha256=' + createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
}

const TIMEOUT_MS = Number(process.env.CRM_TIMEOUT_MS || 8000);

export async function deliverToCrm(payload: CrmLeadPayload): Promise<CrmDeliveryResult> {
  const base = process.env.CRM_BASE_URL;
  const secret = process.env.CRM_WEBSITE_LEAD_SECRET;
  if (!base || !secret) return { ok: false, retryable: true, status: null, error: 'CRM integration is not configured.' };

  const body = JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${base.replace(/\/$/, '')}/api/integrations/website-leads`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-FilingsOne-Timestamp': String(timestamp),
        'X-FilingsOne-Signature': signBody(body, timestamp, secret),
        'Idempotency-Key': payload.lead_id,
      },
      body,
      signal: controller.signal,
      cache: 'no-store',
    });
    const data = (await response.json().catch(() => ({}))) as { lead_id?: string; duplicate?: boolean; error?: string };
    if (response.ok && data.lead_id === payload.lead_id) {
      return { ok: true, leadId: data.lead_id, duplicate: Boolean(data.duplicate) };
    }
    if (response.ok) {
      return { ok: false, retryable: true, status: response.status, error: 'CRM response did not confirm the lead id.' };
    }
    // 4xx other than timeout / rate limit / auth clock-skew are permanent: retrying the same payload cannot succeed.
    const retryable = response.status >= 500 || response.status === 408 || response.status === 429 || response.status === 401;
    return { ok: false, retryable, status: response.status, error: (data.error || `HTTP ${response.status}`).slice(0, 300) };
  } catch (error) {
    const message = error instanceof Error ? (error.name === 'AbortError' ? 'CRM request timed out.' : error.message) : 'Network error.';
    return { ok: false, retryable: true, status: null, error: message.slice(0, 300) };
  } finally {
    clearTimeout(timer);
  }
}
