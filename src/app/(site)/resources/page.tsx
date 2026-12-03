import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Newspaper, Ship } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { Reveal } from '@/components/ui/Reveal';
import { categoryTopics, getCategories, getPublishedArticles } from '@/lib/cms/articles';
import { pageMetadata } from '@/lib/cms/seo';

export const revalidate = 300;

export function generateMetadata() {
  return pageMetadata({
    path: '/resources',
    title: 'Resources | Business Guides, Tax & Compliance Updates',
    description: 'Guides on starting and structuring a business in India, tax and compliance updates, and import–export documentation basics from FilingsOne.',
  });
}

const categoryIcons: Record<string, typeof BookOpen> = { 'business-guides': BookOpen, 'tax-compliance-updates': Newspaper, 'import-export-guides': Ship };
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

export default async function ResourcesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [categories, articles] = await Promise.all([getCategories(), getPublishedArticles()]);
  const active = categories.find((c) => c.slug === category)?.slug ?? null;
  const shown = active ? articles.filter((a) => a.categorySlug === active) : articles;
  const nameOf = (slug: string) => categories.find((c) => c.slug === slug)?.name ?? 'Resources';

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Resources', href: '/resources' }]}
        eyebrow="Resources"
        title={<>Guides &amp; Updates for <span className="text-brand-orange">Growing Businesses</span></>}
        description="Practical, reviewed information on registration, taxation and compliance. Every article is reviewed before publication."
      />

      <section className="section bg-white">
        <div className="container">
          <nav aria-label="Resource categories" className="flex flex-wrap gap-2">
            <Link href="/resources" aria-current={!active ? 'page' : undefined} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${!active ? 'bg-navy-900 text-white' : 'border border-line text-navy-900 hover:bg-surface'}`}>All</Link>
            {categories.map((c) => (
              <Link key={c.slug} href={`/resources?category=${c.slug}`} aria-current={active === c.slug ? 'page' : undefined} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${active === c.slug ? 'bg-navy-900 text-white' : 'border border-line text-navy-900 hover:bg-surface'}`}>
                {c.name}
              </Link>
            ))}
          </nav>

          {shown.length > 0 && (
            <ul className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {shown.map((a, i) => (
                <Reveal as="li" key={a.slug} delay={(i % 3) * 0.05}>
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all hover:-translate-y-1 hover:shadow-lift">
                    <div className="relative aspect-[16/9] bg-navy-50">
                      {a.featuredImageId ? (
                        <Image src={`/api/media/${a.featuredImageId}`} alt={a.featuredImageAlt || ''} fill sizes="(min-width:1024px) 380px, 100vw" className="object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-900 to-navy-700">
                          <Image src="/images/filingsone-logo.png" alt="" width={2140} height={459} className="h-8 w-auto rounded bg-white/95 px-2 py-1" sizes="160px" />
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-orange-ink">{nameOf(a.categorySlug)}</p>
                      <h2 className="mt-3 text-lg font-bold leading-snug">
                        <Link href={`/resources/${a.slug}`} className="after:absolute after:inset-0">{a.title}</Link>
                      </h2>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">{a.excerpt}</p>
                      <p className="mt-auto pt-5 text-xs text-ink-soft">{a.publishedAt ? dateFmt.format(new Date(a.publishedAt)) : ''}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </ul>
          )}

          {/* Topic directory: always shown, so visitors can ask about topics not yet published. */}
          <div className="mt-16 grid gap-6 lg:grid-cols-3">
            {categories.filter((c) => !active || c.slug === active).map((c) => {
              const I = categoryIcons[c.slug] ?? BookOpen;
              const topics = categoryTopics[c.slug] ?? [];
              return (
                <section key={c.slug} aria-labelledby={`cat-${c.slug}`} className="rounded-2xl border border-line bg-surface p-7">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-navy-800 shadow-soft"><I className="h-5 w-5" aria-hidden="true" /></span>
                  <h2 id={`cat-${c.slug}`} className="mt-5 text-xl font-bold">{c.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{c.description}</p>
                  {topics.length > 0 && (
                    <ul className="mt-5 space-y-2 border-t border-line pt-5">
                      {topics.map((t) => {
                        const article = articles.find((a) => a.title.toLowerCase() === t.toLowerCase());
                        return (
                          <li key={t} className="flex items-start gap-2 text-sm">
                            <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-brand-orange" aria-hidden="true" />
                            {article ? <Link href={`/resources/${article.slug}`} className="font-medium text-navy-900 underline-offset-2 hover:underline">{t}</Link> : <span className="text-ink">{t}</span>}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl bg-navy-900 p-8 text-white md:flex-row md:items-center md:p-10">
            <div>
              <h2 className="text-2xl font-bold text-white">Have a question about your business?</h2>
              <p className="mt-2 text-white/75">Requirements vary from business to business. Speak with our team for guidance specific to you.</p>
            </div>
            <Link href="/contact#enquiry" className="btn-accent shrink-0">Talk to an Expert <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
