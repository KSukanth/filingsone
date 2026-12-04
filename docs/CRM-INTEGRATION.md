# FilingsOne Partner → MNC Filings CRM

FilingsOne is registered in the CRM as a lead-generation partner. Every supported website form continues to post to FilingsOne's own backend first. The backend saves the submission in its outbox, then sends it server-to-server to the CRM's dedicated partner endpoint. The CRM creates a normal lead in its existing Leads collection; staff continue with the regular assignment, follow-up, and conversion workflow.

```text
FilingsOne form
  → POST /api/enquiries (validate + save in FilingsOne outbox)
  → POST /api/integrations/partners/filingsone/leads (API key + idempotency key)
  → existing CRM lead + lead_created activity
  → Partner filter / Partner Leads view in CRM Lead Management
  → staff assignment → follow-up → conversion → service department
```

The CRM endpoint does not create a client or a GST/MCA work record. Partner leads arrive unassigned and enter the existing CRM workflow after creation.

## CRM endpoint

- Method: `POST`
- URL: `https://leads.mncindiafilings.com/api/integrations/partners/filingsone/leads`
- Content type: `application/json`
- Headers:
  - `X-API-Key: <FilingsOne partner key>`
  - `Idempotency-Key: <stable partner submission ID>`
- Production requests require HTTPS. This is server-to-server; no CORS rule is needed.

The API key is generated in CRM Admin → **Partner API Management**. CRM stores its SHA-256 hash and only shows the full key once. Set the key as `FILINGS_ONE_PARTNER_API_KEY` in FilingsOne's host secret store. It must never be put in a `NEXT_PUBLIC_*` variable, page source, browser request, or source control.

## Request format

FilingsOne maps its saved form submission into the compatible `lead` object. The backend derives `partner_submission_id` from the form's stable submission token and saves it in the outbox. The same partner ID and `Idempotency-Key` are reused on every retry.

```json
{
  "partner_submission_id": "FO-9a8d38468e75d933c193f2e8bc0c2870ed95f6ac",
  "lead": {
    "date": "2026-12-03",
    "client_name": "Arun Kumar",
    "mobile_number": "9876543210",
    "email": "arun@example.com",
    "company_name": "Arun Traders",
    "service_required": "GST Registration",
    "business_type": "Proprietorship",
    "requirement": "Need GST registration for a new trading business.",
    "lead_source": "Website",
    "assigned_staff": "",
    "priority": "Medium",
    "status": "New",
    "notes": "FilingsOne form and attribution details"
  }
}
```

## Field mapping

| FilingsOne value | CRM field | Rule |
| --- | --- | --- |
| Submission timestamp | `lead.date` | Converted to the actual submission date in India time. |
| Full name | `lead.client_name` | Trimmed and validated. |
| Mobile | `lead.mobile_number` | Normalized to 10 digits. |
| Email | `lead.email` | Optional at the CRM API; validated when present. |
| Business / company name | `lead.company_name` | Optional. |
| Chosen active CRM service | `lead.service_required` | Must be an active service in the CRM. The website's searchable picker uses the imported active service catalogue. Broad website page categories are not submitted as CRM services. |
| Business type | `lead.business_type` | Preserved when present. |
| Customer requirement | `lead.requirement` | Preserved in the existing lead field. |
| Form type, selected service, page, referrer, UTM, submission timestamp | `lead.notes` | Preserved as readable attribution notes. |
| Incoming source | `lead.lead_source` | Ignored by CRM. CRM sets `FilingsOne Partner`. |
| Incoming status | `lead.status` | Ignored by CRM. CRM sets its supported new-lead value, `New Lead`. |
| Incoming staff | `lead.assigned_staff` | Ignored by CRM. The lead starts unassigned. |
| Incoming priority | `lead.priority` | Ignored by CRM. CRM uses its supported default, `Warm`. |

