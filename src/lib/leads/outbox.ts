import 'server-only';
import { createHash } from 'node:crypto';
import type { Collection, Db } from 'mongodb';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { crmLeadIdFor, deliverToCrm, isCrmConfigured, partnerSubmissionIdFor, type CrmDeliveryResult, type CrmLeadPayload } from '@/lib/crm/client';
import { serviceLabel } from '@/content/services';
import { normalizeIndianMobile, type SubmissionInput } from './schema';
import { logEvent } from '@/lib/log';

/**
 * Lead outbox.
 *
 *   1. Every valid submission is first persisted in `enquiries` (status "pending").
 *   2. Delivery to the CRM is attempted immediately.
 *   3. If the CRM is unavailable, the enquiry stays queued and is retried with exponential backoff
 *      by /api/cron/deliver-leads (and opportunistically on later submissions).
 *   4. The CRM lead id is derived from the submission id, so retries are idempotent in the CRM.
 *
 * The visitor sees success only when the CRM confirmed the lead OR the enquiry was persisted here.
 */

export type EnquiryStatus = 'pending' | 'delivered' | 'failed';

export interface EnquiryDoc {
  submissionId: string;
  /** Backend-derived immutable reference sent to the CRM and reused for every retry. */
  partnerSubmissionId?: string;
  crmLeadId: string;
  formType: SubmissionInput['formType'];
  payload: CrmLeadPayload | null;
  dedupeKey: string;
  status: EnquiryStatus;
  attempts: number;
  lastError: string | null;
  lastStatus: number | null;
  nextAttemptAt: Date;
  lockedUntil: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deliveredAt: Date | null;
  crmDuplicate: boolean;
  redactedAt?: Date;
  /** Summary kept after PII redaction, for the admin delivery log. */
  summary: { service: string; formType: string; sourcePage: string };
}

export type AcceptResult =
  | { ok: true; state: 'delivered' | 'queued' | 'duplicate'; reference: string }
  | { ok: false; error: string };

const MAX_ATTEMPTS = Number(process.env.LEAD_MAX_ATTEMPTS || 15);
const DEDUPE_WINDOW_MS = 10 * 60 * 1000;
const LOCK_MS = 60 * 1000;
const RETENTION_DAYS = Number(process.env.LEAD_PII_RETENTION_DAYS || 30);

function backoffMs(attempts: number): number {
  // 1 min, 2, 4, 8 … capped at 6 hours.
  return Math.min(60_000 * 2 ** Math.max(0, attempts - 1), 6 * 60 * 60 * 1000);
}

async function enquiries(db?: Db): Promise<Collection<EnquiryDoc>> {
  return (db ?? (await getDb())).collection<EnquiryDoc>('enquiries');
}

export function buildPayload(input: SubmissionInput, submittedAt: Date): CrmLeadPayload {
  const a = input.attribution;
  const isCallback = input.formType === 'callback';
  return {
    lead_id: crmLeadIdFor(input.submissionId, submittedAt),
    submitted_at: submittedAt.toISOString(),
    form_type: input.formType,
    name: input.fullName.trim(),
    mobile: normalizeIndianMobile(input.mobile)!,
    email: isCallback ? '' : input.email.trim().toLowerCase(),
    business_name: isCallback ? '' : input.businessName.trim(),
    business_type: isCallback ? '' : input.businessType,
    service: serviceLabel(input.service),
    requirement: isCallback ? 'Callback requested from the website.' : input.requirement.trim(),
    source_page: a.sourcePage,
    landing_page: a.landingPage,
    referrer: a.referrer,
    utm: { source: a.utmSource, medium: a.utmMedium, campaign: a.utmCampaign, term: a.utmTerm, content: a.utmContent },
  };
}

function dedupeKeyFor(payload: CrmLeadPayload): string {
  return createHash('sha256').update(`${payload.form_type}|${payload.mobile}|${payload.service}|${payload.requirement.toLowerCase()}`).digest('hex');
}

