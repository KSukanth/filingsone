import { readSettingsForAdmin } from '@/lib/cms/settings';
import { saveSettingsAction } from '../../actions';
import { Notice } from '../../Notice';

export const metadata = { title: 'Contact settings' };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const params = await searchParams;
  const s = await readSettingsForAdmin();
  const offices = [0, 1, 2].map((i) => s.offices[i] ?? { label: '', lines: [], mapQuery: '' });
  return (
    <>
      <h1 className="text-2xl font-extrabold">Contact settings</h1>
      <p className="mt-1 text-sm text-ink-muted">Used in the header, footer, contact page, WhatsApp links and structured data.</p>
      <div className="mt-6"><Notice params={params} /></div>
      <form action={saveSettingsAction} className="space-y-6">
        <div className="grid gap-4 rounded-xl border border-line bg-white p-5 md:grid-cols-3">
          <div><label className="field-label" htmlFor="phone">Phone (10 digits)</label><input id="phone" name="phone" required defaultValue={s.phoneE164.replace(/^91/, '')} className="field" /></div>
          <div><label className="field-label" htmlFor="whatsapp">WhatsApp (10 digits)</label><input id="whatsapp" name="whatsapp" required defaultValue={s.whatsappE164.replace(/^91/, '')} className="field" /></div>
          <div><label className="field-label" htmlFor="altPhone">Second phone (optional)</label><input id="altPhone" name="altPhone" defaultValue={s.altPhoneE164?.replace(/^91/, '') ?? ''} placeholder="Leave empty to hide" className="field" /></div>
          <div className="md:col-span-2"><label className="field-label" htmlFor="email">Email</label><input id="email" name="email" type="email" required defaultValue={s.email} className="field" /></div>
          <div className="md:col-span-3"><label className="field-label" htmlFor="businessHours">Business hours</label><input id="businessHours" name="businessHours" maxLength={200} defaultValue={s.businessHours} placeholder="Hidden on the website while empty" className="field" /></div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {offices.map((o, i) => (
            <fieldset key={i} className="space-y-3 rounded-xl border border-line bg-white p-5">
              <legend className="px-1 text-sm font-bold">Office {i + 1}</legend>
              <div><label className="field-label" htmlFor={`ol${i}`}>Label</label><input id={`ol${i}`} name={`office${i}Label`} defaultValue={o.label} className="field" /></div>
              <div><label className="field-label" htmlFor={`oa${i}`}>Address (one line per row)</label><textarea id={`oa${i}`} name={`office${i}Lines`} rows={3} defaultValue={o.lines.join('\n')} className="field" /></div>
              <div><label className="field-label" htmlFor={`om${i}`}>Map search text</label><input id={`om${i}`} name={`office${i}Map`} defaultValue={o.mapQuery} className="field" /></div>
            </fieldset>
          ))}
        </div>
        <fieldset className="grid gap-4 rounded-xl border border-line bg-white p-5 md:grid-cols-3">
          <legend className="px-1 text-sm font-bold">Social links (https:// only; empty links are hidden)</legend>
          {(['linkedin', 'facebook', 'instagram', 'x', 'youtube'] as const).map((k) => (
            <div key={k}><label className="field-label capitalize" htmlFor={k}>{k === 'x' ? 'X (Twitter)' : k}</label><input id={k} name={k} type="url" defaultValue={s.social[k] ?? ''} className="field" /></div>
          ))}
        </fieldset>
        <button type="submit" className="btn-primary">Save settings</button>
      </form>
    </>
  );
}
