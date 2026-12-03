# FilingsOne Website → MNC Filings CRM integration

Every enquiry, contact and callback form on the website creates a lead in the existing MNC Filings CRM
(`D:\MNC_CRM\mncfilings-1`). The CRM stays the system of record; the website keeps no separate lead
database — only a short-lived delivery outbox.

```
Browser form ──► POST /api/enquiries (website, validates + anti-spam)
                   │ 1. save to outbox (website MongoDB, status "pending")
                   │ 2. deliver now ─────► POST {CRM}/api/integrations/website-leads  (HMAC signed)
                   │                          └─► leads + lead_activities (+ GST triggers) in one transaction
                   │ 3. if the CRM is down: stay queued
                   ▼
   /api/cron/deliver-leads (every 5 min) ── retries with backoff until delivered
```

## What was found in the CRM (Phase 1 inspection)

| Item | Finding |
| --- | --- |
| Stack | Next.js 15 App Router, MongoDB (migrated 1:1 from Supabase/PostgreSQL; `docs/mongo-data-layer.md`) |
| Lead store | `leads` collection; columns in `src/lib/db/schema.generated.ts` |
| Lead creation | `POST /api/leads` → `insertLead()` in `src/lib/server/leads/leads.ts` — **requires a staff session cookie and same-origin**, so it cannot be called server-to-server |
| Lead id | Caller-supplied text, format `MNC-<year>-<12 chars>` (`src/lib/generateLeadId.ts`) |
| Lead source | Free text; the CRM's list (`LEAD_SOURCES`) includes **"Website Enquiry"**, which is also the column default |
| Status | Enum; the new-lead value is **"New Lead"** (there is no "New") |
| Assignment | `assigned_staff` (name) + `assigned_staff_id` (= `user_profiles.id`) + `assigned_staff_name`, franchise taken from the staff row |
| Follow-ups / remarks | `follow_ups` and `lead_activities` collections keyed by `lead_id` |
| Triggers | `afterLeadInsert()` (GST conversion/history) must run in the same transaction as the insert |
| Machine auth precedent | WhatsApp webhook: HMAC-SHA256 over the raw body |

## What was added to the CRM (additive only — no existing file changed)

| File | Purpose |
| --- | --- |
| `src/app/api/integrations/website-leads/route.ts` | Public, HMAC-authenticated intake endpoint |
| `src/lib/server/integrations/website-leads.ts` | Validation, field mapping, idempotent insert using the CRM's own `insertRow`, `afterLeadInsert` and `withTransaction` |

CRM environment variables:

| Variable | Required | Meaning |
| --- | --- | --- |
| `WEBSITE_LEAD_WEBHOOK_SECRET` | yes | ≥ 32 chars; same value as the website's `CRM_WEBSITE_LEAD_SECRET` |
| `WEBSITE_LEAD_ASSIGNED_STAFF_ID` | no | `user_profiles.id` of an **Active** staff member to auto-assign website leads to. Unset → leads arrive unassigned and an admin assigns them in Lead Management (the existing flow). |
| `WEBSITE_LEAD_SOURCE` | no | Defaults to `Website Enquiry` |

## Request contract

`POST {CRM_BASE_URL}/api/integrations/website-leads`

Headers: `Content-Type: application/json`, `X-FilingsOne-Timestamp: <unix seconds>`,
`X-FilingsOne-Signature: sha256=<hex HMAC-SHA256(secret, "<timestamp>.<raw body>")>`.
Requests older than 5 minutes are rejected (replay protection).

```json
{
  "lead_id": "MNC-2026-1D7529F733E3",
  "submitted_at": "2026-12-03T05:10:00.000Z",
  "form_type": "enquiry | contact | callback",
  "name": "Arun Kumar",
  "mobile": "9876543210",
  "email": "arun@example.com",
  "business_name": "Arun Traders",
  "business_type": "Proprietorship",
  "service": "GST Registration & Returns",
  "requirement": "Need GST registration…",
  "source_page": "/services/gst-registration-returns",
  "landing_page": "/?utm_source=google",
  "referrer": "https://www.google.com/",
  "utm": { "source": "google", "medium": "cpc", "campaign": "gst-chennai", "term": "", "content": "" }
}
```

Responses: `201 {lead_id, duplicate:false}` created · `200 {lead_id, duplicate:true}` already exists ·
`400` invalid payload (not retried) · `401` bad/stale signature · `413` too large · `503` not configured · `500` retry.

## Field mapping

