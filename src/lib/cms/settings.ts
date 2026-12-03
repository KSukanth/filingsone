import 'server-only';
import { unstable_cache } from 'next/cache';
import { defaultSettings, type SiteSettings } from '@/config/site';
import { getDb, isDatabaseConfigured } from '@/lib/db';
import { logEvent } from '@/lib/log';

/** Contact details / hours / social links: config defaults, overridden by Admin → Settings. */

export const SETTINGS_TAG = 'settings';

async function readSettings(): Promise<SiteSettings> {
  if (!isDatabaseConfigured()) return defaultSettings;
  try {
    const doc = await (await getDb()).collection<{ _id: string } & Partial<SiteSettings>>('settings').findOne({ _id: 'site' });
    if (!doc) return defaultSettings;
    const { _id, ...stored } = doc;
    void _id;
    return {
      ...defaultSettings,
      ...Object.fromEntries(Object.entries(stored).filter(([, v]) => v !== undefined && v !== null)),
      offices: stored.offices?.length ? stored.offices : defaultSettings.offices,
      social: { ...defaultSettings.social, ...(stored.social ?? {}) },
    };
  } catch (error) {
    logEvent('warn', 'settings.read_failed', { message: (error as Error).message });
    return defaultSettings;
  }
}

export const getSettings = unstable_cache(readSettings, ['site-settings'], { tags: [SETTINGS_TAG], revalidate: 300 });

export async function saveSettings(settings: SiteSettings): Promise<void> {
  await (await getDb()).collection<{ _id: string }>('settings').updateOne(
    { _id: 'site' },
    { $set: { ...settings, updatedAt: new Date() } },
    { upsert: true },
  );
}

/** Uncached read for the admin form. */
export const readSettingsForAdmin = readSettings;
