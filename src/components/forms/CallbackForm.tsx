'use client';

import { useCallback, useId, useState } from 'react';
import { CheckCircle2, Loader2, PhoneCall } from 'lucide-react';
import { callbackSchema, fieldErrors } from '@/lib/leads/schema';
import { useSubmission } from './useSubmission';
import { Turnstile } from './Turnstile';
import { Honeypot } from './Honeypot';
import { ServiceCombobox } from './ServiceCombobox';
import { serviceOptions } from '@/content/services';

type Fields = { fullName: string; mobile: string; service: string; consent: boolean };
const activeServiceValue = (value: string) => serviceOptions.some((option) => option.value === value) ? value : '';

/** Compact "Request a Callback" form. */
export function CallbackForm({ defaultService = '', tone = 'light' }: { defaultService?: string; tone?: 'light' | 'dark' }) {
  const [values, setValues] = useState<Fields>({ fullName: '', mobile: '', service: activeServiceValue(defaultService), consent: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [honeypot, setHoneypot] = useState('');
  const { status, message, serverErrors, submit, reset, turnstileToken } = useSubmission();
  const uid = useId();
  const fid = (n: string) => `cb-${uid}-${n}`;
  const allErrors = { ...errors, ...serverErrors };
  const dark = tone === 'dark';
  const labelCls = dark ? 'mb-1.5 block text-sm font-semibold text-white' : 'field-label';
  const errCls = dark ? 'mt-1.5 text-[0.8125rem] font-medium text-red-300' : 'field-error';

  const onTurnstile = useCallback((t: string) => {
    turnstileToken.current = t;
  }, [turnstileToken]);

  const set = <K extends keyof Fields>(k: K, v: Fields[K]) => {
    setValues((prev) => ({ ...prev, [k]: v }));
    if (allErrors[k]) setErrors((e) => { const c = { ...e }; delete c[k]; return c; });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = callbackSchema.safeParse({ ...values, formType: 'callback', submissionId: '00000000-0000-4000-8000-000000000000' });
    if (!result.success) {
      setErrors(fieldErrors(result.error));
      return;
    }
    setErrors({});
    if (await submit({ ...values, formType: 'callback' }, honeypot)) setValues({ fullName: '', mobile: '', service: activeServiceValue(defaultService), consent: false });
  };

  if (status === 'success') {
    return (
      <div role="status" aria-live="polite" className={`flex items-start gap-3 rounded-xl p-4 ${dark ? 'bg-white/10 text-white' : 'bg-emerald-50 text-emerald-900'}`}>
        <CheckCircle2 className={`mt-0.5 h-5 w-5 shrink-0 ${dark ? 'text-emerald-300' : 'text-emerald-600'}`} aria-hidden="true" />
        <div>
          <p className="font-semibold">Callback requested</p>
          <p className={`mt-1 text-sm ${dark ? 'text-white/80' : ''}`}>Thank you for contacting FilingsOne! Our team will call you back on the number you provided.</p>
          <button type="button" onClick={reset} className={`mt-2 text-sm font-semibold underline ${dark ? 'text-white' : 'text-navy-900'}`}>Request another callback</button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-4" aria-busy={status === 'submitting'}>
      <Honeypot value={honeypot} onChange={setHoneypot} />
      <div>
        <label htmlFor={fid('name')} className={labelCls}>Name</label>
        <input id={fid('name')} name="fullName" type="text" autoComplete="name" maxLength={120} className="field" value={values.fullName} aria-invalid={allErrors.fullName ? true : undefined} aria-describedby={allErrors.fullName ? fid('name-e') : undefined} onChange={(e) => set('fullName', e.target.value)} />
        {allErrors.fullName && <p id={fid('name-e')} className={errCls}>{allErrors.fullName}</p>}
      </div>
      <div>
        <label htmlFor={fid('mobile')} className={labelCls}>WhatsApp Number</label>
        <input id={fid('mobile')} name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={16} placeholder="10-digit mobile number" className="field" value={values.mobile} aria-invalid={allErrors.mobile ? true : undefined} aria-describedby={allErrors.mobile ? fid('mobile-e') : undefined} onChange={(e) => set('mobile', e.target.value)} />
        {allErrors.mobile && <p id={fid('mobile-e')} className={errCls}>{allErrors.mobile}</p>}
      </div>
      <div>
        <label htmlFor={fid('service')} className={labelCls}>Preferred Service</label>
        <ServiceCombobox
          id={fid('service')}
          value={values.service}
          onChange={(v) => set('service', v)}
          invalid={!!allErrors.service}
          describedBy={allErrors.service ? fid('service-e') : undefined}
        />
        {allErrors.service && <p id={fid('service-e')} className={errCls}>{allErrors.service}</p>}
      </div>
      <div>
        <label htmlFor={fid('consent')} className={`flex cursor-pointer items-start gap-2.5 text-[0.8125rem] ${dark ? 'text-white/85' : 'text-ink'}`}>
          <input id={fid('consent')} name="consent" type="checkbox" checked={values.consent} onChange={(e) => set('consent', e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 rounded border-line text-navy-900" aria-invalid={allErrors.consent ? true : undefined} />
          I agree to be contacted by FilingsOne regarding my request.
        </label>
        {allErrors.consent && <p className={errCls}>{allErrors.consent}</p>}
      </div>
      <Turnstile onToken={onTurnstile} />
      {status === 'error' && message && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{message}</p>}
      <button type="submit" disabled={status === 'submitting'} className={`${dark ? 'btn-accent' : 'btn-primary'} w-full`}>
        {status === 'submitting' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <PhoneCall className="h-4 w-4" aria-hidden="true" />}
        {status === 'submitting' ? 'Sending…' : 'Request a Callback'}
      </button>
    </form>
  );
}
