#!/usr/bin/env node
/**
 * End-to-end CRM acceptance test (local, disposable data).
 *
 *   npm run test:e2e-crm -- --crm "D:/MNC_CRM/mncfilings-1"
 *
 * Starts an in-memory MongoDB replica set, seeds a CRM admin and one Active staff member, then runs
 * the REAL MNC Filings CRM (next dev) and this website (next dev) against it and verifies:
 *   1. an enquiry submitted on the website is accepted
 *   2. the lead exists in the CRM (read through the CRM's own /api/leads as a signed-in admin)
 *   3. contact details  4. service category  5. lead source "Website Enquiry"  6. status "New Lead"
 *   7. staff assignment (the staff member sees it under "my leads")
 *   8. follow-up functionality (staff adds a follow-up and changes status through the CRM API)
 *   9. retry behaviour: CRM stopped → enquiry queued → CRM restarted → cron delivers exactly one lead
 * plus idempotency, signature rejection, validation, spam and rate-limit checks.
 *
 * Nothing touches a real database. The CRM build output goes to .next-dev/e2e (git-ignored there).
 */
import { spawn, execSync } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import path from 'node:path';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { MongoClient } from 'mongodb';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

const WEB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argIdx = process.argv.indexOf('--crm');
const CRM_DIR = path.resolve(argIdx > 0 ? process.argv[argIdx + 1] : process.env.CRM_DIR || '../MNC_CRM/mncfilings-1');
const CRM_PORT = 4128;
const WEB_PORT = 3100;
const CRM = `http://localhost:${CRM_PORT}`;
const WEB = `http://localhost:${WEB_PORT}`;
const SECRET = 'e2e-' + randomUUID() + randomUUID();
const CRON_SECRET = 'cron-' + randomUUID();
const CRM_DB = 'mnc_crm_e2e';
const WEB_DB = 'filingsone_web_e2e';

const results = [];
function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? '  PASS' : '  FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const procs = {};
function start(name, cwd, port, env) {
  const child = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['next', 'dev', '-p', String(port)], {
    cwd, env: { ...process.env, ...env, NODE_ENV: 'development', NEXT_TELEMETRY_DISABLED: '1' }, shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (d) => process.env.E2E_VERBOSE && process.stdout.write(`[${name}] ${d}`));
  child.stderr.on('data', (d) => process.env.E2E_VERBOSE && process.stderr.write(`[${name}] ${d}`));
  procs[name] = child;
  return child;
}
function stop(name) {
  const child = procs[name];
  if (!child) return;
  try {
    if (process.platform === 'win32') execSync(`taskkill /pid ${child.pid} /T /F`, { stdio: 'ignore' });
    else child.kill('SIGTERM');
  } catch { /* already exited */ }
  delete procs[name];
}
async function waitFor(url, timeoutMs = 240_000) {
  const until = Date.now() + timeoutMs;
  while (Date.now() < until) {
    try {
      const r = await fetch(url, { redirect: 'manual' });
      if (r.status < 500) return;
    } catch { /* not up yet */ }
    await sleep(1000);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const nowTs = () => new Date().toISOString().replace(/Z$/, '000Z');

async function seedCrm(client) {
  const db = client.db(CRM_DB);
  const hash = await bcrypt.hash('E2e-password-1', 10);
  const admin = { id: randomUUID(), email: 'admin.e2e@example.test', name: 'E2E Admin' };
  const staff = { id: randomUUID(), staffRowId: randomUUID(), email: 'staff.e2e@example.test', name: 'Priya E2E' };
  for (const u of [admin, staff]) {
    const isAdmin = u === admin;
    await db.collection('auth_users').insertOne({
      _id: u.id, id: u.id, email: u.email, password_hash: hash,
      app_metadata: isAdmin ? { role: 'admin' } : { role: 'staff' }, user_metadata: { full_name: u.name, role: isAdmin ? 'admin' : 'staff' },
      email_confirmed_at: nowTs(), created_at: nowTs(), updated_at: nowTs(), last_sign_in_at: null, banned_until: null,
    });
    await db.collection('user_profiles').insertOne({
      _id: u.id, id: u.id, email: u.email, full_name: u.name, role: isAdmin ? 'admin' : 'staff', staff_name: isAdmin ? null : u.name,
      franchise_id: null, created_at: nowTs(), updated_at: nowTs(),
    });
  }
  await db.collection('staff').insertOne({
    _id: staff.staffRowId, id: staff.staffRowId, name: staff.name, mobile_number: '', email: staff.email, role: 'Sales Executive', status: 'Active',
    joined_date: new Date().toISOString().slice(0, 10), assigned_leads: 0, converted_leads: 0, user_profile_id: staff.id,
    created_at: nowTs(), updated_at: nowTs(), franchise_id: null, gst_dashboard_access: false,
  });
  return { admin, staff };
}

async function signIn(email) {
  const r = await fetch(`${CRM}/api/auth/sign-in`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: CRM }, body: JSON.stringify({ email, password: 'E2e-password-1' }) });
  const cookie = (r.headers.getSetCookie?.() ?? []).map((c) => c.split(';')[0]).join('; ');
  if (!r.ok || !cookie) throw new Error(`CRM sign-in failed for ${email}: ${r.status} ${await r.text()}`);
  return cookie;
}
const crmGet = (cookie, p) => fetch(`${CRM}${p}`, { headers: { cookie } }).then((r) => r.json());
const crmSend = (cookie, method, p, body) =>
  fetch(`${CRM}${p}`, { method, headers: { cookie, 'Content-Type': 'application/json', Origin: CRM }, body: JSON.stringify(body) }).then(async (r) => ({ status: r.status, data: await r.json().catch(() => ({})) }));

