import Link from 'next/link';
import { Plus } from 'lucide-react';
import { adminListArticles, adminListCategories } from '@/lib/cms/articles';
import { deleteArticleAction, setArticleStatusAction } from '../../actions';
import { Notice } from '../../Notice';

export const metadata = { title: 'Articles' };

export default async function ArticlesPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const params = await searchParams;
  const [articles, categories] = await Promise.all([adminListArticles().catch(() => []), adminListCategories()]);
  const cat = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug;
  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">Articles</h1>
          <p className="mt-1 text-sm text-ink-muted">Regulatory content must be reviewed before it is published.</p>
        </div>
        <Link href="/admin/articles/new" className="btn-primary text-sm"><Plus className="h-4 w-4" aria-hidden="true" /> New article</Link>
      </div>
      <div className="mt-6"><Notice params={params} /></div>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-surface text-xs uppercase tracking-wider text-ink-muted">
            <tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Category</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Reviewed by</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3 text-right">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {articles.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-ink-muted">No articles yet. Create one, or run <code>npm run cms:seed</code> to load the draft guides.</td></tr>}
            {articles.map((a) => (
              <tr key={a._id.toHexString()}>
                <td className="px-4 py-3"><Link href={`/admin/articles/${a._id.toHexString()}`} className="font-semibold text-navy-900 hover:underline">{a.title}</Link><span className="block text-xs text-ink-soft">/resources/{a.slug}</span></td>
                <td className="px-4 py-3">{cat(a.categorySlug)}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${a.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>{a.status}</span></td>
                <td className="px-4 py-3">{a.reviewedBy || <span className="text-ink-soft">—</span>}</td>
                <td className="px-4 py-3 text-ink-muted">{new Date(a.updatedAt).toLocaleDateString('en-IN')}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <form action={setArticleStatusAction}>
                      <input type="hidden" name="id" value={a._id.toHexString()} />
                      <input type="hidden" name="status" value={a.status === 'published' ? 'draft' : 'published'} />
                      <button type="submit" className="rounded-md border border-line px-2.5 py-1 text-xs font-semibold hover:bg-surface">{a.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                    </form>
                    <form action={deleteArticleAction}>
                      <input type="hidden" name="id" value={a._id.toHexString()} />
                      <button type="submit" className="rounded-md border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50">Delete</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
