import type { LegalSection } from '@/components/site/LegalPage';

/**
 * DRAFTS FOR LEGAL REVIEW. These documents were prepared as a starting point and must be reviewed
 * and approved by the business's legal adviser before launch (see docs/BUSINESS-APPROVALS.md).
 * Contact details are inserted from site settings at render time via the {email}/{phone} tokens.
 */

export const legalUpdated = '3 December 2026';

export const privacy: { intro: string; sections: LegalSection[] } = {
  intro:
    'This Privacy Policy explains how FilingsOne (“we”, “us”) collects, uses and protects personal data when you visit this website or contact us through it. We process personal data in accordance with applicable Indian law, including the Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000, as applicable.',
  sections: [
    {
      heading: 'Information we collect',
      body: [
        'When you submit an enquiry, contact or callback form, we collect the details you provide:',
        ['Your name, mobile / WhatsApp number and email address', 'Your business or company name and business type', 'The service you are interested in and the description of your requirement'],
        'We also record information about how you reached us: the page you submitted the form from, the first page you visited, the referring website and campaign (UTM) parameters, and the date and time of submission. For security we process your IP address to prevent spam and abuse; it is stored only in a hashed form.',
        'Please do not submit identity documents, tax documents, bank details or login credentials through the website forms. If documents are needed, our team will share a secure way to provide them.',
      ],
    },
    {
      heading: 'How we use your information',
      body: [
        ['To respond to your enquiry and contact you about the services you asked about', 'To record and manage your enquiry in our customer relationship management (CRM) system', 'To understand which pages and campaigns help people find us', 'To protect the website against spam, fraud and misuse', 'To comply with legal obligations'],
        'We do not sell your personal data.',
      ],
    },
    {
      heading: 'Consent',
      body: ['Our forms ask for your consent to be contacted regarding your enquiry. You may withdraw your consent at any time by contacting us at {email}; withdrawal does not affect processing already carried out.'],
    },
    {
      heading: 'Sharing of information',
      body: [
        'Your information is accessible to our authorised staff who handle your enquiry. We use service providers to operate the website and our systems — such as hosting, database, email and, where enabled, analytics providers — who process data on our behalf under appropriate safeguards. We may disclose information where required by law or to protect our legal rights.',
      ],
    },
    {
      heading: 'Cookies and analytics',
      body: [
        'The website stores your first-visit page and campaign parameters in your browser’s session storage so that we can understand how you found us; this is cleared when you close the browser tab. Where enabled, we use Google Analytics to understand website usage in aggregate. Administrative pages use a strictly necessary security cookie.',
      ],
    },
    {
      heading: 'Retention',
      body: [
        'Enquiries are transferred to our CRM, where they are retained for as long as needed to respond to you, provide services and meet legal obligations. Copies held by the website for delivery purposes have personal details removed after delivery within a limited period.',
      ],
    },
    {
      heading: 'Security',
      body: ['We use reasonable security safeguards, including encrypted connections (HTTPS), access controls and authenticated server-to-server communication, to protect personal data. No method of transmission or storage is completely secure.'],
    },
    {
      heading: 'Your rights',
      body: ['Subject to applicable law, you may request access to, correction of, or erasure of your personal data, and you may raise a grievance with us. To make a request, contact us at {email} or {phone}. We will respond within a reasonable time.'],
    },
    {
      heading: 'Changes to this policy',
      body: ['We may update this policy from time to time. The “Last updated” date above shows when it was last revised.'],
    },
    {
      heading: 'Contact',
      body: ['For privacy questions or grievances, contact FilingsOne at {email} or {phone}, or write to us at {address}.'],
    },
  ],
};

export const terms: { intro: string; sections: LegalSection[] } = {
  intro: 'These Terms & Conditions govern your use of this website. By using the website, you agree to these terms.',
  sections: [
    {
      heading: 'About the website',
      body: ['This website provides information about the services offered by FilingsOne and allows you to submit enquiries. Information on the website is general in nature and does not constitute professional advice.'],
    },
    {
      heading: 'Enquiries are not engagements',
      body: ['Submitting an enquiry does not create a client relationship or an engagement for services. Any engagement is subject to a separate confirmation of scope, fees, timelines and responsibilities agreed with you.'],
    },
    {
      heading: 'Your responsibilities',
      body: [
        ['Provide accurate and complete information in your enquiries', 'Do not submit identity, tax or financial documents through the public forms', 'Do not misuse the website, attempt unauthorised access, or submit automated or spam requests'],
      ],
    },
    {
      heading: 'Government fees and timelines',
      body: ['Registrations, filings and approvals are processed by the relevant government authorities. Their fees, requirements, processing times and decisions are outside our control, and we do not guarantee any particular outcome or approval.'],
    },
    {
      heading: 'Intellectual property',
      body: ['The website content, design and the FilingsOne name and logo belong to FilingsOne or its licensors and may not be reproduced without permission. Photographs are used under their respective licences.'],
    },
    {
      heading: 'Third-party links',
      body: ['Links to third-party websites (such as WhatsApp, Google Maps or government portals) are provided for convenience. We are not responsible for their content or practices.'],
    },
    {
      heading: 'Limitation of liability',
      body: ['To the extent permitted by law, FilingsOne is not liable for any loss arising from reliance on general information published on this website or from unavailability of the website.'],
    },
    {
      heading: 'Governing law',
      body: ['These terms are governed by the laws of India, and the courts at Chennai shall have jurisdiction.'],
    },
    {
      heading: 'Contact',
      body: ['Questions about these terms can be sent to {email}.'],
    },
  ],
};

export const disclaimer: { intro: string; sections: LegalSection[] } = {
  intro: 'Please read this disclaimer before relying on information published on this website.',
  sections: [
    {
      heading: 'General information only',
      body: ['Content on this website, including articles and FAQs, is provided for general information. It is not legal, tax, accounting or other professional advice, and should not be relied upon as a substitute for advice specific to your circumstances.'],
    },
    {
      heading: 'Changes in law',
      body: ['Tax, corporate and regulatory requirements change frequently. While we aim to keep information current, some content may not reflect the latest amendments, notifications or circulars.'],
    },
    {
      heading: 'Scope of services',
      body: ['FilingsOne provides assistance with registrations, filings and compliance. Where a service may only be performed by a professional holding a specific qualification or authorisation, it is carried out through appropriately qualified professionals. Nothing on this website should be read as a claim of a professional qualification or authority not expressly stated.'],
    },
    {
      heading: 'No guarantee of outcome',
      body: ['Approvals, registrations and the outcome of assessments, notices or appeals are decided by the relevant authorities. We do not guarantee any particular result or timeline.'],
    },
    {
      heading: 'Not affiliated with government',
      body: ['FilingsOne is a private service provider and is not affiliated with, or endorsed by, any government department or authority.'],
    },
  ],
};
