#!/usr/bin/env node
/** Triggers the lead retry worker once. Usage: SITE_URL=https://… CRON_SECRET=… npm run leads:deliver */
const site = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
const res = await fetch(`${site}/api/cron/deliver-leads`, { method: 'POST', headers: { Authorization: `Bearer ${process.env.CRON_SECRET ?? ''}` } });
console.log(res.status, await res.text());
process.exit(res.ok ? 0 : 1);
