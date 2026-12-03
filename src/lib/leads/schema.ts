import { z } from 'zod';
import { businessTypes } from '@/content/home';
import { serviceOptions } from '@/content/services';

/** Shared by the browser forms and the API route (the server always re-validates). */

/** Indian mobile number: optional +91 / 91 / 0 prefix, then 10 digits starting 6–9. */
export function normalizeIndianMobile(input: string): string | null {
  const digits = input.replace(/[\s\-().]/g, '').replace(/^\+/, '');
  const match = /^(?:91|0)?([6-9]\d{9})$/.exec(digits);
  return match ? match[1] : null;
}

const serviceValues = serviceOptions.map((o) => o.value) as [string, ...string[]];

const name = z
  .string()
  .trim()
  .min(2, 'Please enter your full name.')
  .max(120, 'Name is too long.')
  .regex(/^[\p{L}\p{M} .'’-]+$/u, 'Please use letters only in your name.');

const mobile = z
  .string()
  .trim()
  .min(1, 'Please enter your mobile number.')
  .refine((v) => normalizeIndianMobile(v) !== null, 'Please enter a valid 10-digit Indian mobile number.');

export const attributionSchema = z
  .object({
    sourcePage: z.string().max(500).optional().default(''),
    landingPage: z.string().max(500).optional().default(''),
    referrer: z.string().max(500).optional().default(''),
    utmSource: z.string().max(150).optional().default(''),
    utmMedium: z.string().max(150).optional().default(''),
    utmCampaign: z.string().max(150).optional().default(''),
    utmTerm: z.string().max(150).optional().default(''),
    utmContent: z.string().max(150).optional().default(''),
  })
  .default({});

/** Anti-spam and idempotency envelope sent with every form. */
const envelope = {
  submissionId: z.string().uuid('Invalid submission.'),
  /** Honeypot: must stay empty. Checked in the API route (generic 400, without naming the field). */
  website: z.string().max(500).optional().default(''),
  /** ms since the form was rendered; bots submit instantly. */
  elapsedMs: z.number().int().nonnegative().optional().default(0),
  turnstileToken: z.string().max(4096).optional().default(''),
  attribution: attributionSchema,
};

export const enquirySchema = z.object({
  formType: z.enum(['enquiry', 'contact']),
  fullName: name,
  mobile,
  email: z.string().trim().min(1, 'Please enter your email address.').max(200).email('Please enter a valid email address.'),
  businessName: z.string().trim().max(200, 'Business name is too long.').optional().default(''),
  businessType: z.enum(businessTypes, { errorMap: () => ({ message: 'Please select your business type.' }) }),
  service: z.enum(serviceValues, { errorMap: () => ({ message: 'Please select a service.' }) }),
  requirement: z.string().trim().min(10, 'Please describe your requirement (at least 10 characters).').max(3000, 'Please keep your requirement under 3000 characters.'),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please agree to be contacted about your enquiry.' }) }),
  ...envelope,
});

export const callbackSchema = z.object({
  formType: z.literal('callback'),
  fullName: name,
  mobile,
  service: z.enum(serviceValues, { errorMap: () => ({ message: 'Please select a service.' }) }),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please agree to be contacted.' }) }),
  ...envelope,
});

export const submissionSchema = z.discriminatedUnion('formType', [enquirySchema, callbackSchema]);

export type EnquiryInput = z.infer<typeof enquirySchema>;
export type CallbackInput = z.infer<typeof callbackSchema>;
export type SubmissionInput = z.infer<typeof submissionSchema>;
export type Attribution = z.infer<typeof attributionSchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join('.');
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
