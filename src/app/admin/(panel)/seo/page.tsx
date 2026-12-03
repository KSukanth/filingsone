import { services } from '@/content/services';
import { readSeoOverridesForAdmin } from '@/lib/cms/seo';
import { saveSeoAction } from '../../actions';
import { Notice } from '../../Notice';

export const metadata = { title: 'SEO' };

const pages = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About Us' },
  { path: '/services', label: 'Services' },
  ...services.map((s) => ({ path: `/services/${s.slug}`, label: s.name, defaults: s.seo })),
  { path: '/resources', label: 'Resources' },
  { path: '/contact', label: 'Contact Us' },
];

export default async function SeoPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const params = await searchParams;
  const overrides = await readSeoOverridesForAdmin();
  return (
    <>
      <h1 className="text-2xl font-extrabold">SEO</h1>
      <p className="mt-1 text-sm text-ink-muted">Override page titles (≤ 70 characters) and meta descriptions (≤ 170). Empty fields use the built-in defaults. Article SEO is set on each article.</p>
      <div className="mt-6"><Notice params={params} /></div>
      <div className="space-y-3">
        {pages.map((p) => {
          const o = overrides[p.path];
          const d = 'defaults' in p ? p.defaults : undefined;
          return (
            <form key={p.path} action={saveSeoAction} className="grid gap-3 rounded-xl border border-line bg-white p-5 lg:grid-cols-[200px_1fr_1.4fr_auto] lg:items-end">
              <input type="hidden" name="path" value={p.path} />
              <div><p className="font-semibold text-navy-900">{p.label}</p><p className="text-xs text-ink-soft">{p.path}</p></div>
              <div><label className="field-label" htmlFor={`t-${p.path}`}>Title</label><input id={`t-${p.path}`} name="title" maxLength={70} defaultValue={o?.title ?? ''} placeholder={d?.title ?? 'Default title'} className="field" /></div>
              <div><label className="field-label" htmlFor={`d-${p.path}`}>Description</label><input id={`d-${p.path}`} name="description" maxLength={170} defaultValue={o?.description ?? ''} placeholder={d?.description ?? 'Default description'} className="field" /></div>
              <button type="submit" className="btn-primary text-sm">Save</button>
            </form>
          );
        })}
      </div>
    </>
  );
}
