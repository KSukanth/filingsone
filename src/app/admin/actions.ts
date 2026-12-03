'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { endAdminSession, isAdminConfigured, requireAdmin, startAdminSession, verifyCredentials } from '@/lib/admin/auth';
import { rateLimit, hashIp } from '@/lib/security';
import {
  ARTICLES_TAG, adminDeleteArticle, adminDeleteCategory, adminGetArticle, adminSaveArticle, adminSaveCategory, adminSetStatus, slugify,
} from '@/lib/cms/articles';
import { deleteImage, saveImage } from '@/lib/cms/media';
import { SETTINGS_TAG, saveSettings } from '@/lib/cms/settings';
import { SEO_TAG, saveSeoOverride } from '@/lib/cms/seo';
import { SERVICES_TAG, saveServiceOverride } from '@/lib/cms/service-content';
import { requeue } from '@/lib/leads/outbox';
import { services } from '@/content/services';
import { normalizeIndianMobile } from '@/lib/leads/schema';
import { logEvent } from '@/lib/log';

const str = (fd: FormData, key: string) => String(fd.get(key) ?? '').trim();
const back = (path: string, params: Record<string, string>) => redirect(`${path}?${new URLSearchParams(params).toString()}`);

// ----------------------------------------------------------------- session

export async function loginAction(formData: FormData) {
  if (!isAdminConfigured()) back('/admin/login', { error: 'Admin access is not configured on this server.' });
  const h = await headers();
  const ip = h.get('x-nf-client-connection-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const limit = await rateLimit(`admin-login:${hashIp(ip)}`, 8, 900);
  if (!limit.allowed) back('/admin/login', { error: 'Too many attempts. Please try again in 15 minutes.' });
  const ok = await verifyCredentials(str(formData, 'email'), String(formData.get('password') ?? ''));
  if (!ok) {
    logEvent('warn', 'admin.login_failed');
    back('/admin/login', { error: 'Incorrect email or password.' });
  }
  await startAdminSession();
  logEvent('info', 'admin.login');
  redirect('/admin');
}

export async function logoutAction() {
  await endAdminSession();
  redirect('/admin/login');
}

// ----------------------------------------------------------------- articles

const articleSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters.').max(160),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug may contain lowercase letters, numbers and hyphens only.').max(90),
  excerpt: z.string().min(20, 'Excerpt must be at least 20 characters.').max(300),
  body: z.string().min(50, 'Article body is too short.').max(60000),
  categorySlug: z.string().min(1, 'Choose a category.'),
  featuredImageAlt: z.string().max(200),
  seoTitle: z.string().max(70, 'SEO title should be 70 characters or fewer.'),
  seoDescription: z.string().max(170, 'SEO description should be 170 characters or fewer.'),
  reviewedBy: z.string().max(120),
  status: z.enum(['draft', 'published']),
});

export async function saveArticleAction(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id') || null;
  const editPath = `/admin/articles/${id ?? 'new'}`;
  const raw = {
    title: str(formData, 'title'),
    slug: str(formData, 'slug') || slugify(str(formData, 'title')),
    excerpt: str(formData, 'excerpt'),
    body: String(formData.get('body') ?? ''),
    categorySlug: str(formData, 'categorySlug'),
    featuredImageAlt: str(formData, 'featuredImageAlt'),
    seoTitle: str(formData, 'seoTitle'),
    seoDescription: str(formData, 'seoDescription'),
    reviewedBy: str(formData, 'reviewedBy'),
    status: str(formData, 'status') === 'published' ? 'published' : 'draft',
  };
  const parsed = articleSchema.safeParse(raw);
  if (!parsed.success) back(editPath, { error: parsed.error.issues[0].message });
  const data = parsed.data!;
  if (data.status === 'published' && !data.reviewedBy) {
    back(editPath, { error: 'Regulatory content must be reviewed before publication. Enter the reviewer’s name to publish.' });
  }

  const existing = id ? await adminGetArticle(id) : null;
  let featuredImageId = existing?.featuredImageId ?? null;
  const file = formData.get('featuredImage');
  if (file instanceof File && file.size > 0) {
    try {
      const newId = await saveImage(file);
      if (featuredImageId) await deleteImage(featuredImageId);
      featuredImageId = newId;
    } catch (error) {
      back(editPath, { error: (error as Error).message });
    }
  } else if (formData.get('removeImage') === 'on' && featuredImageId) {
    await deleteImage(featuredImageId);
    featuredImageId = null;
  }
  if (featuredImageId && !data.featuredImageAlt) back(editPath, { error: 'Add alt text describing the featured image.' });

  let savedId: string;
  try {
    savedId = await adminSaveArticle(id, { ...data, featuredImageId });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) back(editPath, { error: 'Another article already uses this slug.' });
    throw error;
  }
  revalidateTag(ARTICLES_TAG);
  revalidatePath('/sitemap.xml');
  back(`/admin/articles/${savedId!}`, { saved: '1' });
}

export async function setArticleStatusAction(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id');
  try {
    await adminSetStatus(id, str(formData, 'status') === 'published' ? 'published' : 'draft');
  } catch (error) {
    back('/admin/articles', { error: (error as Error).message });
  }
  revalidateTag(ARTICLES_TAG);
  back('/admin/articles', { saved: '1' });
}