/** Persist (or recognise) a submission and attempt delivery. Never reports success without persistence or CRM confirmation. */
export async function acceptSubmission(input: SubmissionInput): Promise<AcceptResult> {
  const now = new Date();
  const payload = buildPayload(input, now);
  const partnerSubmissionId = partnerSubmissionIdFor(input.submissionId);

  if (!isDatabaseConfigured()) {
    // No outbox available: success only if the CRM confirms immediately.
    const result = await deliverToCrm(payload, partnerSubmissionId);
    logDelivery(payload.lead_id, result, 1);
    return result.ok ? { ok: true, state: 'delivered', reference: result.leadId } : { ok: false, error: 'unavailable' };
  }

  let col: Collection<EnquiryDoc>;
  try {
    col = await enquiries();
  } catch (error) {
    logEvent('error', 'outbox.db_unavailable', { errorCode: safeErrorCode(error) });
    const result = await deliverToCrm(payload, partnerSubmissionId);
    logDelivery(payload.lead_id, result, 1);
    return result.ok ? { ok: true, state: 'delivered', reference: result.leadId } : { ok: false, error: 'unavailable' };
  }

  // Same submission retried by the browser (double click, network retry): return the stored state.
  const existing = await col.findOne({ submissionId: input.submissionId });
  if (existing) return { ok: true, state: 'duplicate', reference: existing.crmLeadId };

  // Same person re-submitting the same request within a short window.
  const dedupeKey = dedupeKeyFor(payload);
  const recent = await col.findOne({ dedupeKey, createdAt: { $gte: new Date(now.getTime() - DEDUPE_WINDOW_MS) } });
  if (recent) return { ok: true, state: 'duplicate', reference: recent.crmLeadId };

  const doc: EnquiryDoc = {
    submissionId: input.submissionId,
    partnerSubmissionId,
    crmLeadId: payload.lead_id,
    formType: input.formType,
    payload,
    dedupeKey,
    status: 'pending',
    attempts: 0,
    lastError: null,
    lastStatus: null,
    nextAttemptAt: now,
    lockedUntil: new Date(now.getTime() + LOCK_MS),
    createdAt: now,
    updatedAt: now,
    deliveredAt: null,
    crmDuplicate: false,
    summary: { service: payload.service, formType: payload.form_type, sourcePage: payload.source_page },
  };

  try {
    await col.insertOne(doc);
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      const again = await col.findOne({ submissionId: input.submissionId });
      if (again) return { ok: true, state: 'duplicate', reference: again.crmLeadId };
    }
    logEvent('error', 'outbox.insert_failed', { errorCode: safeErrorCode(error) });
    const result = await deliverToCrm(payload, partnerSubmissionId);
    logDelivery(payload.lead_id, result, 1);
    return result.ok ? { ok: true, state: 'delivered', reference: result.leadId } : { ok: false, error: 'unavailable' };
  }

  // Persisted: the enquiry is safe. Try to deliver now (we already hold the lock).
  const crmLeadId = await attemptDelivery(col, doc);
  return { ok: true, state: crmLeadId ? 'delivered' : 'queued', reference: crmLeadId ?? payload.lead_id };
}

/** Attempts delivery of a claimed enquiry and records the outcome. Returns the confirmed CRM lead ID. */
async function attemptDelivery(col: Collection<EnquiryDoc>, doc: EnquiryDoc): Promise<string | null> {
  if (!doc.payload) return null;
  const attempts = doc.attempts + 1;
  // Older outbox rows predate the explicit field; derive the same stable value from their saved submission ID.
  const partnerSubmissionId = doc.partnerSubmissionId ?? partnerSubmissionIdFor(doc.submissionId);
  const result = await deliverToCrm(doc.payload, partnerSubmissionId);
  logDelivery(result.ok ? result.leadId : doc.crmLeadId, result, attempts);
  const now = new Date();
  if (result.ok) {
    await col.updateOne(
      { submissionId: doc.submissionId },
      { $set: { status: 'delivered', crmLeadId: result.leadId, partnerSubmissionId, attempts, deliveredAt: now, updatedAt: now, lastError: null, lastStatus: result.status, lockedUntil: null, crmDuplicate: result.duplicate } },
    );
    return result.leadId;
  }
  const exhausted = !result.retryable || attempts >= MAX_ATTEMPTS;
  await col.updateOne(
    { submissionId: doc.submissionId },
    {
      $set: {
        status: exhausted ? 'failed' : 'pending',
        partnerSubmissionId,
        attempts,
        lastError: result.error,
        lastStatus: result.status,
        nextAttemptAt: new Date(now.getTime() + (result.status === 429 && result.retryAfterMs !== undefined
          ? result.retryAfterMs
          : backoffMs(attempts))),
        lockedUntil: null,
        updatedAt: now,
      },
    },
  );
  if (exhausted) logEvent('error', 'outbox.delivery_failed_permanently', {
    lead: doc.crmLeadId, attempts, status: result.status, errorClass: deliveryErrorClass(result),
  });
  return null;
}

