'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { readAttribution } from '@/components/site/AttributionTracker';

type Status = 'idle' | 'submitting' | 'success' | 'error';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

function newId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  // RFC 4122 v4 fallback
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

/**
 * Submission plumbing shared by every lead form:
 * - one submission id per filled form (reused on retry → the server and CRM never duplicate it),
 * - elapsed-time + honeypot anti-spam envelope, attribution, optional Turnstile token,
 * - a single in-flight request (double clicks are ignored).
 */
export function useSubmission() {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  const submissionId = useRef<string>('');
  const startedAt = useRef<number>(0);
  const inFlight = useRef(false);
  const turnstileToken = useRef('');

  useEffect(() => {
    submissionId.current = newId();
    startedAt.current = Date.now();
  }, []);

  const submit = useCallback(async (fields: Record<string, unknown>, honeypot: string) => {
    if (inFlight.current) return false;
    inFlight.current = true;
    setStatus('submitting');
    setMessage('');
    setServerErrors({});
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...fields,
          submissionId: submissionId.current,
          website: honeypot,
          elapsedMs: Date.now() - startedAt.current,
          turnstileToken: turnstileToken.current,
          attribution: readAttribution(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };
      if (res.ok && data.ok) {
        setStatus('success');
        window.gtag?.('event', 'generate_lead', { form_type: fields.formType, service: fields.service });
        return true;
      }
      setServerErrors(data.fieldErrors ?? {});
      setMessage(data.error || 'Something went wrong. Please try again.');
      setStatus('error');
      return false;
    } catch {
      setMessage('We could not reach our server. Please check your connection and try again — your details are still here.');
      setStatus('error');
      return false;
    } finally {
      inFlight.current = false;
    }
  }, []);

  const reset = useCallback(() => {
    submissionId.current = newId();
    startedAt.current = Date.now();
    setStatus('idle');
    setMessage('');
    setServerErrors({});
  }, []);

  return { status, message, serverErrors, submit, reset, turnstileToken };
}
