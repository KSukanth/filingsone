import Link from 'next/link';
import { isDatabaseConfigured } from '@/lib/db';
import { isCrmConfigured } from '@/lib/crm/client';
import { outboxCounts } from '@/lib/leads/outbox';
import { adminListArticles } from '@/lib/cms/articles';

export const metadata = { title: 'Dashboard' };

export default async function AdminDashboard() {
  const db = isDatabaseConfigured();
  const [counts, articles] = db ? await Promise.all([outboxCounts().catch(() => null), adminListArticles().catch(() => [])]) : [null, []];
  const published = articles.filter((a) => a.status === 'published').length;
  const crmUrl = process.env.CRM_BASE_URL?.replace(/\/$/, '');
  const cards = [
    { label: 'Published articles', value: String(published), href: '/admin/articles' },
    { label: 'Draft articles', value: String(articles.length - published), href: '/admin/articles' },
    { label: 'Enquiries awaiting CRM delivery', value: counts ? String(counts.pending) : '—', href: '/admin/leads', warn: (counts?.pending ?? 0) > 0 },
    { label: 'Enquiries that failed delivery', value: counts ? String(counts.failed) : '—', href: '/admin/leads', warn: (counts?.failed ?? 0) > 0 },
  ];
  return (
    <>
      <h1 className="text-2xl font-extrabold">Dashboard</h1>
      <p className="mt-1 text-sm text-ink-muted">Website content and integration health. Leads are worked in the MNC Filings CRM.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className={`rounded-xl border bg-white p-5 shadow-soft hover:shadow-lift ${c.warn ? 'border-amber-300' : 'border-line'}`}>
            <p className="text-sm text-ink-muted">{c.label}</p>
            <p className="mt-2 font-heading text-3xl font-extrabold text-navy-900">{c.value}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-base font-bold">Integration status</h2>
          <ul className="mt-3 space-y-2 text-sm">
            <li>Website database: <strong className={db ? 'text-emerald-700' : 'text-red-700'}>{db ? 'configured' : 'not configured'}</strong></li>
            <li>MNC Filings CRM: <strong className={isCrmConfigured() ? 'text-emerald-700' : 'text-red-700'}>{isCrmConfigured() ? 'configured' : 'not configured'}</strong></li>
          </ul>
        </div>
        <div className="rounded-xl border border-line bg-white p-5">
          <h2 className="text-base font-bold">Lead management</h2>
          <p className="mt-2 text-sm text-ink-muted">FilingsOne enquiries are created in the CRM with source “FilingsOne Partner” and status “New Lead”. Assign staff and add follow-ups there.</p>
          {crmUrl && <a href={`${crmUrl}/lead-management`} target="_blank" rel="noopener noreferrer" className="link-arrow mt-3">Open CRM Lead Management</a>}
        </div>
      </div>
    </>
  );
}
