/**
 * Service catalogue — the single source for service cards, the mega-menu, search, service pages,
 * the enquiry form's "Interested Service" options and the CRM `service_required` value.
 *
 * `status`:
 *   'published'          → shown everywhere.
 *   'pending-approval'   → shown, but listed in docs/BUSINESS-APPROVALS.md for sign-off (Import & Export,
 *                           Business Loans, Legal Services).
 *   'disabled'           → not routed, not listed (Audit & Assurance until scope and professional
 *                           eligibility are confirmed). Enable with NEXT_PUBLIC_ENABLE_AUDIT_SERVICE=true.
 */

export type ServiceIcon =
  | 'BookOpenCheck' | 'ReceiptIndianRupee' | 'Landmark' | 'Building2'
  | 'ShieldCheck' | 'BadgeCheck' | 'Ship' | 'ClipboardCheck' | 'HandCoins' | 'Scale';

export interface ServiceItem {
  title: string;
  description: string;
}

export interface ServiceFaq {
  q: string;
  a: string;
}

export interface Service {
  slug: string;
  number: string;
  name: string;
  /** Short label for compact UI (search chips, breadcrumbs). */
  shortName: string;
  icon: ServiceIcon;
  image: string;
  imageAlt: string;
  /** Card description. */
  summary: string;
  /** 3–5 highlights shown on cards. */
  highlights: string[];
  /** Full coverage for the service page. */
  includes: ServiceItem[];
  intro: string[];
  whoFor: string[];
  faqs: ServiceFaq[];
  /** Extra search terms. */
  keywords: string[];
  seo: { title: string; description: string };
  status: 'published' | 'pending-approval' | 'disabled';
  /** Shown on the page when the scope depends on professional eligibility. */
  scopeNote?: string;
}

import { crmServices } from './crm-services';

