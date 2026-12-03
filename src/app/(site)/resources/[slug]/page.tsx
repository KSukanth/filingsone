import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Clock } from 'lucide-react';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { JsonLd } from '@/components/site/JsonLd';
import { LeadSection } from '@/components/home/LeadSection';
import { getCategories, getPublishedArticle } from '@/lib/cms/articles';
import { readingTime, renderMarkdown } from '@/lib/cms/markdown';
import { getSettings } from '@/lib/cms/settings';
import { pageMetadata } from '@/lib/cms/seo';
import { site } from '@/config/site';

export const revalidate = 300;

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getPublishedArticle(slug);
  if (!a) return { title: 'Article not found', robots: { index: false } };
  return pageMetadata({
    path: `/resources/${slug}`,
    title: a.seoTitle || a.title,
    description: a.seoDescription || a.excerpt,
    type: 'article',
    image: a.featuredImageId ? `/api/media/${a.featuredImageId}` : undefined,
    publishedTime: a.publishedAt ? new Date(a.publishedAt).toISOString() : undefined,
    modifiedTime: new Date(a.updatedAt).toISOString(),
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [article, categories, settings] = await Promise.all([getPublishedArticle(slug), getCategories(), getSettings()]);
  if (!article) notFound();
  const category = categories.find((c) => c.slug === article.categorySlug);
  const html = renderMarkdown(article.body);
  const published = article.publishedAt ? new Date(article.publishedAt) : null;
  const updated = new Date(article.updatedAt);

  return (
    <>
      <article>
        <header className="border-b border-line bg-surface">
          <div className="container max-w-4xl py-14 md:py-20">
            <Breadcrumbs items={[{ label: 'Resources', href: '/resources' }, { label: article.title, href: `/resources/${article.slug}` }]} />
            {category && <Link href={`/resources?category=${category.slug}`} className="eyebrow mt-8">{category.name}</Link>}
            <h1 className="mt-4 text-balance text-4xl font-extrabold leading-[1.12] md:text-5xl">{article.title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-ink-muted">{article.excerpt}</p>
            <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted">
              {published && <time dateTime={published.toISOString()}>Published {dateFmt.format(published)}</time>}
              {published && updated.getTime() - published.getTime() > 86_400_000 && <time dateTime={updated.toISOString()}>Updated {dateFmt.format(updated)}</time>}
              <span className="inline-flex items-center gap-1"><Clock className="h-4 w-4" aria-hidden="true" /> {readingTime(article.body)} min read</span>
            </p>
          </div>
        </header>
        {article.featuredImageId && (
          <div className="container max-w-4xl">
            <div className="relative -mb-2 mt-10 aspect-[16/8] overflow-hidden rounded-2xl">
              <Image src={`/api/media/${article.featuredImageId}`} alt={article.featuredImageAlt || ''} fill priority sizes="(min-width: 1024px) 900px, 100vw" className="object-cover" />
            </div>
          </div>
        )}
        <div className="container max-w-3xl py-14">
          <div
            className="prose prose-lg max-w-none prose-headings:font-heading prose-headings:font-extrabold prose-headings:text-navy-900 prose-p:text-ink prose-a:text-navy-800 prose-a:decoration-brand-orange prose-a:underline-offset-2 prose-strong:text-navy-900 prose-li:text-ink prose-li:marker:text-brand-orange"
            dangerouslySetInnerHTML={{ __html: html }}
          />
          <aside className="mt-12 rounded-xl border border-line bg-surface p-5 text-sm leading-relaxed text-ink-muted">
            This article provides general information only and is not professional advice. Rules and procedures change, and their application depends on your circumstances — please consult our team before acting on it.
          </aside>
          <Link href="/resources" className="link-arrow mt-10"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Resources</Link>
        </div>
      </article>
      <LeadSection settings={settings} />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.seoDescription || article.excerpt,
          datePublished: published?.toISOString(),
          dateModified: updated.toISOString(),
          mainEntityOfPage: `${site.url}/resources/${article.slug}`,
          image: article.featuredImageId ? `${site.url}/api/media/${article.featuredImageId}` : `${site.url}/images/og-default.jpg`,
          author: { '@type': 'Organization', name: site.name },
          publisher: { '@type': 'Organization', name: site.name, logo: { '@type': 'ImageObject', url: `${site.url}${site.logo}` } },
        }}
      />
    </>
  );
}