| Website | CRM `leads` column |
| --- | --- |
| derived from submission id | `id` |
| submission date (IST) | `date` |
| Full Name | `client_name` |
| Mobile (normalised to 10 digits) | `mobile_number` |
| Email (lower-cased) | `email` |
| Business / Company Name | `company_name` |
| Interested Service: one of the website's 9 categories, or one of the CRM's own active services (exact `service_name` from the `services` collection, snapshot in `src/content/crm-services.ts`) | `service_required` |
| — | `lead_source` = `Website Enquiry` |
| — | `status` = `New Lead`, `priority` = `Warm` (CRM default) |
| Business Type, Requirement, Source/Landing page, Referrer, UTM, timestamp | `notes` (readable block) |
| optional default staff | `assigned_staff`, `assigned_staff_id`, `assigned_staff_name`, `franchise_id` |

A `lead_activities` row (`activity_type: "lead_created"`, `performed_by: "FilingsOne Website"`) stores the
same attribution as structured `metadata` (`source`, `service`, `form_type`, `business_type`, `source_page`,
`landing_page`, `referrer`, `utm_*`, `submitted_at`), matching the shape the Lead Management screen writes.
No CRM schema change was needed.

## Reliability rules

- **Success only when safe.** The visitor sees the success message only when the CRM confirmed the lead,
  or the enquiry was persisted in the website outbox. If neither is possible, the form shows an error and
  asks the visitor to retry or call/WhatsApp.
- **Idempotency.** `lead_id = MNC-<year>-<first 12 hex of SHA-256(secret + submission id)>`. The browser
  generates one submission id per filled form and reuses it on retries; the CRM primary key makes a
  second insert impossible, and the CRM answers `duplicate: true`.
- **Duplicate submissions.** Same submission id → same result. Same mobile + service + requirement within
  10 minutes → treated as the same enquiry.
- **Retries.** Exponential backoff (1, 2, 4 … minutes, capped at 6 hours), up to `LEAD_MAX_ATTEMPTS` (15).
  Permanent errors (HTTP 400/403/404/409/413) stop immediately and appear as *failed* in
  Admin → CRM delivery log, where an admin can re-queue them. Concurrent workers claim rows atomically.
- **Privacy.** Server logs contain lead ids and status codes only, never personal data. Personal data in the
  outbox is removed `LEAD_PII_RETENTION_DAYS` (30) days after delivery.

## Scheduling the retry worker

Call `POST /api/cron/deliver-leads` with `Authorization: Bearer $CRON_SECRET` every 5 minutes.
On Netlify this is done by `netlify/functions/deliver-leads.mts`. Elsewhere use any scheduler, or run
`SITE_URL=… CRON_SECRET=… npm run leads:deliver`.

## Acceptance test

`npm run test:e2e-crm -- --crm "D:/MNC_CRM/mncfilings-1"` runs the real CRM and website against a
disposable in-memory MongoDB replica set and checks all nine acceptance items from the brief plus
security checks. Last run: **26/26 passed**.

| # | Check | How it is verified |
| --- | --- | --- |
| 1 | Submit an enquiry | `POST /api/enquiries` → 200, outbox status *delivered* |
| 2 | Lead appears in CRM | Signed in as CRM admin, `GET /api/leads?id=…` |
| 3 | Contact details | name, normalised mobile, lower-cased email, company |
| 4 | Service category | `service_required = "GST Registration & Returns"` |
| 5 | Lead source | `Website Enquiry` |
| 6 | Status | `New Lead` |
| 7 | Staff assignment | `assigned_staff(_id)` set; the staff member sees it in “my leads” |
| 8 | Follow-up | Staff adds a follow-up and moves the lead to *Contacted* via the CRM API |
| 9 | Retry after CRM failure | CRM stopped → visitor still gets success, enquiry *pending*; retries back off; CRM restarted → cron delivers exactly one lead; forced re-delivery → `duplicate: true`, still one lead |
| + | Security | wrong signature → 401, stale signature → 401, cron without secret → 401, honeypot / instant submit rejected, 6th submission per minute per IP → 429, invalid phone/email → 422 |

The test fast-forwards the retry backoff timestamp instead of waiting minutes; everything else runs as in production.

### Verifying against the real CRM after deployment

1. Set the env vars on both sides and deploy the CRM change.
2. Submit the website form with a test name such as “FilingsOne Test”.
3. In CRM → Lead Management filter source *Website Enquiry*: check details, service, status *New Lead*.
4. Assign staff (or confirm the auto-assignment), add a follow-up, then delete the test lead.
5. Temporarily set a wrong `CRM_BASE_URL` on the website, submit again, confirm it shows as *pending* in
   Admin → CRM delivery log, restore the URL and confirm the cron delivers it.
