import { services } from '@/content/services';
import { readServiceOverridesForAdmin } from '@/lib/cms/service-content';
import { saveServiceAction } from '../../actions';
import { Notice } from '../../Notice';

export const metadata = { title: 'Service content' };

export default async function ServicesAdminPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const params = await searchParams;
  const overrides = await readServiceOverridesForAdmin();
  return (
    <>
      <h1 className="text-2xl font-extrabold">Service content</h1>
      <p className="mt-1 text-sm text-ink-muted">Edit the card summary, highlights and page introduction. Leave a field empty to use the default copy. Names and URLs are fixed because the CRM uses them.</p>
      <div className="mt-6"><Notice params={params} /></div>
      <div className="space-y-3">
        {services.map((s) => {
          const o = overrides[s.slug];
          return (
            <details key={s.slug} open={params.open === s.slug} className="rounded-xl border border-line bg-white">
              <summary className="cursor-pointer px-5 py-4 font-semibold text-navy-900">{s.number}. {s.name} {o && <span className="ml-2 rounded-full bg-navy-50 px-2 py-0.5 text-xs text-navy-800">customised</span>}</summary>
              <form action={saveServiceAction} className="space-y-4 border-t border-line p-5">
                <input type="hidden" name="slug" value={s.slug} />
                <div><label className="field-label" htmlFor={`sum-${s.slug}`}>Card summary</label><textarea id={`sum-${s.slug}`} name="summary" rows={2} maxLength={240} defaultValue={o?.summary ?? ''} placeholder={s.summary} className="field" /></div>
                <div><label className="field-label" htmlFor={`hl-${s.slug}`}>Highlights (one per line, up to 5)</label><textarea id={`hl-${s.slug}`} name="highlights" rows={5} defaultValue={(o?.highlights ?? []).join('\n')} placeholder={s.highlights.join('\n')} className="field" /></div>
                <div><label className="field-label" htmlFor={`in-${s.slug}`}>Page introduction (blank line between paragraphs)</label><textarea id={`in-${s.slug}`} name="intro" rows={6} defaultValue={(o?.intro ?? []).join('\n\n')} placeholder={s.intro.join('\n\n')} className="field" /></div>
                <button type="submit" className="btn-primary text-sm">Save {s.shortName}</button>
              </form>
            </details>
          );
        })}
      </div>
    </>
  );
}
