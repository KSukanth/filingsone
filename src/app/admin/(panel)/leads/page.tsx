import { listEnquiries, type EnquiryStatus } from '@/lib/leads/outbox';
import { requeueLeadAction } from '../../actions';
import { Notice } from '../../Notice';

export const metadata = { title: 'CRM delivery log' };

const fmt = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

export default async function LeadsLogPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const params = await searchParams;
  const status = (['pending', 'failed', 'delivered'].includes(params.status) ? params.status : 'all') as EnquiryStatus | 'all';
  const rows = await listEnquiries(status, 200).catch(() => []);
  return (
    <>
      <h1 className="text-2xl font-extrabold">CRM delivery log</h1>
      <p className="mt-1 max-w-3xl text-sm text-ink-muted">
        Every website enquiry is saved here first and then created in the MNC Filings CRM. Queued enquiries are retried automatically. This log shows delivery only — contact details are viewed and worked in the CRM.
      </p>
      <div className="mt-6"><Notice params={params} /></div>
      <nav className="mb-4 flex gap-2 text-sm">
        {['all', 'pending', 'failed', 'delivered'].map((s) => (
          <a key={s} href={`/admin/leads?status=${s}`} className={`rounded-full px-3 py-1.5 font-semibold capitalize ${status === s ? 'bg-navy-900 text-white' : 'border border-line bg-white'}`}>{s}</a>
        ))}
      </nav>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-ink-muted">
            <tr><th className="px-4 py-3">Received</th><th className="px-4 py-3">CRM lead id</th><th className="px-4 py-3">Form</th><th className="px-4 py-3">Service</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Attempts</th><th className="px-4 py-3">Last error</th><th className="px-4 py-3" /></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-ink-muted">No enquiries.</td></tr>}
            {rows.map((r) => (
              <tr key={r.submissionId}>
                <td className="whitespace-nowrap px-4 py-3">{fmt.format(new Date(r.createdAt))}</td>
                <td className="px-4 py-3 font-mono text-xs">{r.crmLeadId.startsWith('FO-PENDING-') ? 'Awaiting CRM' : r.crmLeadId}</td>
                <td className="px-4 py-3 capitalize">{r.formType}</td>
                <td className="px-4 py-3">{r.summary?.service}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.status === 'delivered' ? 'bg-emerald-50 text-emerald-700' : r.status === 'failed' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-800'}`}>{r.status}{r.crmDuplicate ? ' (already in CRM)' : ''}</span></td>
                <td className="px-4 py-3">{r.attempts}</td>
                <td className="max-w-[260px] truncate px-4 py-3 text-xs text-ink-muted" title={r.lastError ?? ''}>{r.lastError ?? '—'}</td>
                <td className="px-4 py-3 text-right">
                  {r.status === 'failed' && (
                    <form action={requeueLeadAction}>
                      <input type="hidden" name="submissionId" value={r.submissionId} />
                      <button type="submit" className="rounded-md border border-line px-2.5 py-1 text-xs font-semibold hover:bg-surface">Retry</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
