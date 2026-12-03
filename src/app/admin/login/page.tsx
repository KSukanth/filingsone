import Image from 'next/image';
import { redirect } from 'next/navigation';
import { isAdmin, isAdminConfigured } from '@/lib/admin/auth';
import { loginAction } from '../actions';

export const metadata = { title: 'Sign in' };
export const dynamic = 'force-dynamic';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdmin()) redirect('/admin');
  const { error } = await searchParams;
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-white p-8 shadow-lift">
        <Image src="/images/filingsone-logo.png" alt="FilingsOne" width={2140} height={459} className="mx-auto h-10 w-auto" sizes="200px" />
        <h1 className="mt-6 text-center text-xl font-extrabold">Website Admin</h1>
        <p className="mt-1 text-center text-sm text-ink-muted">Content management. Leads are managed in the MNC Filings CRM.</p>
        {!isAdminConfigured() && <p className="mt-5 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">Admin access is not configured. Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH and ADMIN_SESSION_SECRET.</p>}
        {error && <p role="alert" className="mt-5 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>}
        <form action={loginAction} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="field-label">Email</label>
            <input id="email" name="email" type="email" autoComplete="username" required className="field" />
          </div>
          <div>
            <label htmlFor="password" className="field-label">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
          </div>
          <button type="submit" className="btn-primary w-full">Sign in</button>
        </form>
      </div>
    </main>
  );
}
