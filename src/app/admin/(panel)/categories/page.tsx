import { adminListCategories } from '@/lib/cms/articles';
import { deleteCategoryAction, saveCategoryAction } from '../../actions';
import { Notice } from '../../Notice';

export const metadata = { title: 'Categories' };

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const params = await searchParams;
  const categories = await adminListCategories();
  return (
    <>
      <h1 className="text-2xl font-extrabold">Categories</h1>
      <p className="mt-1 text-sm text-ink-muted">Resource categories shown on the Resources page.</p>
      <div className="mt-6"><Notice params={params} /></div>
      <div className="space-y-4">
        {[...categories, { slug: '', name: '', description: '', order: categories.length + 1 }].map((c) => (
          <div key={c.slug || 'new'} className="rounded-xl border border-line bg-white p-5">
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-ink-muted">{c.slug ? c.name : 'Add category'}</h2>
            <form action={saveCategoryAction} className="grid gap-3 md:grid-cols-[1fr_1fr_2fr_80px_auto] md:items-end">
              <input type="hidden" name="originalSlug" value={c.slug} />
              <div><label className="field-label" htmlFor={`n-${c.slug}`}>Name</label><input id={`n-${c.slug}`} name="name" required defaultValue={c.name} className="field" /></div>
              <div><label className="field-label" htmlFor={`s-${c.slug}`}>Slug</label><input id={`s-${c.slug}`} name="slug" defaultValue={c.slug} className="field" /></div>
              <div><label className="field-label" htmlFor={`d-${c.slug}`}>Description</label><input id={`d-${c.slug}`} name="description" maxLength={300} defaultValue={c.description} className="field" /></div>
              <div><label className="field-label" htmlFor={`o-${c.slug}`}>Order</label><input id={`o-${c.slug}`} name="order" type="number" defaultValue={c.order} className="field" /></div>
              <button type="submit" className="btn-primary text-sm">{c.slug ? 'Save' : 'Add'}</button>
            </form>
            {c.slug && (
              <form action={deleteCategoryAction} className="mt-3">
                <input type="hidden" name="slug" value={c.slug} />
                <button type="submit" className="text-xs font-semibold text-red-700 hover:underline">Delete category</button>
              </form>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
