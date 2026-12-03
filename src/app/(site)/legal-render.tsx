import { LegalPage, type LegalSection } from '@/components/site/LegalPage';
import { getSettings } from '@/lib/cms/settings';
import { legalUpdated } from '@/content/legal';

/** Renders a legal document with contact tokens filled from site settings. */
export async function renderLegal(title: string, path: string, doc: { intro: string; sections: LegalSection[] }) {
  const s = await getSettings();
  const fill = (t: string) =>
    t.replaceAll('{email}', s.email).replaceAll('{phone}', s.phoneDisplay).replaceAll('{address}', s.offices[0] ? s.offices[0].lines.join(', ') : 'our Chennai office');
  const sections = doc.sections.map((sec) => ({ ...sec, body: sec.body.map((b) => (Array.isArray(b) ? b.map(fill) : fill(b))) }));
  return <LegalPage title={title} path={path} updated={legalUpdated} intro={fill(doc.intro)} sections={sections} />;
}