export async function deleteArticleAction(formData: FormData) {
  await requireAdmin();
  const id = str(formData, 'id');
  const article = await adminGetArticle(id);
  if (article?.featuredImageId) await deleteImage(article.featuredImageId);
  await adminDeleteArticle(id);
  revalidateTag(ARTICLES_TAG);
  back('/admin/articles', { deleted: '1' });
}

// ----------------------------------------------------------------- categories

export async function saveCategoryAction(formData: FormData) {
  await requireAdmin();
  const name = str(formData, 'name');
  const slug = str(formData, 'slug') || slugify(name);
  const description = str(formData, 'description');
  const order = Number(str(formData, 'order') || '99');
  if (name.length < 2 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || description.length > 300 || !Number.isFinite(order)) {
    back('/admin/categories', { error: 'Enter a name, a valid slug and a description under 300 characters.' });
  }
  await adminSaveCategory({ name, slug, description, order }, str(formData, 'originalSlug') || null);
  revalidateTag(ARTICLES_TAG);
  back('/admin/categories', { saved: '1' });
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  try {
    await adminDeleteCategory(str(formData, 'slug'));
  } catch (error) {
    back('/admin/categories', { error: (error as Error).message });
  }
  revalidateTag(ARTICLES_TAG);
  back('/admin/categories', { deleted: '1' });
}

// ----------------------------------------------------------------- services, SEO, settings

export async function saveServiceAction(formData: FormData) {
  await requireAdmin();
  const slug = str(formData, 'slug');
  if (!services.some((s) => s.slug === slug)) back('/admin/services', { error: 'Unknown service.' });
  const lines = (key: string) => str(formData, key).split('\n').map((l) => l.trim()).filter(Boolean);
  const summary = str(formData, 'summary');
  const highlights = lines('highlights');
  const intro = str(formData, 'intro').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (summary.length > 240 || highlights.length > 5 || intro.join('').length > 4000) {
    back('/admin/services', { error: 'Summary ≤ 240 characters, at most 5 highlights, introduction ≤ 4000 characters.', open: slug });
  }
  await saveServiceOverride({ slug, summary, highlights, intro });
  revalidateTag(SERVICES_TAG);
  back('/admin/services', { saved: '1', open: slug });
}

export async function saveSeoAction(formData: FormData) {
  await requireAdmin();
  const path = str(formData, 'path');
  const title = str(formData, 'title');
  const description = str(formData, 'description');
  if (!path.startsWith('/') || title.length > 70 || description.length > 170) {
    back('/admin/seo', { error: 'Titles must be ≤ 70 characters and descriptions ≤ 170 characters.' });
  }
  await saveSeoOverride({ path, title: title || undefined, description: description || undefined });
  revalidateTag(SEO_TAG);
  back('/admin/seo', { saved: '1' });
}

export async function saveSettingsAction(formData: FormData) {
  await requireAdmin();
  const phone = normalizeIndianMobile(str(formData, 'phone'));
  const whatsapp = normalizeIndianMobile(str(formData, 'whatsapp'));
  const email = str(formData, 'email');
  const altRaw = str(formData, 'altPhone');
  const altPhone = altRaw ? normalizeIndianMobile(altRaw) : null;
  if (altRaw && !altPhone) back('/admin/settings', { error: 'Enter a valid 10-digit second phone number, or leave it empty.' });
  if (!phone || !whatsapp) back('/admin/settings', { error: 'Enter valid 10-digit Indian phone and WhatsApp numbers.' });
  if (!z.string().email().safeParse(email).success) back('/admin/settings', { error: 'Enter a valid email address.' });
  const offices = [0, 1, 2]
    .map((i) => ({
      label: str(formData, `office${i}Label`),
      lines: str(formData, `office${i}Lines`).split('\n').map((l) => l.trim()).filter(Boolean),
      mapQuery: str(formData, `office${i}Map`),
    }))
    .filter((o) => o.label && o.lines.length);
  const url = (k: string) => {
    const v = str(formData, k);
    return v && /^https:\/\/[^\s]+$/.test(v) ? v : undefined;
  };
  const fmt = (n: string) => `+91 ${n.slice(0, 5)} ${n.slice(5)}`;
  await saveSettings({
    phoneDisplay: fmt(phone!),
    phoneE164: `91${phone}`,
    whatsappE164: `91${whatsapp}`,
    // Empty strings (not undefined) so clearing the field also clears a saved number.
    altPhoneDisplay: altPhone ? fmt(altPhone) : '',
    altPhoneE164: altPhone ? `91${altPhone}` : '',
    email,
    offices: offices.map((o) => ({ ...o, mapQuery: o.mapQuery || o.lines.join(', ') })),
    businessHours: str(formData, 'businessHours').slice(0, 200),
    social: { linkedin: url('linkedin'), facebook: url('facebook'), instagram: url('instagram'), x: url('x'), youtube: url('youtube') },
  });
  revalidateTag(SETTINGS_TAG);
  back('/admin/settings', { saved: '1' });
}

// ----------------------------------------------------------------- lead delivery

export async function requeueLeadAction(formData: FormData) {
  await requireAdmin();
  const ok = await requeue(str(formData, 'submissionId'));
  back('/admin/leads', ok ? { saved: '1' } : { error: 'This enquiry cannot be re-queued.' });
}
