import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink, FileText, FolderTree, Inbox, LayoutDashboard, LogOut, Search, Settings, Briefcase } from 'lucide-react';
import { requireAdmin } from '@/lib/admin/auth';
import { isDatabaseConfigured } from '@/lib/db';
import { logoutAction } from '../actions';

export const dynamic = 'force-dynamic';

const nav = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/articles', label: 'Articles', icon: FileText },
  { href: '/admin/categories', label: 'Categories', icon: FolderTree },
  { href: '/admin/services', label: 'Service content', icon: Briefcase },
  { href: '/admin/seo', label: 'SEO', icon: Search },
  { href: '/admin/settings', label: 'Contact settings', icon: Settings },
  { href: '/admin/leads', label: 'CRM delivery log', icon: Inbox },
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="lg:grid lg:min-h-screen lg:grid-cols-[250px_1fr]">
      <aside className="border-b border-line bg-white lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5">
          <Link href="/admin"><Image src="/images/filingsone-logo.png" alt="FilingsOne" width={2140} height={459} className="h-8 w-auto" sizes="160px" /></Link>
        </div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">
          {nav.map(({ href, label, icon: I }) => (
            <Link key={href} href={href} className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-surface">
              <I className="h-4 w-4 text-navy-700" aria-hidden="true" /> {label}
            </Link>
          ))}
          <a href="/" target="_blank" className="flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface">
            <ExternalLink className="h-4 w-4" aria-hidden="true" /> View website
          </a>
          <form action={logoutAction}>
            <button type="submit" className="flex w-full shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-ink-muted hover:bg-surface">
              <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
            </button>
          </form>
        </nav>
      </aside>
      <main className="min-w-0 px-5 py-8 md:px-10">
        {!isDatabaseConfigured() && (
          <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            The website database (MONGO_WEB_URI / MONGO_WEB_DATABASE) is not configured, so content cannot be saved.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
