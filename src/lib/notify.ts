import 'server-only';
import { logEvent } from '@/lib/log';

/**
 * Optional internal email alert for new enquiries, sent through Resend (https://resend.com) when
 * RESEND_API_KEY, NOTIFY_EMAIL_FROM and NOTIFY_EMAIL_TO are set. The CRM remains the system of
 * record; this is only a heads-up to the team. Swap the provider here if the business approves another.
 * The alert intentionally contains no requirement text — staff open the lead in the CRM.
 */
export async function notifyNewEnquiry(info: { leadId: string; service: string; formType: string; state: string }): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFY_EMAIL_FROM;
  const to = process.env.NOTIFY_EMAIL_TO;
  if (!key || !from || !to) return;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: to.split(',').map((s) => s.trim()),
        subject: `New website ${info.formType}: ${info.service}`,
        text: [
          `A new ${info.formType} was received on the FilingsOne website.`,
          `Service: ${info.service}`,
          `CRM lead id: ${info.leadId}`,
          info.state === 'queued' ? 'Status: queued — the CRM was unavailable; it will be delivered automatically.' : 'Status: created in the CRM.',
          '',
          'Open Lead Management in the MNC Filings CRM to view the details.',
        ].join('\n'),
      }),
      cache: 'no-store',
    });
    if (!res.ok) logEvent('warn', 'notify.email_failed', { status: res.status });
  } catch (error) {
    logEvent('warn', 'notify.email_failed', { message: (error as Error).message });
  }
}
