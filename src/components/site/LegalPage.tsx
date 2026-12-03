import { PageHero } from './PageHero';

export interface LegalSection { heading: string; body: (string | string[])[] }

/** Shared layout for Privacy Policy, Terms & Conditions and Disclaimer. */
export function LegalPage({ title, path, updated, intro, sections }: { title: string; path: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <>
      <PageHero crumbs={[{ label: title, href: path }]} eyebrow="Legal" title={title} description={`Last updated: ${updated}`} />
      <section className="bg-white py-16 md:py-20">
        <div className="container max-w-3xl">
          <p className="text-lg leading-relaxed text-navy-900">{intro}</p>
          {sections.map((s, i) => (
            <div key={s.heading} className="mt-10">
              <h2 className="text-xl font-extrabold md:text-2xl">{i + 1}. {s.heading}</h2>
              <div className="mt-3 space-y-3 text-[0.9875rem] leading-relaxed text-ink">
                {s.body.map((b, j) =>
                  Array.isArray(b) ? (
                    <ul key={j} className="list-disc space-y-1.5 pl-5 marker:text-brand-orange">{b.map((li) => <li key={li}>{li}</li>)}</ul>
                  ) : (
                    <p key={j}>{b}</p>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
