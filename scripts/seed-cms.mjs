#!/usr/bin/env node
/**
 * Seeds the website database with the resource categories and DRAFT guide articles.
 *   MONGO_WEB_URI=… MONGO_WEB_DATABASE=… npm run cms:seed
 *
 * Articles are created as drafts with no reviewer. They cannot be published until someone records
 * that they reviewed the regulatory content (Admin → Articles). Existing slugs are never overwritten.
 */
import { MongoClient } from 'mongodb';

const uri = process.env.MONGO_WEB_URI;
const dbName = process.env.MONGO_WEB_DATABASE;
if (!uri || !dbName) {
  console.error('Set MONGO_WEB_URI and MONGO_WEB_DATABASE.');
  process.exit(1);
}

const categories = [
  { slug: 'business-guides', name: 'Business Guides', description: 'Practical guides to starting and structuring a business in India.', order: 1 },
  { slug: 'tax-compliance-updates', name: 'Tax & Compliance Updates', description: 'GST, income tax, TDS, ROC, MCA, ESI and EPF updates.', order: 2 },
  { slug: 'import-export-guides', name: 'Import & Export Guides', description: 'IEC registration and import–export documentation basics.', order: 3 },
];

const articles = [
  {
    slug: 'how-to-start-a-business-in-india',
    title: 'How to Start a Business in India',
    categorySlug: 'business-guides',
    excerpt: 'A practical overview of the decisions and registrations involved in starting a business in India — from choosing a structure to the registrations you may need after you begin.',
    body: `Starting a business involves a handful of decisions made in the right order. This guide walks through the typical sequence. Exact requirements depend on your activity, location and structure.

## 1. Choose a business structure

The most common structures are a **sole proprietorship**, a **partnership firm**, a **Limited Liability Partnership (LLP)** and a **private limited company**. They differ in liability, compliance effort, taxation and how easily you can add partners or raise funds. See our guide *Proprietorship vs Partnership vs LLP* for a comparison.

## 2. Decide on a name

Check that the name is available and does not conflict with existing businesses or trademarks. Companies and LLPs reserve their name with the Ministry of Corporate Affairs (MCA) as part of the registration process.

## 3. Register the business

- **Proprietorship** — there is no single registration for the business itself; it is usually established through tax and local registrations in the proprietor’s name.
- **Partnership firm** — formed through a partnership deed; registration with the Registrar of Firms is optional but recommended.
- **LLP and company** — incorporated online with the MCA.

## 4. Obtain tax registrations

Companies and LLPs receive a PAN and TAN as part of incorporation. Depending on turnover and the nature of supplies, **GST registration** may be mandatory — for example, for many inter-state suppliers and e-commerce sellers.

## 5. Open a bank account

A current account in the name of the business keeps business transactions separate and is required for companies and LLPs.

## 6. Complete activity-specific registrations

Depending on what you do and where, you may need registrations such as Shops & Establishments registration, professional tax, Udyam (MSME) registration, an FSSAI licence for food businesses, or an Importer Exporter Code for cross-border trade.

## 7. Set up ongoing compliance

Plan for bookkeeping, GST and TDS returns, income tax returns and — for companies and LLPs — annual filings with the MCA.

*Requirements change from time to time. Speak with our team to confirm what applies to your business.*`,
  },
  {
    slug: 'proprietorship-vs-partnership-vs-llp',
    title: 'Proprietorship vs Partnership vs LLP',
    categorySlug: 'business-guides',
    excerpt: 'How a sole proprietorship, a partnership firm and a Limited Liability Partnership compare on liability, registration, compliance and continuity.',
    body: `Choosing between a proprietorship, a partnership and an LLP is one of the first decisions for a small business. Here is how they compare.

| | Sole proprietorship | Partnership firm | LLP |
|---|---|---|---|
| Governing law | No specific law | Indian Partnership Act, 1932 | Limited Liability Partnership Act, 2008 |
| Owners | One person | Two or more partners | Two or more partners, with at least two designated partners |
| Separate legal entity | No | No | Yes |
| Liability of owners | Unlimited | Unlimited, joint and several | Limited to agreed contribution (except in cases such as fraud) |
| Registration | Through tax / local registrations | Deed; registration optional | Mandatory incorporation with MCA |
| Continuity | Ends with the proprietor | Depends on the deed | Perpetual succession |
| Annual MCA filings | None | None | Required |

## When each structure tends to fit

- **Proprietorship** — a single owner starting small who wants minimal formalities, accepting personal liability.
- **Partnership** — a few people starting together on a modest scale, with a clear partnership deed.
- **LLP** — partners who want limited liability and a separate legal identity, and can manage annual compliance.

If you plan to raise equity investment, a **private limited company** is usually the more suitable structure.

*This is a general comparison. Taxation and compliance depend on your circumstances — our team can help you choose.*`,
  },
  {
    slug: 'private-limited-company-registration-guide',
    title: 'Private Limited Company Registration Guide',
    categorySlug: 'business-guides',
    excerpt: 'Eligibility, documents and the step-by-step process for incorporating a private limited company in India, plus the first compliance steps after incorporation.',
    body: `A private limited company is a separate legal entity with limited liability for its shareholders, and is the usual choice for businesses that plan to grow or raise investment.

## Basic requirements

- At least **two directors** and **two shareholders** (the same people can be both).
- At least one director must be **resident in India**.
- A **registered office** address in India.

## Documents usually required

- PAN and identity/address proof of directors and shareholders (such as Aadhaar or passport)
- Recent photographs
- Proof of the registered office (for example, a recent utility bill) and a no-objection letter from the owner
- Digital Signature Certificates (DSC) for the proposed directors

## The process

1. **Obtain DSCs** for the proposed directors.
2. **Reserve the name** with the Ministry of Corporate Affairs.
3. **File the incorporation form** (SPICe+) with the Memorandum and Articles of Association. Director Identification Numbers can be allotted through the same filing.
4. **Receive the Certificate of Incorporation**, along with the company’s PAN and TAN.

## After incorporation

- Open a bank account in the company’s name.
- Appoint the first auditor within the time allowed under the Companies Act.
- File the declaration for commencement of business within the prescribed time.
- Set up statutory registers, bookkeeping and the annual compliance calendar.

*Forms, fees and timelines are set by the MCA and can change. Contact us for a checklist specific to your case.*`,
  },
  {
    slug: 'essential-registrations-for-new-businesses',
    title: 'Essential Registrations for New Businesses',
    categorySlug: 'business-guides',
    excerpt: 'A checklist of registrations new businesses commonly need in India, and the situations in which each one applies.',
    body: `Beyond forming the business, most new businesses need a few additional registrations. Which ones apply depends on your activity, turnover, employees and location.

## Commonly needed

- **PAN** — for the business (companies, LLPs and firms) or the proprietor.
- **GST registration** — when turnover crosses the applicable threshold, and in certain cases regardless of turnover (for example, many inter-state suppliers and e-commerce sellers).
- **Shops & Establishments registration** — under the law of the state where you operate.
- **Professional tax** — in states that levy it, including Tamil Nadu.

## Depending on your business

- **Udyam registration** — for micro, small and medium enterprises wishing to access MSME benefits.
- **ESI and EPF** — once the number of employees reaches the applicable thresholds.
- **Importer Exporter Code (IEC)** — before importing or exporting goods.
- **FSSAI registration or licence** — for food businesses.
- **Trade licence** — from the local body, for many commercial activities.
- **TAN** — if you are required to deduct tax at source.

*Thresholds and rules are revised from time to time. Tell us about your business and we will confirm the registrations that apply.*`,
  },
  {
    slug: 'iec-registration-guide',
    title: 'IEC Registration Guide',
    categorySlug: 'import-export-guides',
    excerpt: 'What the Importer Exporter Code is, who needs it, the documents involved and how to keep it active.',
    body: `The **Importer Exporter Code (IEC)** is a 10-character code issued by the Directorate General of Foreign Trade (DGFT). It is generally required to import or export goods from India.

## Who needs an IEC

Businesses and individuals importing or exporting goods generally need an IEC. Limited categories are exempt; our team can confirm whether an exemption applies to you.

## Documents usually involved

- PAN of the business or individual
- Proof of address of the business
- Bank account details of the business (such as a cancelled cheque or bank certificate)
- Identity details of the applicant

## The process

1. Register on the DGFT portal.
2. Complete the online IEC application and upload the documents.
3. Pay the government fee and submit.
4. On approval, the IEC is issued electronically.

## Keeping the IEC active

DGFT requires IEC details to be **updated or confirmed online every year**, even when nothing has changed. An IEC that is not updated within the prescribed period may be deactivated.

## After obtaining the IEC

Depending on your products and markets, you may also need registrations such as a Registration-cum-Membership Certificate with an export promotion council, or product-specific licences.

*DGFT procedures are updated periodically. Contact our team before you apply.*`,
  },
];

const client = await MongoClient.connect(uri);
try {
  const db = client.db(dbName);
  for (const c of categories) await db.collection('categories').updateOne({ slug: c.slug }, { $setOnInsert: c }, { upsert: true });
  let created = 0;
  const now = new Date();
  for (const a of articles) {
    const res = await db.collection('articles').updateOne(
      { slug: a.slug },
      {
        $setOnInsert: {
          ...a,
          featuredImageId: null,
          featuredImageAlt: '',
          seoTitle: '',
          seoDescription: '',
          status: 'draft',
          reviewedBy: '',
          reviewedAt: null,
          publishedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    );
    if (res.upsertedCount) created++;
  }
  console.log(`Categories ensured: ${categories.length}. Draft articles created: ${created} (existing slugs left unchanged).`);
  console.log('Review each draft in Admin → Articles, record the reviewer, then publish.');
} finally {
  await client.close();
}