let ipCounter = 10;
async function submit(fields, { ip, submissionId = randomUUID(), elapsedMs = 6000, website = '' } = {}) {
  const r = await fetch(`${WEB}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: WEB, 'x-forwarded-for': ip ?? `203.0.113.${ipCounter++}` },
    body: JSON.stringify({
      ...fields, submissionId, website, elapsedMs, turnstileToken: '',
      attribution: { sourcePage: '/services/gst-registration-returns', landingPage: '/?utm_source=google', referrer: 'https://www.google.com/', utmSource: 'google', utmMedium: 'cpc', utmCampaign: 'gst-chennai', utmTerm: '', utmContent: '' },
    }),
  });
  return { status: r.status, data: await r.json().catch(() => ({})), submissionId };
}

const enquiry = (o = {}) => ({
  formType: 'enquiry', fullName: 'Arun Kumar', mobile: '+91 98765 43210', email: 'Arun.Kumar@example.test', businessName: 'Arun Traders',
  businessType: 'Proprietorship', service: 'gst-registration-returns', requirement: 'Need GST registration for a new trading business in Chennai.', consent: true, ...o,
});

async function main() {
  console.log(`CRM:     ${CRM_DIR}\nWebsite: ${WEB_DIR}\n`);
  // `next dev` rewrites tsconfig.json for a custom distDir: keep a copy and restore it afterwards.
  const crmTsconfig = path.join(CRM_DIR, 'tsconfig.json');
  const tsconfigBackup = readFileSync(crmTsconfig);
  console.log('Starting in-memory MongoDB replica set…');
  const repl = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
  const uri = repl.getUri();
  const mongo = await MongoClient.connect(uri);
  const { staff } = await seedCrm(mongo);
  const crmDb = mongo.db(CRM_DB);
  const webDb = mongo.db(WEB_DB);

  const crmEnv = { MONGO_MNC_CRM_URI: uri, MONGO_MNC_CRM_DATABASE: CRM_DB, WEBSITE_LEAD_WEBHOOK_SECRET: SECRET, WEBSITE_LEAD_ASSIGNED_STAFF_ID: staff.id, DIST_DIR: '.next-dev/e2e' };
  const webEnv = { MONGO_WEB_URI: uri, MONGO_WEB_DATABASE: WEB_DB, CRM_BASE_URL: CRM, CRM_WEBSITE_LEAD_SECRET: SECRET, CRON_SECRET, CRM_TIMEOUT_MS: '60000', NEXT_PUBLIC_SITE_URL: WEB };

  try {
    console.log('Starting CRM and website (first compile can take a minute)…');
    start('crm', CRM_DIR, CRM_PORT, crmEnv);
    start('web', WEB_DIR, WEB_PORT, webEnv);
    await Promise.all([waitFor(`${CRM}/api/auth/session`), waitFor(`${WEB}/api/health`)]);
    // Warm up the routes so compile time does not count against request timeouts.
    await fetch(`${CRM}/api/integrations/website-leads`, { method: 'POST', body: '{}' }).catch(() => {});
    await fetch(`${WEB}/api/enquiries`, { method: 'POST', headers: { Origin: WEB }, body: '{}' }).catch(() => {});
    console.log('\nAcceptance checks');

    // 1. Submit an enquiry
    const first = await submit(enquiry());
    check('1. Website accepts a valid enquiry', first.status === 200 && first.data.ok === true, `HTTP ${first.status}, reference ${first.data.reference}`);
    const leadId = first.data.reference;
    const outbox = await webDb.collection('enquiries').findOne({ submissionId: first.submissionId });
    check('   Enquiry recorded as delivered in the website outbox', outbox?.status === 'delivered', `status=${outbox?.status}`);

    // 2–6 through the CRM's own API as admin
    const adminCookie = await signIn('admin.e2e@example.test');
    const { leads = [] } = await crmGet(adminCookie, `/api/leads?id=${encodeURIComponent(leadId)}`);
    const lead = leads[0];
    check('2. Lead appears in the CRM (GET /api/leads as admin)', Boolean(lead), lead ? lead.id : 'not found');
    check('3. Contact details', lead?.client_name === 'Arun Kumar' && lead?.mobile_number === '9876543210' && lead?.email === 'arun.kumar@example.test' && lead?.company_name === 'Arun Traders',
      `${lead?.client_name} / ${lead?.mobile_number} / ${lead?.email} / ${lead?.company_name}`);
    check('4. Service category', lead?.service_required === 'GST Registration & Returns', lead?.service_required);
    check('5. Lead source = Website', lead?.lead_source === 'Website Enquiry', lead?.lead_source);
    check('6. Lead status = New', lead?.status === 'New Lead', lead?.status);
    check('   Notes carry business type, requirement and attribution', /Business type: Proprietorship/.test(lead?.notes ?? '') && /UTM: source=google, medium=cpc, campaign=gst-chennai/.test(lead?.notes ?? '') && /Source page: \/services\/gst-registration-returns/.test(lead?.notes ?? ''));
    const { activities = [] } = await crmGet(adminCookie, `/api/leads/activities?lead_id=${encodeURIComponent(leadId)}`);
    const created = activities.find((a) => a.activity_type === 'lead_created');
    check('   "lead_created" activity with structured metadata', Boolean(created) && created.metadata?.utm_campaign === 'gst-chennai' && created.metadata?.form_type === 'enquiry', created?.description);

    // 7. Staff assignment
    check('7. Staff assignment applied', lead?.assigned_staff === staff.name && lead?.assigned_staff_id === staff.id, `${lead?.assigned_staff} (${lead?.assigned_staff_id})`);
    const staffCookie = await signIn('staff.e2e@example.test');
    const mine = await crmGet(staffCookie, `/api/leads?mine=${encodeURIComponent(staff.name)}`);
    check('   Assigned staff member sees the lead in "my leads"', (mine.leads ?? []).some((l) => l.id === leadId));

    // 8. Follow-up functionality (as the assigned staff member)
    const today = new Date().toISOString().slice(0, 10);
    const fu = await crmSend(staffCookie, 'POST', '/api/leads/follow-ups', {
      id: `FU-${randomUUID()}`, lead_id: leadId, follow_up_date: today, follow_up_type: 'Call', notes: 'Called; documents requested.', next_follow_up_date: today, created_by: staff.name,
    });
    const fus = await crmGet(staffCookie, `/api/leads/follow-ups?next_date=${today}`);
    check('8. Staff can add a follow-up to the website lead', fu.status === 200 && (fus.followUps ?? []).some((f) => f.lead_id === leadId), `HTTP ${fu.status}`);
    const st = await crmSend(staffCookie, 'PATCH', '/api/leads', { ids: [leadId], patch: { status: 'Contacted' } });
    check('   Staff can move the lead to "Contacted"', st.status === 200 && st.data.leads?.[0]?.status === 'Contacted', `HTTP ${st.status}`);

    // Idempotency
    const again = await submit(enquiry(), { submissionId: first.submissionId });
    const sameRequest = await submit(enquiry());
    const count = await crmDb.collection('leads').countDocuments({ mobile_number: '9876543210' });
    check('   Same submission re-sent (double click / retry) creates no second lead', again.status === 200 && again.data.reference === leadId);
    check('   Identical re-submission within 10 minutes is de-duplicated', sameRequest.status === 200 && sameRequest.data.reference === leadId && count === 1, `CRM leads for this mobile: ${count}`);

    // CRM endpoint security
    const payload = JSON.stringify({ lead_id: leadId });
    const ts = Math.floor(Date.now() / 1000);
    const bad = await fetch(`${CRM}/api/integrations/website-leads`, { method: 'POST', headers: { 'X-FilingsOne-Timestamp': String(ts), 'X-FilingsOne-Signature': 'sha256=' + '0'.repeat(64) }, body: payload });
    check('   CRM rejects an unsigned / wrongly signed request', bad.status === 401, `HTTP ${bad.status}`);
    const old = ts - 3600;
    const replay = await fetch(`${CRM}/api/integrations/website-leads`, { method: 'POST', headers: { 'X-FilingsOne-Timestamp': String(old), 'X-FilingsOne-Signature': 'sha256=' + createHmac('sha256', SECRET).update(`${old}.${payload}`).digest('hex') }, body: payload });
    check('   CRM rejects a stale (replayed) signature', replay.status === 401, `HTTP ${replay.status}`);

    // Validation and spam
    const invalid = await submit(enquiry({ mobile: '12345', email: 'nope' }));
    check('   Invalid phone and email are rejected with field errors', invalid.status === 422 && invalid.data.fieldErrors?.mobile && invalid.data.fieldErrors?.email, JSON.stringify(invalid.data.fieldErrors));
    const bot = await submit(enquiry({ mobile: '9123456780' }), { website: 'http://spam.example' });
    const fast = await submit(enquiry({ mobile: '9123456781' }), { elapsedMs: 300 });
    check('   Honeypot and instant submissions are rejected (no lead created)', bot.status === 400 && fast.status === 400 && (await crmDb.collection('leads').countDocuments({ mobile_number: { $in: ['9123456780', '9123456781'] } })) === 0);
    const statuses = [];
    for (let i = 0; i < 6; i++) statuses.push((await submit(enquiry({ mobile: `98000000${10 + i}`, requirement: `Rate limit probe number ${i} for testing.` }), { ip: '198.51.100.77' })).status);
    check('   Rate limit: 6th submission in a minute from one IP gets 429', statuses[5] === 429 && statuses.slice(0, 5).every((s) => s === 200), statuses.join(','));

    // Callback form
    const cb = await submit({ formType: 'callback', fullName: 'Meena S', mobile: '9840012345', service: 'company-registration', consent: true });
    const cbLead = cb.data.reference && await crmDb.collection('leads').findOne({ id: cb.data.reference });
    check('   Callback request creates a CRM lead', cb.status === 200 && cbLead?.service_required === 'Business & Company Registration' && cbLead?.lead_source === 'Website Enquiry');

    // 9. Retry after a simulated CRM failure
    console.log('\nSimulating CRM outage…');
    stop('crm');
    await sleep(1500);
    const queued = await submit(enquiry({ fullName: 'Lakshmi R', mobile: '9445566778', email: 'lakshmi@example.test', service: 'roc-mca-esi-epf', requirement: 'Pending ROC annual filings for two years.' }));
    const queuedDoc = await webDb.collection('enquiries').findOne({ submissionId: queued.submissionId });
    check('9. During the outage the visitor still gets success (enquiry safely queued)', queued.status === 200 && queued.data.ok === true && queuedDoc?.status === 'pending', `status=${queuedDoc?.status}, error=${queuedDoc?.lastError}`);
    const cronDown = await fetch(`${WEB}/api/cron/deliver-leads`, { method: 'POST', headers: { Authorization: `Bearer ${CRON_SECRET}` } });
    await webDb.collection('enquiries').updateOne({ submissionId: queued.submissionId }, { $set: { nextAttemptAt: new Date() } });
    await fetch(`${WEB}/api/cron/deliver-leads`, { method: 'POST', headers: { Authorization: `Bearer ${CRON_SECRET}` } });
    const stillPending = await webDb.collection('enquiries').findOne({ submissionId: queued.submissionId });
    check('   Retries while the CRM is down keep the enquiry queued with backoff', cronDown.ok && stillPending?.status === 'pending' && stillPending.attempts >= 2 && stillPending.nextAttemptAt > new Date(), `attempts=${stillPending?.attempts}`);

    console.log('Restarting CRM…');
    start('crm', CRM_DIR, CRM_PORT, crmEnv);
    await waitFor(`${CRM}/api/auth/session`);
    await fetch(`${CRM}/api/integrations/website-leads`, { method: 'POST', body: '{}' }).catch(() => {});
    // Fast-forward the backoff instead of waiting minutes.
    await webDb.collection('enquiries').updateOne({ submissionId: queued.submissionId }, { $set: { nextAttemptAt: new Date() } });
    const unauth = await fetch(`${WEB}/api/cron/deliver-leads`, { method: 'POST' });
    const cron = await fetch(`${WEB}/api/cron/deliver-leads`, { method: 'POST', headers: { Authorization: `Bearer ${CRON_SECRET}` } }).then((r) => r.json());
    const deliveredDoc = await webDb.collection('enquiries').findOne({ submissionId: queued.submissionId });
    const recovered = await crmDb.collection('leads').find({ mobile_number: '9445566778' }).toArray();
    check('   Cron endpoint requires its secret', unauth.status === 401);
    check('   After recovery the queued enquiry is delivered', deliveredDoc?.status === 'delivered' && recovered.length === 1 && recovered[0].status === 'New Lead', `cron=${JSON.stringify(cron)}`);
    await webDb.collection('enquiries').updateOne({ submissionId: queued.submissionId }, { $set: { status: 'pending', nextAttemptAt: new Date() } });
    await fetch(`${WEB}/api/cron/deliver-leads`, { method: 'POST', headers: { Authorization: `Bearer ${CRON_SECRET}` } });
    const afterRedelivery = await crmDb.collection('leads').countDocuments({ mobile_number: '9445566778' });
    const redeliveredDoc = await webDb.collection('enquiries').findOne({ submissionId: queued.submissionId });
    check('   Forced re-delivery of the same enquiry creates no duplicate lead', afterRedelivery === 1 && redeliveredDoc?.crmDuplicate === true, `CRM leads=${afterRedelivery}`);
  } finally {
    stop('web');
    stop('crm');
    await mongo.close();
    await repl.stop();
    writeFileSync(crmTsconfig, tsconfigBackup);
    rmSync(path.join(CRM_DIR, '.next-dev', 'e2e'), { recursive: true, force: true });
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  for (const name of Object.keys(procs)) stop(name);
  process.exit(1);
});
