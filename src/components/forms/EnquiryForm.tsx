'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import { businessTypes } from '@/content/home';
import { serviceOptions } from '@/content/services';
import { enquirySchema, fieldErrors } from '@/lib/leads/schema';
import { useSubmission } from './useSubmission';
import { Turnstile } from './Turnstile';
import { Honeypot } from './Honeypot';
import { ServiceCombobox } from './ServiceCombobox';

export const ENQUIRE_EVENT = 'filingsone:enquire';

type Fields = {
  fullName: string;
  mobile: string;
  email: string;
  businessName: string;
  businessType: string;
  service: string;
  requirement: string;
  consent: boolean;
};

const empty: Fields = { fullName: '', mobile: '', email: '', businessName: '', businessType: '', service: '', requirement: '', consent: false };
const activeServiceValue = (value: string) => serviceOptions.some((option) => option.value === value) ? value : '';

export const SUCCESS_MESSAGE =
  'Thank you for contacting FilingsOne! Your enquiry has been received. Our team will review your requirement and contact you.';

/**
 * General enquiry form. Preselects a service from (in order): the `defaultService` prop (service pages),
 * an "Enquire Now" click on the same page (ENQUIRE_EVENT), or `?service=<slug>` in the URL.
 */
export function EnquiryForm({
  defaultService = '',
  formType = 'enquiry',
  idPrefix = 'enq',
  compact = false,
}: {
  defaultService?: string;
  formType?: 'enquiry' | 'contact';
  idPrefix?: string;
  /** Tighter spacing for the homepage hero, so the whole form fits in the first screen. */
  compact?: boolean;
}) {
  const [values, setValues] = useState<Fields>({ ...empty, service: activeServiceValue(defaultService) });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState('');
  const { status, message, serverErrors, submit, reset, turnstileToken } = useSubmission();
  const formRef = useRef<HTMLFormElement>(null);
  const uid = useId();
  const fid = (name: string) => `${idPrefix}-${uid}-${name}`;
  const fieldCls = compact ? 'field py-2 text-sm' : 'field';
  const labelCls = compact ? 'field-label mb-1 text-[0.8125rem]' : 'field-label';

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get('service');
    if (!defaultService && fromUrl && serviceOptions.some((o) => o.value === fromUrl)) {
      setValues((v) => ({ ...v, service: fromUrl }));
    }
    const onEnquire = (e: Event) => {
      const slug = (e as CustomEvent<{ service?: string }>).detail?.service;
      if (slug && serviceOptions.some((o) => o.value === slug)) setValues((v) => ({ ...v, service: slug }));
    };
    window.addEventListener(ENQUIRE_EVENT, onEnquire);
    return () => window.removeEventListener(ENQUIRE_EVENT, onEnquire);
  }, [defaultService]);

  const allErrors = { ...errors, ...serverErrors };

  const validateField = (name: keyof Fields, next: Fields) => {
    const result = enquirySchema.safeParse({ ...next, formType, submissionId: '00000000-0000-4000-8000-000000000000' });
    const fieldErr = result.success ? undefined : fieldErrors(result.error)[name];
    setErrors((prev) => {
      const copy = { ...prev };
      if (fieldErr) copy[name] = fieldErr;
      else delete copy[name];
      return copy;
    });
  };

  const set = <K extends keyof Fields>(name: K, value: Fields[K]) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (allErrors[name]) validateField(name, next);
  };

  const onTurnstile = useCallback((t: string) => {
    turnstileToken.current = t;
  }, [turnstileToken]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = enquirySchema.safeParse({ ...values, formType, submissionId: '00000000-0000-4000-8000-000000000000' });
    if (!result.success) {
      const errs = fieldErrors(result.error);
      setErrors(errs);
      const first = Object.keys(errs)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    const ok = await submit({ ...values, formType }, honeypot);
    if (ok) setValues({ ...empty, service: activeServiceValue(defaultService) });
  };

  if (status === 'success') {
    return (
      <div role="status" aria-live="polite" className="flex flex-col items-center px-2 py-10 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-xl font-bold">Enquiry received</h3>
        <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-ink-muted">{SUCCESS_MESSAGE}</p>
        <button type="button" onClick={reset} className="btn-outline mt-6 text-sm">Submit another enquiry</button>
      </div>
    );
  }

  const fieldProps = (name: keyof Fields) => ({
    id: fid(name),
    name,
    'aria-invalid': allErrors[name] ? true : undefined,
    'aria-describedby': allErrors[name] ? fid(`${name}-err`) : undefined,
    onBlur: () => validateField(name, values),
  });
  const err = (name: keyof Fields) =>
    allErrors[name] ? <p id={fid(`${name}-err`)} className="field-error">{allErrors[name]}</p> : null;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className={`relative ${compact ? 'space-y-3.5' : 'space-y-5'}`} aria-busy={status === 'submitting'}>
      <Honeypot value={honeypot} onChange={setHoneypot} />
      <div className={`grid sm:grid-cols-2 ${compact ? 'gap-x-4 gap-y-3' : 'gap-5'}`}>
        <div>
          <label htmlFor={fid('fullName')} className={labelCls}>Full Name <span className="text-red-600" aria-hidden="true">*</span></label>
          <input {...fieldProps('fullName')} type="text" autoComplete="name" required maxLength={120} className={fieldCls} value={values.fullName} onChange={(e) => set('fullName', e.target.value)} />
          {err('fullName')}
        </div>
        <div>
          <label htmlFor={fid('mobile')} className={labelCls}>Mobile / WhatsApp Number <span className="text-red-600" aria-hidden="true">*</span></label>
          <div className="flex">
            <span className="inline-flex items-center rounded-l-lg border border-r-0 border-line bg-surface px-3 text-sm font-medium text-ink-muted">+91</span>
            <input {...fieldProps('mobile')} type="tel" inputMode="numeric" autoComplete="tel-national" required maxLength={16} placeholder="98765 43210" className={`${fieldCls} rounded-l-none`} value={values.mobile} onChange={(e) => set('mobile', e.target.value)} />
          </div>
          {err('mobile')}
        </div>
        <div>
          <label htmlFor={fid('email')} className={labelCls}>Email Address <span className="text-red-600" aria-hidden="true">*</span></label>
          <input {...fieldProps('email')} type="email" autoComplete="email" required maxLength={200} className={fieldCls} value={values.email} onChange={(e) => set('email', e.target.value)} />
          {err('email')}
        </div>
        <div>
          <label htmlFor={fid('businessName')} className={labelCls}>{compact ? 'Company Name' : 'Business / Company Name'} <span className="font-normal text-ink-soft">(optional)</span></label>
          <input {...fieldProps('businessName')} type="text" autoComplete="organization" maxLength={200} className={fieldCls} value={values.businessName} onChange={(e) => set('businessName', e.target.value)} />
          {err('businessName')}
        </div>
        <div>
          <label htmlFor={fid('businessType')} className={labelCls}>Business Type <span className="text-red-600" aria-hidden="true">*</span></label>
          <select {...fieldProps('businessType')} required className={fieldCls} value={values.businessType} onChange={(e) => set('businessType', e.target.value)}>
            <option value="">Select business type</option>
            {businessTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {err('businessType')}
        </div>
        <div>
          <label htmlFor={fid('service')} className={labelCls}>Interested Service <span className="text-red-600" aria-hidden="true">*</span></label>
          <ServiceCombobox
            id={fid('service')}
            value={values.service}
            onChange={(v) => set('service', v)}
            onBlur={() => validateField('service', values)}
            invalid={!!allErrors.service}
            describedBy={allErrors.service ? fid('service-err') : undefined}
            className={fieldCls}
          />
          {err('service')}
        </div>
      </div>
      <div>
        <label htmlFor={fid('requirement')} className={labelCls}>Your Requirement <span className="text-red-600" aria-hidden="true">*</span></label>
        <textarea {...fieldProps('requirement')} required rows={compact ? 2 : 4} maxLength={3000} placeholder="Briefly describe what you need help with." className={`${fieldCls} resize-y`} value={values.requirement} onChange={(e) => set('requirement', e.target.value)} />
        <p className={compact ? 'mt-1 text-[0.6875rem] leading-snug text-ink-soft' : 'mt-1.5 text-xs text-ink-soft'}>Please don’t include PAN, Aadhaar, bank or login details here. Our team will share a secure way to send documents.</p>
        {err('requirement')}
      </div>
      <div>
        <label htmlFor={fid('consent')} className={`flex cursor-pointer items-start gap-3 text-ink ${compact ? 'text-[0.8125rem]' : 'text-sm'}`}>
          <input {...fieldProps('consent')} type="checkbox" required checked={values.consent} onChange={(e) => set('consent', e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 rounded border-line text-navy-900 focus:ring-navy-700" />
          <span>I agree to be contacted by FilingsOne regarding my enquiry. <span className="text-red-600" aria-hidden="true">*</span></span>
        </label>
        {err('consent')}
      </div>
      <Turnstile onToken={onTurnstile} />
      {status === 'error' && message && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{message}</p>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" disabled={status === 'submitting'} className={compact ? 'btn-accent w-full sm:w-auto sm:min-w-[220px] py-2.5' : 'btn-accent w-full sm:w-auto sm:min-w-[200px]'}>
          {status === 'submitting' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          {status === 'submitting' ? 'Submitting…' : 'Submit Enquiry'}
        </button>
        <p className="text-xs text-ink-soft">
          See our <a href="/privacy-policy" className="underline hover:text-navy-900">Privacy Policy</a>.
        </p>
      </div>
    </form>
  );
}