CRM's current enum values differ from the sample labels `New` and `Medium`, so the receiver uses `New Lead` and `Warm` to preserve existing validation and workflows.

## Responses and errors

New lead: `201 Created`

```json
{
  "success": true,
  "message": "Lead created successfully",
  "data": {
    "lead_id": "MNC-2026-...",
    "partner": "FilingsOne",
    "lead_source": "FilingsOne Partner",
    "service_required": "GST Registration",
    "status": "New Lead",
    "assigned_staff": "Unassigned",
    "priority": "Warm",
    "duplicate": false
  }
}
```

Replayed submission: `200 OK`, same `data.lead_id`, with `duplicate: true`. The CRM uses partner ID plus submission ID and idempotency key; a customer's mobile number alone is never used to block a new service enquiry.

| HTTP | Handling |
| --- | --- |
| `400` | Correct malformed JSON or missing required fields; do not retry unchanged. |
| `401` | Check the API key in FilingsOne's secret store. |
| `403` | CRM Admin must enable or restore the FilingsOne partner. |
| `409` | The same ID/key was reused with changed data; investigate and keep the original reference. |
| `422` | Correct the service or field mapping. Only active CRM service names are accepted. |
| `429` | Retry after `Retry-After`. |
| `500` | Temporary CRM processing failure; retry with the same IDs. |

Errors use `{ "success": false, "error": { "code": "...", "message": "..." } }` and do not return secrets or internal stack traces.

## FilingsOne persistence and retries

- `POST /api/enquiries` validates the form and stores the original payload in the FilingsOne `enquiries` outbox before delivery.
- If CRM confirms with `200` or `201`, the outbox status becomes `delivered` and it stores the CRM-generated lead ID.
- Network errors, `408`, `429`, and `5xx` remain queued for exponential retries, capped at six hours and 15 attempts. The same partner submission ID is reused.
- Permanent `4xx` responses become `failed` and appear in FilingsOne Admin → **CRM delivery log**. An authorized administrator can safely requeue them after correcting configuration or service mapping.
- Concurrent workers atomically claim queued records. CRM unique indexes make repeated requests safe.
- PII in delivered outbox payloads is redacted after `LEAD_PII_RETENTION_DAYS` (default 30); logs retain a minimal service/reference summary.
- Configure `MONGO_WEB_URI` and `MONGO_WEB_DATABASE` in production. If CRM is unavailable while the outbox database is also unavailable, FilingsOne cannot durably queue the enquiry and returns an error instead of claiming success.

The retry worker runs every five minutes through the Netlify scheduled function or a scheduler calling `POST /api/cron/deliver-leads` with `Authorization: Bearer $CRON_SECRET`.

## Configuration and rollout

1. Deploy the CRM partner endpoint, partner API management page, and lead schema migration.
2. In CRM Admin → **Partner API Management**, generate the FilingsOne API key and enable the partner.
3. Set FilingsOne's server secrets: `CRM_BASE_URL=https://leads.mncindiafilings.com`, `FILINGS_ONE_PARTNER_API_KEY`, `MONGO_WEB_URI`, `MONGO_WEB_DATABASE`, and `CRON_SECRET`.
4. Keep the key out of browser variables and deploy FilingsOne over HTTPS.
5. Refresh `src/content/crm-services.ts` from the CRM's active service catalogue before release; this keeps the form's service choices aligned with CRM validation.
6. Run the local end-to-end acceptance test with disposable MongoDB and CRM data.
7. After both deployments, send an approved test submission and confirm its CRM lead ID in CRM Lead Management and the partner log.

Do not test against production with dummy leads. No production key is included in this repository. A live integration is complete only after a real, approved form submission has been confirmed in the production CRM.

## Postman

The CRM Postman collection is in the CRM repository at `mncfilings-1/docs/filingsone-partner.postman_collection.json`. Use a non-production CRM, set its `baseUrl` and `partnerApiKey`, and select active service labels in the supplied test requests.
