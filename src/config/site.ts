/**
 * Central business configuration for FilingsOne.
 *
 * These values are the defaults. Contact details, business hours and social links can be
 * overridden from the admin panel (Admin → Settings) without a deploy; see src/lib/cms/settings.ts.
 *
 * Items marked `pendingApproval` were carried over from the existing MNC India Filings website and
 * must be confirmed by the business for the FilingsOne rebrand. See docs/BUSINESS-APPROVALS.md.
 */

export interface OfficeAddress {
  label: string;
  lines: string[];
  mapQuery: string;
}

export interface SiteSettings {
  phoneDisplay: string;
  /** E.164 without "+", e.g. 919150075369. */
  phoneE164: string;
  whatsappE164: string;
  /** Optional second number shown beside the main one (calls only). */
  altPhoneDisplay?: string;
  altPhoneE164?: string;
  email: string;
  offices: OfficeAddress[];
  /** e.g. "Monday – Saturday, 9:30 AM – 6:30 PM". Empty = hidden until confirmed. */
  businessHours: string;
  social: { linkedin?: string; facebook?: string; instagram?: string; x?: string; youtube?: string };
}

export const site = {
  name: 'FilingsOne',
  legalName: 'FilingsOne',
  tagline: 'Registration | Compliance | Filings',
  description:
    'FilingsOne provides professional assistance for business registration, accounting, GST, income tax, ROC and statutory compliance, licensing and import–export registrations — based in Chennai, supporting businesses across India.',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.filingsone.com').replace(/\/$/, ''),
  locale: 'en_IN',
  city: 'Chennai',
  region: 'Tamil Nadu',
  country: 'IN',
  logo: '/images/filingsone-logo.png',
  defaultWhatsAppMessage: 'Hello FilingsOne, I would like to know more about your services. Please assist me.',
} as const;

export const defaultSettings: SiteSettings = {
  // Provided by the client (2026-12-03).
  phoneDisplay: '+91 91500 75369',
  phoneE164: '919150075369',
  whatsappE164: '919150075369',
  altPhoneDisplay: '+91 99403 43951',
  altPhoneE164: '919940343951',
  email: 'filingsoneglobal@gmail.com',
  offices: [
    {
      label: 'Office',
      lines: ['2/PC7B, MMDA, JJ Nagar, Mogappair', 'Ambattur, Tiruvallur', 'Tamil Nadu, India – 600037'],
      mapQuery: '2/PC7B, MMDA, JJ Nagar, Mogappair, Ambattur, Tamil Nadu 600037',
    },
  ],
  // pendingApproval: hours are hidden on the site until the business confirms them.
  businessHours: '',
  // pendingApproval: add official profile URLs; empty links are not rendered.
  social: {},
};

export const navigation = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Resources', href: '/resources' },
  { label: 'Contact Us', href: '/contact' },
] as const;

export const legalLinks = [
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms & Conditions', href: '/terms-and-conditions' },
  { label: 'Disclaimer', href: '/disclaimer' },
] as const;

export function whatsappUrl(e164: string, message: string = site.defaultWhatsAppMessage): string {
  return `https://wa.me/${e164}?text=${encodeURIComponent(message)}`;
}

export function serviceWhatsAppMessage(serviceName: string): string {
  return `Hello FilingsOne, I am interested in ${serviceName}. Please contact me.`;
}
