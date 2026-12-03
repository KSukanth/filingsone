import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { adminGetArticle, adminListCategories } from '@/lib/cms/articles';
import { saveArticleAction } from '../../../actions';
import { Notice } from '../../../Notice';

export const metadata = { title: 'Edit article' };

export default async function EditArticlePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  const { id } = await params;
  const query = await searchParams;
  const isNew = id === 'new';
  const [article, categories] = await Promise.all([isNew ? null : adminGetArticle(id), adminListCategories()]);
  if (!isNew && !article) notFound();
  return (
    <>
      <Link href="/admin/articles" className="link-arrow"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Articles</Link>
      <h1 className="mt-4 text-2xl font-extrabold">{isNew ? 'New article' : 'Edit article'}</h1>
      {article?.status === 'published' && <a href={`/resources/${article.slug}`} target="_blank" className="mt-1 inline-block text-sm text-navy-800 underline">View on website</a>}
      <div className="mt-6"><Notice params={query} /></div>
      <form action={saveArticleAction} className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <input type="hidden" name="id" value={isNew ? '' : id} />
        <div className="space-y-5 rounded-xl border border-line bg-white p-6">
          <div><label htmlFor="title" className="field-label">Title</label><input id="title" name="title" required maxLength={160} defaultValue={article?.title} className="field" /></div>
          <div><label htmlFor="slug" className="field-label">URL slug</label><input id="slug" name="slug" maxLength={90} defaultValue={article?.slug} placeholder="generated from the title if left empty" className="field" /></div>
          <div><label htmlFor="excerpt" className="field-label">Excerpt</label><textarea id="excerpt" name="excerpt" required rows={2} maxLength={300} defaultValue={article?.excerpt} className="field" /></div>
          <div>
            <label htmlFor="body" className="field-label">Body (Markdown)</label>
            <textarea id="body" name="body" required rows={22} defaultValue={article?.body} className="field font-mono text-sm" />
            <p className="mt-1.5 text-xs text-ink-soft">Use ## for headings, - for lists, **bold**, [link text](https://…).</p>
          </div>
        </div>
        <div className="space-y-5">
          <div className="space-y-4 rounded-xl border border-line bg-white p-5">
            <div>
              <label htmlFor="status" className="field-label">Status</label>
              <select id="status" name="status" defaultValue={article?.status ?? 'draft'} className="field"><option value="draft">Draft</option><option value="published">Published</option></select>
            </div>
            <div>
              <label htmlFor="reviewedBy" className="field-label">Reviewed by</label>
              <input id="reviewedBy" name="reviewedBy" maxLength={120} defaultValue={article?.reviewedBy} placeholder="Required to publish" className="field" />
              <p className="mt-1 text-xs text-ink-soft">Name of the person who verified the regulatory content.</p>
            </div>
            <div>
              <label htmlFor="categorySlug" className="field-label">Category</label>
              <select id="categorySlug" name="categorySlug" required defaultValue={article?.categorySlug ?? categories[0]?.slug} className="field">
                {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <button type="submit" className="btn-primary w-full">Save article</button>
          </div>
          <div className="space-y-4 rounded-xl border border-line bg-white p-5">
            <p className="field-label !mb-0">Featured image</p>
            {article?.featuredImageId && (
              <>
                <div className="relative aspect-[16/9] overflow-hidden rounded-lg"><Image src={`/api/media/${article.featuredImageId}`} alt={article.featuredImageAlt} fill sizes="300px" className="object-cover" /></div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="removeImage" /> Remove image</label>
              </>
            )}
            <input name="featuredImage" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-navy-900 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white" />
            <p className="text-xs text-ink-soft">JPEG, PNG or WebP, up to 4 MB. Recommended 1600×900.</p>
            <div><label htmlFor="featuredImageAlt" className="field-label">Image alt text</label><input id="featuredImageAlt" name="featuredImageAlt" maxLength={200} defaultValue={article?.featuredImageAlt} className="field" /></div>
          </div>
          <div className="space-y-4 rounded-xl border border-line bg-white p-5">
            <p className="field-label !mb-0">SEO</p>
            <div><label htmlFor="seoTitle" className="field-label">SEO title</label><input id="seoTitle" name="seoTitle" maxLength={70} defaultValue={article?.seoTitle} placeholder="Defaults to the title" className="field" /></div>
            <div><label htmlFor="seoDescription" className="field-label">Meta description</label><textarea id="seoDescription" name="seoDescription" rows={3} maxLength={170} defaultValue={article?.seoDescription} placeholder="Defaults to the excerpt" className="field" /></div>
          </div>
        </div>
      </form>
    </>
  );
}