const allServices: Service[] = [
  {
    slug: 'accounting-bookkeeping',
    number: '01',
    name: 'Accounting & Book Keeping',
    shortName: 'Accounting',
    icon: 'BookOpenCheck',
    image: '/images/svc-accounting.jpg',
    imageAlt: 'Accountant reviewing financial statements beside a laptop',
    summary: 'Keep your business finances organised with professional accounting and bookkeeping support.',
    highlights: ['Day-to-Day Accounting', 'Ledger Maintenance', 'Bank Reconciliation', 'Cash Flow Monitoring', 'Financial Reporting'],
    includes: [
      { title: 'Day-to-Day Accounting', description: 'Recording of sales, purchases, expenses and receipts so your books stay current through the year.' },
      { title: 'Ledger Maintenance', description: 'Organised maintenance of customer, vendor and expense ledgers with supporting documentation.' },
      { title: 'Bank Reconciliation', description: 'Periodic matching of bank statements with your books to identify gaps and unrecorded entries.' },
      { title: 'Cash Flow Monitoring', description: 'Visibility of inflows and outflows to help you plan payments and working capital.' },
      { title: 'Financial Reporting', description: 'Periodic summaries and statements prepared from your books to support decisions and filings.' },
    ],
    intro: [
      'Accurate books are the foundation of every filing your business makes — GST returns, income tax returns, TDS and annual compliance all depend on them.',
      'FilingsOne helps you maintain organised, up-to-date accounts so that compliance is easier and you always have a clear picture of your business finances.',
    ],
    whoFor: ['Startups and new businesses', 'Proprietorships and partnerships', 'LLPs and private limited companies', 'Growing businesses without an in-house accounts team'],
    faqs: [
      { q: 'Can you take over bookkeeping mid-year?', a: 'Yes. We review your existing records, bring the books up to date and then continue with regular bookkeeping.' },
      { q: 'How do I share documents with your team?', a: 'Once your requirement is confirmed, our team shares a secure process for sending invoices, bank statements and other records. Please do not send financial documents through the public enquiry form.' },
    ],
    keywords: ['accounts', 'bookkeeping', 'book keeping', 'ledger', 'bank reconciliation', 'financial statements', 'accounting services chennai'],
    seo: {
      title: 'Accounting & Bookkeeping Services in Chennai',
      description: 'Professional accounting and bookkeeping support in Chennai — day-to-day accounting, ledger maintenance, bank reconciliation and financial reporting for growing businesses.',
    },
    status: 'published',
  },
  {
    slug: 'gst-registration-returns',
    number: '02',
    name: 'GST Registration & Returns',
    shortName: 'GST',
    icon: 'ReceiptIndianRupee',
    image: '/images/svc-gst.jpg',
    imageAlt: 'Team working on GST filings with laptops and calculators',
    summary: 'Simplify your GST compliance with professional registration, return filing, reconciliation and regulatory support.',
    highlights: ['GST Registration', 'GST Return Filing', 'ITC Reconciliation', 'GST Notice Handling', 'GST Appeals'],
    includes: [
      { title: 'GST Registration', description: 'Assistance with new GST registration, including document preparation and application follow-up.' },
      { title: 'GST Return Filing', description: 'Preparation and filing of periodic GST returns based on your sales and purchase records.' },
      { title: 'ITC Reconciliation', description: 'Reconciliation of input tax credit in your books with supplier-reported data.' },
      { title: 'GST Assessments', description: 'Support with preparing information and responses during GST assessment proceedings.' },
      { title: 'GST Notice Handling', description: 'Review of GST notices and assistance with preparing and submitting responses.' },
      { title: 'GST Appeals', description: 'Assistance with the documentation and process for GST appeals.' },
      { title: 'Representation in GST Proceedings', description: 'Representation through authorised professionals, where permitted under GST law.' },
    ],
    intro: [
      'GST compliance is continuous — from registration to regular returns, reconciliation of input tax credit and responding to departmental communication.',
      'FilingsOne helps you register correctly, file on time and keep your GST records organised, with support when notices or proceedings arise.',
    ],
    whoFor: ['Businesses that need a new GST registration', 'Registered taxpayers who want regular return filing', 'Businesses with ITC mismatches', 'Taxpayers who have received a GST notice'],
    faqs: [
      { q: 'Do I need GST registration?', a: 'It depends on your turnover, the nature of your supplies and whether you sell inter-state or online. Share your details and our team will review whether registration applies to you.' },
      { q: 'I have received a GST notice. What should I do?', a: 'Note the response due date and contact us with the notice details. We will review it and guide you on the next steps.' },
    ],
    keywords: ['gst', 'gstin', 'gst registration', 'gst return', 'gstr', 'gstr-1', 'gstr-3b', 'itc', 'input tax credit', 'gst notice', 'gst appeal', 'gst registration chennai'],
    seo: {
      title: 'GST Registration & GST Return Filing in Chennai',
      description: 'GST registration, return filing, ITC reconciliation and GST notice support in Chennai. Professional assistance to keep your GST compliance organised.',
    },
    status: 'published',
    scopeNote: 'Representation and appeals are handled through professionals authorised to appear in the relevant proceedings.',
  },
  {
    slug: 'income-tax-tds',
    number: '03',
    name: 'Income Tax & TDS',
    shortName: 'Income Tax',
    icon: 'Landmark',
    image: '/images/svc-income-tax.jpg',
    imageAlt: 'Tax consultant discussing income tax filing with a client',
    summary: 'Manage your income tax and TDS requirements with professional filing and tax compliance assistance.',
    highlights: ['Individual Income Tax Returns', 'Business Income Tax Returns', 'TDS Return Filing', 'Income Tax Notice Handling'],
    includes: [
      { title: 'Individual Income Tax Returns', description: 'Preparation and filing of income tax returns for salaried individuals, professionals and others.' },
      { title: 'Business Income Tax Returns', description: 'Income tax return filing for proprietorships, firms, LLPs and companies.' },
      { title: 'TDS Return Filing', description: 'Preparation and filing of periodic TDS returns and related compliance.' },
      { title: 'Assessment Proceedings', description: 'Support with information and submissions during income tax assessments.' },
      { title: 'Income Tax Notice Handling', description: 'Review of income tax notices and assistance with responses.' },
      { title: 'Tax Appeals', description: 'Assistance with documentation and the process for income tax appeals.' },
      { title: 'Tax Representation', description: 'Representation through authorised professionals, where permitted under the Income Tax Act.' },
    ],
    intro: [
      'Income tax and TDS obligations apply to individuals and businesses alike, with returns, deductions and deadlines that change with your income and structure.',
      'FilingsOne assists with accurate return preparation, TDS compliance and support when you receive communication from the Income Tax Department.',
    ],
    whoFor: ['Salaried individuals and professionals', 'Business owners and firms', 'Companies and LLPs deducting TDS', 'Taxpayers who have received an income tax notice'],
    faqs: [
      { q: 'Which ITR form applies to me?', a: 'The correct form depends on your sources of income and the type of taxpayer. Our team will confirm the applicable form after reviewing your details.' },
      { q: 'Do you help with TDS returns for my business?', a: 'Yes. We assist with periodic TDS return preparation and filing based on the deductions you make.' },
    ],
    keywords: ['income tax', 'itr', 'itr filing', 'tax return', 'tds', 'tds return', 'income tax notice', 'tax appeal', 'income tax filing services'],
    seo: {
      title: 'Income Tax Return & TDS Filing Services in Chennai',
      description: 'Income tax return filing for individuals and businesses, TDS return filing and income tax notice support from FilingsOne, Chennai.',
    },
    status: 'published',
    scopeNote: 'Representation and appeals are handled through professionals authorised to appear in the relevant proceedings.',
  },
  {
    slug: 'company-registration',
    number: '04',
    name: 'Business & Company Registration',
    shortName: 'Company Registration',
    icon: 'Building2',
    image: '/images/svc-company.jpg',
    imageAlt: 'Business partners shaking hands after forming a new company',
    summary: 'Start your business with the right registration structure and professional formation assistance.',
    highlights: ['Private Limited Company Registration', 'LLP Registration', 'Partnership Registration', 'Proprietorship Registration'],
    includes: [
      { title: 'Proprietorship Registration', description: 'Assistance with the registrations a sole proprietorship typically needs to begin operating.' },
      { title: 'Partnership Registration', description: 'Partnership deed preparation support and firm registration assistance.' },
      { title: 'LLP Registration', description: 'Assistance with Limited Liability Partnership incorporation and the LLP agreement.' },
      { title: 'Private Limited Company Registration', description: 'End-to-end assistance with private limited company incorporation with the MCA.' },
      { title: 'Public Limited Company Registration', description: 'Incorporation assistance for public limited companies.' },
      { title: 'Business Formation Assistance', description: 'Guidance on choosing a suitable structure and the registrations needed after formation.' },
    ],
    intro: [
      'The structure you choose affects liability, compliance, taxation and how easily you can raise funds or bring in partners.',
      'FilingsOne helps you understand the options, prepare the documentation and complete the registration process for your chosen business structure.',
    ],
    whoFor: ['First-time entrepreneurs', 'Startups preparing to raise funds', 'Professionals forming a partnership or LLP', 'Existing proprietors moving to a company structure'],
    faqs: [
      { q: 'Which structure is right for my business?', a: 'It depends on ownership, liability, compliance capacity and growth plans. Our team will explain the options based on your requirement.' },
      { q: 'What documents are needed for company registration?', a: 'Typically identity and address proof of the directors and shareholders (such as PAN and Aadhaar or passport), photographs, and proof of the registered office address with the owner’s consent. We share the exact checklist after reviewing your case.' },
    ],
    keywords: ['company registration', 'private limited', 'pvt ltd', 'llp', 'partnership', 'proprietorship', 'incorporation', 'startup registration', 'business registration', 'company registration chennai', 'public limited'],
    seo: {
      title: 'Company Registration in Chennai | Pvt Ltd, LLP & Partnership',
      description: 'Private limited company, LLP, partnership and proprietorship registration assistance in Chennai. Choose the right structure with FilingsOne.',
    },
    status: 'published',
  },
  {
    slug: 'roc-mca-esi-epf',
    number: '05',
    name: 'ROC, MCA, ESI & EPF Compliance',
    shortName: 'ROC Compliance',
    icon: 'ShieldCheck',
    image: '/images/svc-roc.jpg',
    imageAlt: 'Compliance team reviewing statutory filings in a meeting room',
    summary: 'Stay organised with professional corporate, statutory and employee-related compliance support.',
    highlights: ['ROC Filings', 'MCA Compliance', 'ESI Compliance', 'EPF Compliance', 'Statutory Compliance'],
    includes: [
      { title: 'ROC Filings', description: 'Preparation and filing of annual returns, financial statements and event-based forms with the Registrar of Companies.' },
      { title: 'MCA Compliance', description: 'Ongoing compliance support for companies and LLPs on the MCA portal.' },
      { title: 'ESI Compliance', description: 'Employer registration support and periodic ESI contribution compliance.' },
      { title: 'EPF Compliance', description: 'Employer registration support and periodic EPF return and contribution compliance.' },
      { title: 'Statutory Compliance', description: 'Tracking of recurring statutory obligations relevant to your business.' },
      { title: 'Employee-Related Compliance', description: 'Assistance with compliance requirements that arise as your team grows.' },
    ],
    intro: [
      'Companies and LLPs have annual and event-based filings with the Registrar of Companies, and employers have ESI and EPF obligations as their workforce grows.',
      'FilingsOne helps you stay on top of corporate and employee-related compliance so that filings are made on time and records stay organised.',
    ],
    whoFor: ['Private and public limited companies', 'LLPs', 'Employers covered under ESI or EPF', 'Businesses with pending or delayed ROC filings'],
    faqs: [
      { q: 'My company has missed ROC filings. Can you help?', a: 'Yes. We review the filing status of your company and guide you on bringing compliance up to date.' },
      { q: 'When does ESI or EPF registration apply?', a: 'Applicability depends on factors such as employee count and wages. Share your details and our team will review your obligations.' },
    ],
    keywords: ['roc', 'roc filing', 'mca', 'annual filing', 'annual return', 'aoc-4', 'mgt-7', 'esi', 'esic', 'epf', 'pf', 'provident fund', 'statutory compliance', 'roc compliance services'],
    seo: {
      title: 'ROC Filing, MCA, ESI & EPF Compliance Services in Chennai',
      description: 'ROC and MCA annual filings, ESI and EPF compliance and statutory compliance support for companies, LLPs and employers in Chennai.',
    },
    status: 'published',
  },
  {
    slug: 'licensing-government-registrations',
    number: '06',
    name: 'Licensing & Government Registrations',
    shortName: 'Licensing',
    icon: 'BadgeCheck',
    image: '/images/svc-licensing.jpg',
    imageAlt: 'Business professional preparing licence and registration paperwork',
    summary: 'Get assistance with business licences, government registrations and essential regulatory documentation.',
    highlights: ['Business Licences', 'Government Registrations', 'Regulatory Documentation', 'Licence-Related Assistance'],
    includes: [
      { title: 'Business Licences', description: 'Assistance with licences commonly required to operate your business.' },
      { title: 'Government Registrations', description: 'Support with government registrations relevant to your industry and structure.' },
      { title: 'Regulatory Documentation', description: 'Preparation and organisation of the documents regulators typically request.' },
      { title: 'Registration Formalities', description: 'Guidance through application formalities and follow-up.' },
      { title: 'Licence-Related Assistance', description: 'Support with renewals, modifications and related queries.' },
    ],
    intro: [
      'Depending on your industry and location, your business may need one or more licences or government registrations before or after it starts operating.',
      'FilingsOne helps you identify the applicable registrations and assists with documentation and the application process.',
    ],
    whoFor: ['New businesses preparing to start operations', 'Businesses entering a regulated activity', 'Businesses with licences due for renewal'],
    faqs: [
      { q: 'How do I know which licences my business needs?', a: 'It depends on your activity, location and structure. Tell us about your business and our team will help identify the applicable registrations.' },
    ],
    keywords: ['licence', 'license', 'trade licence', 'government registration', 'msme', 'udyam', 'fssai', 'shop and establishment', 'registration', 'licensing'],
    seo: {
      title: 'Business Licences & Government Registrations in Chennai',
      description: 'Assistance with business licences, government registrations and regulatory documentation for businesses in Chennai and across India.',
    },
    status: 'published',
  },
  {
    slug: 'import-export-assistance',
    number: '07',
    name: 'Import & Export Assistance',
    shortName: 'Import & Export',
    icon: 'Ship',
    image: '/images/svc-import-export.jpg',
    imageAlt: 'Container ship being loaded at a port with cranes',
    summary: 'Expand your business beyond borders with assistance for import and export registrations, documentation and related compliance.',
    highlights: ['Importer Exporter Code (IEC)', 'Import & Export Registration', 'Export Documentation Support', 'Import Documentation Support'],
    includes: [
      { title: 'Importer Exporter Code (IEC)', description: 'Assistance with obtaining and updating the Importer Exporter Code.' },
      { title: 'Import & Export Registration', description: 'Support with registrations commonly needed to begin cross-border trade.' },
      { title: 'Export Documentation Support', description: 'Help organising the documentation involved in export transactions.' },
      { title: 'Import Documentation Support', description: 'Help organising the documentation involved in import transactions.' },
      { title: 'Related Regulatory Compliance', description: 'Guidance on related compliance requirements for importers and exporters.' },
    ],
    intro: [
      'Businesses planning to import or export generally need an Importer Exporter Code and may require other registrations depending on their products and markets.',
      'FilingsOne assists with the registrations and documentation involved so you can begin trading across borders in an organised way.',
    ],
    whoFor: ['Businesses planning their first import or export', 'Manufacturers and traders expanding overseas', 'Businesses that need to update their IEC details'],
    faqs: [
      { q: 'Do I need an IEC to import or export?', a: 'An Importer Exporter Code is generally required for import and export of goods, with limited exemptions. Our team will confirm what applies to your case.' },
    ],
    keywords: ['import', 'export', 'iec', 'importer exporter code', 'dgft', 'foreign trade', 'import export code registration', 'shipping documentation'],
    seo: {
      title: 'Import Export Code (IEC) Registration & Trade Documentation',
      description: 'Importer Exporter Code (IEC) registration, import and export registrations and documentation support from FilingsOne, Chennai.',
    },
    status: 'pending-approval',
  },
  {
    slug: 'business-loans',
    number: '08',
    name: 'Business Loan Assistance',
    shortName: 'Loans',
    icon: 'HandCoins',
    image: '/images/svc-loans.jpg',
    imageAlt: 'A young plant growing from a pile of coins',
    summary: 'Get help preparing the documents and financial information lenders typically ask for when you apply for a business loan.',
    highlights: ['Loan Requirement Assessment', 'Project Reports', 'Financial Statements & CMA Data', 'Loan Application Documentation'],
    includes: [
      { title: 'Loan Requirement Assessment', description: 'Understanding your funding need, the purpose of the loan and the documents your application will require.' },
      { title: 'Project Reports', description: 'Preparation of project reports that describe your business plan, costs and projected finances.' },
      { title: 'Financial Statements & CMA Data', description: 'Organised financial statements and credit monitoring arrangement (CMA) data prepared from your books.' },
      { title: 'Loan Application Documentation', description: 'Help compiling KYC, business registration, tax and financial documents for your loan application.' },
      { title: 'Government Scheme Guidance', description: 'Information on government-supported credit schemes for MSMEs and help preparing the related documentation.' },
    ],
    intro: [
      'Banks and financial institutions usually ask for organised financial statements, tax filings, registrations and a clear plan before they consider a business loan.',
      'FilingsOne helps you prepare these documents and your application so it is complete and well organised. FilingsOne is not a lender: the loan decision, amount, interest rate and terms are set by the lender.',
    ],
    whoFor: ['Startups seeking initial funding', 'MSMEs looking for working capital or term loans', 'Businesses expanding operations or buying equipment', 'Businesses applying under government credit schemes'],
    faqs: [
      { q: 'Do you provide loans directly?', a: 'No. FilingsOne is not a bank or lender. We help you prepare the documentation and financial information for your application. The decision, amount, interest rate and terms are set by the lender.' },
      { q: 'Can you guarantee loan approval?', a: 'No one other than the lender can decide on approval. Well-prepared documentation helps the lender assess your application, but approval depends on the lender’s own evaluation.' },
      { q: 'Which documents will I need?', a: 'It depends on the lender and the type of loan. Commonly requested items include business registration, GST and income tax returns, bank statements and financial statements. Our team will share the list for your case and a secure way to send documents. Please do not send them through the enquiry form.' },
    ],
    keywords: ['loan', 'loans', 'business loan', 'msme loan', 'mudra loan', 'working capital', 'term loan', 'project report', 'cma data', 'loan documentation', 'funding'],
    seo: {
      title: 'Business Loan Documentation & Project Report Assistance',
      description: 'Help preparing project reports, CMA data, financial statements and loan application documents for business loans, from FilingsOne, Chennai.',
    },
    status: 'pending-approval',
    scopeNote: 'FilingsOne is not a lender and does not guarantee approval. The loan decision, amount, interest rate and terms are set by the lender.',
  },
  {
    slug: 'legal-services',
    number: '09',
    name: 'Legal Services',
    shortName: 'Legal',
    icon: 'Scale',
    image: '/images/svc-legal.jpg',
    imageAlt: 'Statue of Lady Justice holding balanced scales',
    summary: 'Get support with business agreements, legal documentation and legal notices, with advocates involved where the law requires it.',
    highlights: ['Business Agreements & Contracts', 'Partnership & LLP Deeds', 'Legal Notices', 'Document Review'],
    includes: [
      { title: 'Business Agreements & Contracts', description: 'Drafting of commonly used business agreements, such as service, vendor, NDA and employment agreements.' },
      { title: 'Partnership & LLP Deeds', description: 'Preparation of partnership deeds, LLP agreements and changes to them.' },
      { title: 'Rental & Lease Agreements', description: 'Preparation of rental and lease agreements for business premises.' },
      { title: 'Legal Notices', description: 'Legal notices and replies, drafted and issued through enrolled advocates.' },
      { title: 'Document Review', description: 'Review of agreements and business documents before you sign them.' },
    ],
    intro: [
      'Clear agreements and proper documentation protect your business, your partners and your customers, and help avoid disputes later.',
      'FilingsOne assists with the legal documentation businesses commonly need. Where the law requires an advocate, for example to give legal opinions or to represent you in court, the work is done by enrolled advocates.',
    ],
    whoFor: ['Startups and new partnerships', 'Businesses entering contracts with clients or vendors', 'Businesses renting or leasing premises', 'Businesses that need to send or reply to a legal notice'],
    faqs: [
      { q: 'Do you represent clients in court?', a: 'Court appearances and legal representation are handled only by enrolled advocates. Tell us about your matter and our team will explain how it can be handled.' },
      { q: 'Can you draft a partnership deed or rental agreement?', a: 'Yes. Share your requirement and our team will explain the details and documents needed. Stamp duty and registration requirements depend on the document and the state.' },
    ],
    keywords: ['legal', 'legal services', 'lawyer', 'advocate', 'agreement', 'contract', 'partnership deed', 'rental agreement', 'lease agreement', 'legal notice', 'nda', 'legal documentation'],
    seo: {
      title: 'Legal Services for Businesses: Agreements, Deeds & Legal Notices',
      description: 'Business agreements, partnership and LLP deeds, rental agreements, legal notices and document review for businesses, from FilingsOne, Chennai.',
    },
    status: 'pending-approval',
    scopeNote: 'Legal opinions, legal notices and court representation are provided only through enrolled advocates, as the law requires.',
  },
  {
    slug: 'audit-assurance',
    number: '10',
    name: 'Audit & Assurance',
    shortName: 'Audit',
    icon: 'ClipboardCheck',
    image: '/images/svc-audit.jpg',
    imageAlt: 'Auditor reviewing financial documents',
    summary: 'Audit and assurance support delivered through appropriately qualified professionals.',
    highlights: ['Scope to be confirmed by the business'],
    includes: [],
    intro: [],
    whoFor: [],
    faqs: [],
    keywords: ['audit', 'auditing', 'assurance', 'auditing services in chennai'],
    seo: {
      title: 'Audit & Assurance Services in Chennai',
      description: 'Audit and assurance support from FilingsOne, Chennai.',
    },
    // Disabled until the business confirms the actual scope, the qualified professionals responsible
    // and the permitted work. Statutory audits may only be performed by practising Chartered Accountants.
    status: 'disabled',
  },
];

const auditEnabled = process.env.NEXT_PUBLIC_ENABLE_AUDIT_SERVICE === 'true';

export const services: Service[] = allServices.filter((s) => s.status !== 'disabled' || (s.slug === 'audit-assurance' && auditEnabled));

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export interface ServiceOption {
  value: string;
  /** What the visitor sees and what the CRM stores in service_required. */
  label: string;
  /** 'main' = the website's service categories, 'crm' = the CRM's detailed service catalogue. */
  group: 'main' | 'crm' | 'other';
  /** Extra search terms (main services only). */
  keywords?: string[];
}

/**
 * Values accepted for "Interested Service": the website's categories first, then every active service in
 * the CRM catalogue (src/content/crm-services.ts), then "Other". CRM entries use the CRM service id as value.
 */
export const serviceOptions: ServiceOption[] = [
  ...services.map((s) => ({ value: s.slug, label: s.name, group: 'main' as const, keywords: [s.shortName, ...s.keywords] })),
  ...crmServices.map((s) => ({ value: s.id, label: s.name, group: 'crm' as const })),
  { value: 'other', label: 'Other', group: 'other' },
];

export function serviceLabel(value: string): string {
  return serviceOptions.find((o) => o.value === value)?.label ?? 'Other';
}
