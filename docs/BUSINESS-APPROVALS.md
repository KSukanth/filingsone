# Items needing business or legal sign-off before launch

Nothing below was invented. Each item uses existing information or is hidden until it is confirmed.

| # | Item | Current state | Where to change it |
| --- | --- | --- | --- |
| 1 | **Phone / WhatsApp** `+91 91500 75369` (main, WhatsApp) and `+91 99403 43951` (second number) | Provided by the client | Admin → Contact settings (or `src/config/site.ts`) |
| 2 | **Email** `filingsoneglobal@gmail.com` | Provided by the client | Admin → Contact settings |
| 3 | **Office address** 2/PC7B, MMDA, JJ Nagar, Mogappair, Ambattur, Tiruvallur, Tamil Nadu, India – 600037 | Provided by the client | Admin → Contact settings |
| 4 | **Business hours** | Hidden until provided | Admin → Contact settings |
| 5 | **Social media links** | Hidden until provided | Admin → Contact settings |
| 6 | **Import & Export Assistance** content | Published, but marked `pending-approval` in code | `src/content/services.ts` |
| 6a | **Business Loan Assistance** content | Published, but marked `pending-approval` in code. Worded as documentation and application support only: the site says FilingsOne is not a lender and cannot guarantee approval. Confirm the actual scope, and whether you work with specific lenders, before adding any such claim | `src/content/services.ts` |
| 6b | **Legal Services** content | Published, but marked `pending-approval` in code. Says legal opinions, notices and court representation go through enrolled advocates (Advocates Act). Confirm who those advocates are and the scope offered | `src/content/services.ts` |
| 7 | **Audit & Assurance** | **Disabled.** Needs: the actual services offered, the qualified professionals responsible (statutory audits may only be signed by practising Chartered Accountants) and the permitted scope. Then add content in `src/content/services.ts` and set `NEXT_PUBLIC_ENABLE_AUDIT_SERVICE=true` | `src/content/services.ts`, env |
| 8 | **Representation / appeals** wording (GST, Income Tax) | States that representation is through authorised professionals where permitted | `src/content/services.ts` (`scopeNote`) |
| 9 | **Privacy Policy, Terms & Conditions, Disclaimer** | Drafts written for legal review (DPDP Act 2023 / IT Act references) | `src/content/legal.ts` |
| 10 | **Resource articles** | Five guides seeded as *drafts*. They cannot be published until a reviewer’s name is recorded | Admin → Articles |
| 11 | **FAQ answers** | Written to be accurate and general; please review | `src/content/home.ts` |
| 12 | **Domain** | `NEXT_PUBLIC_SITE_URL` defaults to `https://www.filingsone.com`. Confirm the real domain | env |
| 13 | **Photography** | Unsplash images (free commercial licence), self-hosted in `public/images`. Replace with your own office or team photos when available | `public/images` |
| 14 | **Email alert provider** | Optional Resend integration, off by default | env (`RESEND_*`, `NOTIFY_*`) |
| 15 | **Default lead assignee** | Not set, so website leads arrive unassigned for an admin to assign | CRM env `WEBSITE_LEAD_ASSIGNED_STAFF_ID` |

The site makes no claims of years in business, customer counts, success rates, certifications or testimonials.