/** Claims and delivers due enquiries. Safe to run concurrently (claims are atomic). */
export async function processQueue(limit = 25): Promise<{ processed: number; delivered: number; pending: number; failed: number }> {
  const stats = { processed: 0, delivered: 0, pending: 0, failed: 0 };
  if (!isDatabaseConfigured() || !isCrmConfigured()) return stats;
  const col = await enquiries();
  for (let i = 0; i < limit; i++) {
    const now = new Date();
    const claimed = await col.findOneAndUpdate(
      { status: 'pending', nextAttemptAt: { $lte: now }, $or: [{ lockedUntil: null }, { lockedUntil: { $lte: now } }] },
      { $set: { lockedUntil: new Date(now.getTime() + LOCK_MS) } },
      { sort: { nextAttemptAt: 1 }, returnDocument: 'after' },
    );
    if (!claimed) break;
    stats.processed++;
    if (await attemptDelivery(col, claimed)) stats.delivered++;
  }
  stats.pending = await col.countDocuments({ status: 'pending' });
  stats.failed = await col.countDocuments({ status: 'failed' });
  return stats;
}

/** Re-queues a failed enquiry (admin action). */
export async function requeue(submissionId: string): Promise<boolean> {
  const col = await enquiries();
  const res = await col.updateOne(
    { submissionId, status: 'failed', payload: { $ne: null } },
    { $set: { status: 'pending', nextAttemptAt: new Date(), lockedUntil: null, attempts: 0, updatedAt: new Date() } },
  );
  return res.modifiedCount === 1;
}

/** Removes personal data from delivered enquiries after the retention period (the CRM is the system of record). */
export async function redactDelivered(): Promise<number> {
  if (!isDatabaseConfigured()) return 0;
  const col = await enquiries();
  const cutoff = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000);
  const res = await col.updateMany(
    { status: 'delivered', deliveredAt: { $lte: cutoff }, payload: { $ne: null } },
    { $set: { payload: null, redactedAt: new Date() } },
  );
  return res.modifiedCount;
}

export async function listEnquiries(status: EnquiryStatus | 'all', limit = 100) {
  const col = await enquiries();
  const filter = status === 'all' ? {} : { status };
  return col
    .find(filter, { projection: { payload: 0, dedupeKey: 0 } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
}

export async function outboxCounts() {
  const col = await enquiries();
  const [pending, failed, delivered] = await Promise.all([
    col.countDocuments({ status: 'pending' }),
    col.countDocuments({ status: 'failed' }),
    col.countDocuments({ status: 'delivered' }),
  ]);
  return { pending, failed, delivered };
}

function logDelivery(leadId: string, result: CrmDeliveryResult, attempt: number) {
  if (result.ok) logEvent('info', 'crm.lead_delivered', { lead: result.leadId || leadId, attempt, status: result.status, duplicate: result.duplicate });
  else logEvent('warn', 'crm.lead_delivery_failed', {
    lead: leadId, attempt, status: result.status, retryable: result.retryable, errorClass: deliveryErrorClass(result),
  });
}

function deliveryErrorClass(result: Extract<CrmDeliveryResult, { ok: false }>): string {
  if (result.status === 401 || result.status === 403) return 'authentication';
  if (result.status === 429) return 'rate_limit';
  if (result.status !== null && result.status >= 500) return 'server_error';
  if (result.status !== null) return 'http_client_error';
  if (/configured|invalid/i.test(result.error)) return 'configuration';
  if (/timed out/i.test(result.error)) return 'timeout';
  return 'network';
}

function safeErrorCode(error: unknown): string {
  if (!error || typeof error !== 'object') return 'unknown';
  const value = error as { code?: unknown; name?: unknown };
  if (typeof value.code === 'number') return `E${value.code}`;
  if (typeof value.code === 'string' && /^[A-Za-z0-9_-]{1,32}$/.test(value.code)) return value.code;
  if (typeof value.name === 'string' && /^[A-Za-z][A-Za-z0-9]{0,40}$/.test(value.name)) return value.name;
  return 'unknown';
}
