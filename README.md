# FilingsOne — corporate website test

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS · Framer Motion · Lucide · Zod · MongoDB.
Every enquiry becomes a lead in the existing **MNC Filings CRM**. See [docs/CRM-INTEGRATION.md](docs/CRM-INTEGRATION.md).

## Pages

| Route | Notes |
| --- | --- |
| `/` | Hero with enquiry form, service search, 9 service cards, import & export feature, process, about, why choose us, industries, FAQ, enquiry + callback forms |
| `/about` | Story, mission, vision, values |
| `/services` and `/services/<slug>` | Overview plus one SEO landing page per service, each with Service + FAQ structured data, a preselected enquiry form and a service-specific WhatsApp message |
| `/resources`, `/resources/<slug>` | CMS articles by category |
| `/contact` | Click-to-call, email, WhatsApp, maps for both offices, contact and callback forms |
| `/privacy-policy`, `/terms-and-conditions`, `/disclaimer` | Drafts for legal review |
| `/admin` | Content management (articles, categories, service copy, SEO, contact settings, CRM delivery log) |

Service slugs: `accounting-bookkeeping`, `gst-registration-returns`, `income-tax-tds`, `company-registration`,
`roc-mca-esi-epf`, `licensing-government-registrations`, `import-export-assistance`, `business-loans`, `legal-services`
(and `audit-assurance`, disabled until approved — see [docs/BUSINESS-APPROVALS.md](docs/BUSINESS-APPROVALS.md)).

## Getting started

```bash
npm install
cp .env.example .env.local     # fill in the values
npm run dev                    # http://localhost:3000
```

The public site runs with no environment at all, using the defaults in `src/config/site.ts`.
To accept enquiries you need, at minimum:

- `CRM_BASE_URL` and `FILINGS_ONE_PARTNER_API_KEY` (the API key generated in CRM → Partner API Management)
- `MONGO_WEB_URI` and `MONGO_WEB_DATABASE` (the outbox; without it the form succeeds only while the CRM is reachable)
- `CRON_SECRET`, with a scheduler calling `/api/cron/deliver-leads` every 5 minutes

Admin access:

```bash
npm run admin:hash -- "a long strong password"   # prints ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET
MONGO_WEB_URI=… MONGO_WEB_DATABASE=… npm run cms:seed   # categories + 5 draft guides
```

## Where things live

| Path | What |
| --- | --- |
| `src/config/site.ts` | Brand, default contact details, navigation, WhatsApp helpers |
| `src/content/services.ts` | Website service pages and the active CRM services accepted by enquiry forms |
| `src/content/crm-services.ts` | Snapshot of the CRM's active service catalogue shown in the searchable "Interested Service" picker. Refresh it with `npm run services:import -- <export of the CRM services collection>.json` |
| `src/content/home.ts` | Homepage copy, FAQ, industries, business types |
| `src/content/legal.ts` | Legal page drafts |
| `src/lib/leads/` | Shared form schema (client + server) and the CRM outbox |
| `src/lib/crm/client.ts` | Server-to-server CRM partner API client |
| `src/lib/cms/` | Settings, SEO overrides, articles, service copy overrides, media (GridFS), Markdown |
| `src/app/api/` | `enquiries`, `cron/deliver-leads`, `media/[id]`, `health` |
| `scripts/` | Admin hash, CMS seed, manual queue run, end-to-end CRM acceptance test |

## Quality checks

```bash
npm run type-check
npm run lint
npm run build
npm run test:e2e-crm -- --crm "D:/MNC_CRM/mncfilings-1"   # real CRM + website on a throwaway database
```

## Deployment

1. Deploy the CRM partner endpoint and partner management page (see [docs/CRM-INTEGRATION.md](docs/CRM-INTEGRATION.md)); generate and enable the FilingsOne key in CRM Admin.
2. Deploy this site (Netlify config included; any Node 20+ host works) over HTTPS. Set the env vars from `.env.example`.
3. Set `NEXT_PUBLIC_ALLOW_INDEXING=true` only on the production domain. Until then `robots.txt` blocks crawlers.
4. Schedule the retry worker. On Netlify, `netlify/functions/deliver-leads.mts` does it automatically.
5. Add GA4 (`NEXT_PUBLIC_GA_MEASUREMENT_ID`; a `generate_lead` event fires on every successful form) and Search Console
   (`NEXT_PUBLIC_GSC_VERIFICATION`), then submit `/sitemap.xml`.
6. Recommended: enable Cloudflare Turnstile (`NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`).
7. Run the post-deployment checks at the end of [docs/CRM-INTEGRATION.md](docs/CRM-INTEGRATION.md).

## Security notes

- The CRM partner API key is server-only and sent only from this website's backend over HTTPS. CRM stores only its hash.
- Forms: Zod validation on client and server, honeypot, minimum fill time, optional Turnstile, per-IP rate limits
  (5/min, 20/hour), same-origin check, idempotent submission ids.
- Admin: bcrypt password, HMAC-signed HttpOnly SameSite=Strict cookie (8 h), login rate limit, a session check in
  every page and server action, `noindex`.
- Uploads: JPEG/PNG/WebP only (checked by magic bytes), ≤ 4 MB, served with `nosniff` and a locked-down CSP.
- Security headers (HSTS, frame, referrer, permissions) are set in `next.config.mjs`.
- The public forms never ask for identity or tax documents.
