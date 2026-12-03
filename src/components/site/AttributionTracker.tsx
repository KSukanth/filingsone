'use client';

import { useEffect } from 'react';

const KEY = 'f1_attribution';

export interface StoredAttribution {
  landingPage: string;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
}

/** First-touch attribution for the browser session: landing page, external referrer and UTM parameters. */
export function AttributionTracker() {
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const hasUtm = ['utm_source', 'utm_medium', 'utm_campaign'].some((k) => params.get(k));
      if (sessionStorage.getItem(KEY) && !hasUtm) return;
      const ref = document.referrer && !document.referrer.startsWith(window.location.origin) ? document.referrer : '';
      const data: StoredAttribution = {
        landingPage: window.location.pathname + window.location.search,
        referrer: ref.slice(0, 500),
        utmSource: params.get('utm_source') ?? '',
        utmMedium: params.get('utm_medium') ?? '',
        utmCampaign: params.get('utm_campaign') ?? '',
        utmTerm: params.get('utm_term') ?? '',
        utmContent: params.get('utm_content') ?? '',
      };
      sessionStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      // storage unavailable (private mode) — forms fall back to the current page
    }
  }, []);
  return null;
}

export function readAttribution() {
  let stored: Partial<StoredAttribution> = {};
  try {
    stored = JSON.parse(sessionStorage.getItem(KEY) || '{}');
  } catch {
    stored = {};
  }
  const cut = (v: string | undefined, n: number) => (v ?? '').slice(0, n);
  return {
    sourcePage: cut(window.location.pathname + window.location.search, 500),
    landingPage: cut(stored.landingPage || window.location.pathname, 500),
    referrer: cut(stored.referrer, 500),
    utmSource: cut(stored.utmSource, 150),
    utmMedium: cut(stored.utmMedium, 150),
    utmCampaign: cut(stored.utmCampaign, 150),
    utmTerm: cut(stored.utmTerm, 150),
    utmContent: cut(stored.utmContent, 150),
  };
}
