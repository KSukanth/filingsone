import 'server-only';
import { unstable_cache } from 'next/cache';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { services, type Service } from '@/content/services';

/**
 * Editable service copy (Admin → Services). Code in src/content/services.ts holds the defaults;
 * overrides replace the card summary, the page introduction and the visible highlights.
 * The service name and slug stay in code because they drive URLs and the CRM service value.
 */

export const SERVICES_TAG = 'services';

export interface ServiceOverride {
  slug: string;
  summary?: string;
  intro?: string[];
  highlights?: string[];
}

async function readOverrides(): Promise<Record<string, ServiceOverride>> {
  if (!isDatabaseConfigured()) return {};
  try {
    const rows = await (await getDb()).collection<ServiceOverride>('service_content').find({}, { projection: { _id: 0 } }).toArray();
    return Object.fromEntries(rows.map((r) => [r.slug, r]));
  } catch {
    return {};
  }
}

const cachedOverrides = unstable_cache(readOverrides, ['service-overrides'], { tags: [SERVICES_TAG], revalidate: 300 });

function apply(service: Service, o?: ServiceOverride): Service {
  if (!o) return service;
  return {
    ...service,
    summary: o.summary?.trim() || service.summary,
    intro: o.intro?.filter(Boolean).length ? o.intro.filter(Boolean) : service.intro,
    highlights: o.highlights?.filter(Boolean).length ? o.highlights.filter(Boolean).slice(0, 5) : service.highlights,
  };
}

export async function getServices(): Promise<Service[]> {
  const overrides = await cachedOverrides();
  return services.map((s) => apply(s, overrides[s.slug]));
}

export async function getServiceContent(slug: string): Promise<Service | undefined> {
  const base = services.find((s) => s.slug === slug);
  if (!base) return undefined;
  return apply(base, (await cachedOverrides())[slug]);
}

export const readServiceOverridesForAdmin = readOverrides;

export async function saveServiceOverride(o: ServiceOverride): Promise<void> {
  await (await getDb()).collection<ServiceOverride>('service_content').updateOne({ slug: o.slug }, { $set: o }, { upsert: true });
}
