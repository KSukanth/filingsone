/**
 * Netlify scheduled function: drains the lead outbox every 5 minutes by calling the website's
 * protected retry endpoint. Uses the URL and CRON_SECRET from the site's environment.
 * (On other hosts, call POST /api/cron/deliver-leads with the same bearer token from any scheduler.)
 */
export default async () => {
  const site = (process.env.URL || process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
  const res = await fetch(`${site}/api/cron/deliver-leads`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.CRON_SECRET ?? ''}` },
  });
  console.log('deliver-leads', res.status, await res.text());
  return new Response(null, { status: res.ok ? 200 : 500 });
};

export const config = { schedule: '*/5 * * * *' };
