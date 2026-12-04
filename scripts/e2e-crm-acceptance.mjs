#!/usr/bin/env node
/** End-to-end acceptance test using only a disposable MongoDB replica set and local dev servers. */
import { spawn, execSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
import path from 'node:path';
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { MongoClient } from 'mongodb';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

const WEB_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const argIdx = process.argv.indexOf('--crm');
const CRM_DIR = path.resolve(argIdx > 0 ? process.argv[argIdx + 1] : process.env.CRM_DIR || '../mncfilings-1');
const CRM_PORT = 4128;
const WEB_PORT = 3100;
const CRM = `http://localhost:${CRM_PORT}`;
const WEB = `http://localhost:${WEB_PORT}`;
const PARTNER_API_KEY = `e2e-fop-${randomUUID()}-${randomUUID()}`;
const CRON_SECRET = `cron-${randomUUID()}`;
const CRM_DB = 'mnc_crm_e2e';
const WEB_DB = 'filingsone_web_e2e';
const DIST_DIR = `.next-dev/filingsone-e2e-${process.pid}`;
const serviceSource = readFileSync(path.join(WEB_DIR, 'src/content/crm-services.ts'), 'utf8');
const activeServices = [...serviceSource.matchAll(/\{ id: "([^"]+)", name: "([^"]+)" \}/g)].map((m) => ({ id: m[1], name: m[2] }));
const serviceIds = new Map(activeServices.map((service) => [service.name, service.id]));
const serviceId = (name) => {
  const id = serviceIds.get(name);
  if (!id) throw new Error(`CRM service snapshot is missing ${name}.`);
  return id;
};
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const results = [];
const procs = {};

function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  console.log(`${ok ? '  PASS' : '  FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

function start(name, cwd, port, env) {
  const child = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['next', 'dev', '-p', String(port)], {
    cwd, env: { ...process.env, ...env, NODE_ENV: 'development', NEXT_TELEMETRY_DISABLED: '1' },
    shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'],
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
      const response = await fetch(url, { redirect: 'manual' });
      if (response.status < 500) return;
    } catch { /* server is still starting */ }
    await sleep(1000);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const nowTs = () => new Date().toISOString();
const todayIst = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());

async function seedCrm(client) {
  const db = client.db(CRM_DB);
  const passwordHash = await bcrypt.hash('E2e-password-1', 10);
  const admin = { id: randomUUID(), email: 'admin.e2e@example.test', name: 'E2E Admin' };
  const staff = { id: randomUUID(), staffRowId: randomUUID(), email: 'staff.e2e@example.test', name: 'Priya E2E' };
  for (const user of [admin, staff]) {
    const isAdmin = user === admin;
    await db.collection('auth_users').insertOne({
      _id: user.id, id: user.id, email: user.email, password_hash: passwordHash,
      app_metadata: isAdmin ? { role: 'admin' } : { role: 'staff' }, user_metadata: { full_name: user.name, role: isAdmin ? 'admin' : 'staff' },
      email_confirmed_at: nowTs(), created_at: nowTs(), updated_at: nowTs(), last_sign_in_at: null, banned_until: null,
    });
    await db.collection('user_profiles').insertOne({
      _id: user.id, id: user.id, email: user.email, full_name: user.name, role: isAdmin ? 'admin' : 'staff', staff_name: isAdmin ? null : user.name,
      franchise_id: null, created_at: nowTs(), updated_at: nowTs(),
    });
  }
  await db.collection('staff').insertOne({
    _id: staff.staffRowId, id: staff.staffRowId, name: staff.name, mobile_number: '', email: staff.email, role: 'Sales Executive', status: 'Active',
    joined_date: todayIst(), assigned_leads: 0, converted_leads: 0, user_profile_id: staff.id,
    created_at: nowTs(), updated_at: nowTs(), franchise_id: null, gst_dashboard_access: false,
  });
  await db.collection('services').insertMany(activeServices.map(({ id, name }) => ({
    _id: id, id, service_name: name, status: 'Active', service_category: '', assigned_staff: '', created_at: nowTs(), updated_at: nowTs(),
  })));
  await db.collection('_partner_integrations').insertOne({
    _id: 'filingsone', partner_name: 'FilingsOne', website: 'https://filingsone.com/', enabled: true,
    key_hash: sha256(PARTNER_API_KEY), key_prefix: 'e2e', key_created_at: nowTs(), updated_at: nowTs(),
  });
  return { admin, staff };
}

async function signIn(email) {
  const response = await fetch(`${CRM}/api/auth/sign-in`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: CRM },
    body: JSON.stringify({ email, password: 'E2e-password-1' }),
  });
  const cookie = (response.headers.getSetCookie?.() ?? []).map((value) => value.split(';')[0]).join('; ');
  if (!response.ok || !cookie) throw new Error(`CRM sign-in failed for ${email}: ${response.status} ${await response.text()}`);
  return cookie;
}

const crmGet = (cookie, resource) => fetch(`${CRM}${resource}`, { headers: { cookie } }).then((r) => r.json());
const crmSend = (cookie, method, resource, body) => fetch(`${CRM}${resource}`, {
  method, headers: { cookie, 'Content-Type': 'application/json', Origin: CRM }, body: JSON.stringify(body),
}).then(async (r) => ({ status: r.status, data: await r.json().catch(() => ({})) }));

let ipCounter = 10;
async function submit(fields, { ip, submissionId = randomUUID(), elapsedMs = 6000, website = '' } = {}) {
  const response = await fetch(`${WEB}/api/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: WEB, 'x-forwarded-for': ip ?? `203.0.113.${ipCounter++}` },
    body: JSON.stringify({
      ...fields, submissionId, website, elapsedMs, turnstileToken: '',
      attribution: { sourcePage: '/services/gst-registration-returns', landingPage: '/?utm_source=google', referrer: 'https://www.google.com/', utmSource: 'google', utmMedium: 'cpc', utmCampaign: 'gst-chennai', utmTerm: '', utmContent: '' },
    }),
  });
  return { status: response.status, data: await response.json().catch(() => ({})), submissionId };
}

const enquiry = (overrides = {}) => ({
  formType: 'enquiry', fullName: 'Arun Kumar', mobile: '+91 98765 43210', email: 'Arun.Kumar@example.test', businessName: 'Arun Traders',
  businessType: 'Proprietorship', service: serviceId('GST Registration'), requirement: 'Need GST registration for a new trading business in Chennai.', consent: true, ...overrides,
});

function partnerBody({ submissionId = randomUUID(), service = 'GST Registration', mobile = '9876501234', clientName = 'Partner API Test', ...overrides } = {}) {
  return {
    partner_submission_id: submissionId,
    lead: {
      date: todayIst(), client_name: clientName, mobile_number: mobile, email: '', company_name: '',
      service_required: service, business_type: '', requirement: 'Testing a valid partner submission.',
      lead_source: 'untrusted source', assigned_staff: 'untrusted staff', priority: 'High', status: 'Converted', notes: '', ...overrides,
    },
  };
}

async function partnerRequest(body, { key = PARTNER_API_KEY, idempotencyKey = body.partner_submission_id } = {}) {
  const response = await fetch(`${CRM}/api/integrations/partners/filingsone/leads`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-API-Key': key, 'Idempotency-Key': idempotencyKey }, body: JSON.stringify(body),
  });
  return { status: response.status, data: await response.json().catch(() => ({})) };
}

async function main() {
  console.log(`CRM:     ${CRM_DIR}\nWebsite: ${WEB_DIR}\n`);
  if (!activeServices.length) throw new Error('No CRM service names were found in the FilingsOne service snapshot.');
  const crmTsconfig = path.join(CRM_DIR, 'tsconfig.json');
  const tsconfigBackup = readFileSync(crmTsconfig);
  console.log('Starting disposable in-memory MongoDB replica set…');
  const replicaSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
    instanceOpts: [{ launchTimeout: 60_000 }],
  });
  const uri = replicaSet.getUri();
  const mongo = await MongoClient.connect(uri);
  await seedCrm(mongo);
  const crmDb = mongo.db(CRM_DB);
  const webDb = mongo.db(WEB_DB);
  const crmEnv = { MONGO_MNC_CRM_URI: uri, MONGO_MNC_CRM_DATABASE: CRM_DB, DIST_DIR };
  const webEnv = { MONGO_WEB_URI: uri, MONGO_WEB_DATABASE: WEB_DB, CRM_BASE_URL: CRM, FILINGS_ONE_PARTNER_API_KEY: PARTNER_API_KEY,
    CRON_SECRET, CRM_TIMEOUT_MS: '60000', NEXT_PUBLIC_SITE_URL: WEB };

  try {
    console.log('Starting CRM and FilingsOne local dev servers…');
    start('crm', CRM_DIR, CRM_PORT, crmEnv);
    start('web', WEB_DIR, WEB_PORT, webEnv);
    await Promise.all([waitFor(`${CRM}/api/auth/session`), waitFor(`${WEB}/api/health`)]);
    await fetch(`${CRM}/api/integrations/partners/filingsone/leads`, { method: 'POST', body: '{}' }).catch(() => {});
    await fetch(`${WEB}/api/enquiries`, { method: 'POST', headers: { Origin: WEB }, body: '{}' }).catch(() => {});

    console.log('\nAcceptance checks');
    const first = await submit(enquiry());
    check('Website accepts a valid enquiry', first.status === 200 && first.data.ok === true, `HTTP ${first.status}`);
    const outbox = await webDb.collection('enquiries').findOne({ submissionId: first.submissionId });
    check('Enquiry is saved and marked delivered in the website outbox', outbox?.status === 'delivered' && outbox.crmLeadId === first.data.reference);

    const adminCookie = await signIn('admin.e2e@example.test');
    const adminLeadResponse = await crmGet(adminCookie, `/api/leads?id=${encodeURIComponent(first.data.reference)}`);
    const lead = adminLeadResponse.leads?.[0];
    check('Partner submission appears in the existing CRM Leads API', Boolean(lead), lead?.id ?? 'not found');
    check('Contact and business fields are mapped', lead?.client_name === 'Arun Kumar' && lead?.mobile_number === '9876543210'
      && lead?.email === 'arun.kumar@example.test' && lead?.company_name === 'Arun Traders' && lead?.business_type === 'Proprietorship');
    check('CRM controls source, status, assignment, and priority', lead?.lead_source === 'FilingsOne Partner' && lead?.status === 'New Lead'
      && lead?.assigned_staff === '' && lead?.assigned_staff_id == null && lead?.priority === 'Warm');
    check('Only an active CRM service is stored', lead?.service_required === 'GST Registration');
    check('Requirement and website attribution are preserved', /Need GST registration/.test(lead?.requirement ?? '')
      && /Business type: Proprietorship/.test(lead?.notes ?? '') && /UTM: source=google, medium=cpc, campaign=gst-chennai/.test(lead?.notes ?? '')
      && /Source page: \/services\/gst-registration-returns/.test(lead?.notes ?? ''));
    const { activities = [] } = await crmGet(adminCookie, `/api/leads/activities?lead_id=${encodeURIComponent(lead.id)}`);
    check('CRM records the existing lead_created activity', activities.some((activity) => activity.activity_type === 'lead_created'));

    // Requested service examples: all route through the standard active-service validator.
    for (const [index, service] of ['Private Limited Company', 'LLP Registration', 'One Person Company (OPC)', 'Section 8 Company'].entries()) {
      const result = await submit(enquiry({ fullName: 'Registration Test Client', mobile: String(9876501000 + index),
        service: serviceId(service), businessType: 'Other', requirement: `Please contact me about ${service}.` }));
      const created = result.data.reference && await crmDb.collection('leads').findOne({ id: result.data.reference });
      check(`${service} form selection creates one CRM lead`, result.status === 200 && created?.service_required === service && created?.status === 'New Lead');
    }

    // Lead Management remains the owner of assignment, follow-up and status updates.
    const assignment = await crmSend(adminCookie, 'PATCH', '/api/leads', { ids: [lead.id], patch: {
      assigned_staff: 'Priya E2E', assigned_staff_id: (await crmDb.collection('user_profiles').findOne({ email: 'staff.e2e@example.test' })).id,
      assigned_staff_name: 'Priya E2E',
    } });
    check('CRM Admin can assign the partner lead through the existing workflow', assignment.status === 200);
    const staffCookie = await signIn('staff.e2e@example.test');
    const mine = await crmGet(staffCookie, `/api/leads?mine=${encodeURIComponent('Priya E2E')}`);
    check('Assigned staff sees the partner lead in My Leads', (mine.leads ?? []).some((item) => item.id === lead.id));
    const today = todayIst();
    const followUp = await crmSend(staffCookie, 'POST', '/api/leads/follow-ups', {
      id: `FU-${randomUUID()}`, lead_id: lead.id, follow_up_date: today, follow_up_type: 'Call', notes: 'Called; documents requested.',
      next_follow_up_date: today, created_by: 'Priya E2E',
    });
    const followUps = await crmGet(staffCookie, `/api/leads/follow-ups?next_date=${today}`);
    check('Staff can add a follow-up using the existing CRM workflow', followUp.status === 200 && (followUps.followUps ?? []).some((item) => item.lead_id === lead.id));
    const contacted = await crmSend(staffCookie, 'PATCH', '/api/leads', { ids: [lead.id], patch: { status: 'Contacted' } });
    check('Staff can update partner lead status using the existing CRM workflow', contacted.status === 200 && contacted.data.leads?.[0]?.status === 'Contacted');

    // Website same-form retry and CRM partner API idempotency.
    const siteReplay = await submit(enquiry(), { submissionId: first.submissionId });
    check('Website retry of one submission returns the saved lead reference', siteReplay.status === 200 && siteReplay.data.reference === first.data.reference);
    const directBody = partnerBody({ service: 'GST Registration', mobile: '9876599999' });
    const concurrent = await Promise.all([partnerRequest(directBody), partnerRequest(directBody)]);
    const concurrentIds = concurrent.map((item) => item.data.data?.lead_id);
    check('Concurrent CRM retries create one lead and return the same CRM ID', concurrent.every((item) => [200, 201].includes(item.status))
      && new Set(concurrentIds).size === 1 && (await crmDb.collection('leads').countDocuments({ mobile_number: '9876599999' })) === 1);
    const otherService = await partnerRequest(partnerBody({ service: 'Gst Return', mobile: '9876599999' }));
    check('Same mobile with a different active service creates a separate lead', otherService.status === 201
      && (await crmDb.collection('leads').countDocuments({ mobile_number: '9876599999' })) === 2);

    const invalidKey = await partnerRequest(partnerBody(), { key: 'wrong-api-key' });
    check('CRM rejects an invalid partner API key', invalidKey.status === 401);
    await crmDb.collection('_partner_integrations').updateOne({ _id: 'filingsone' }, { $set: { enabled: false } });
    const disabled = await partnerRequest(partnerBody());
    await crmDb.collection('_partner_integrations').updateOne({ _id: 'filingsone' }, { $set: { enabled: true } });
    check('CRM rejects a disabled partner', disabled.status === 403);
    const unsupported = await partnerRequest(partnerBody({ service: 'Not an active CRM service' }));
    check('CRM rejects an unsupported service', unsupported.status === 422);
    const missingName = await partnerRequest(partnerBody({ clientName: '' }));
    check('CRM rejects a missing mandatory customer name', missingName.status === 400);
    const invalidEmail = await partnerRequest(partnerBody({ overrides: undefined, clientName: 'Email Test', email: 'invalid' }));
    check('CRM rejects a malformed optional email when provided', invalidEmail.status === 422);
    const emptyOptional = await partnerRequest(partnerBody({ service: 'GST Registration', mobile: '9876588888', email: '', company_name: '', business_type: '' }));
    check('CRM accepts empty optional fields', emptyOptional.status === 201);

    const invalidForm = await submit(enquiry({ mobile: '12345', email: 'nope' }));
    check('FilingsOne form validation rejects invalid mobile and email', invalidForm.status === 422 && invalidForm.data.fieldErrors?.mobile && invalidForm.data.fieldErrors?.email);
    const bot = await submit(enquiry({ mobile: '9123456780' }), { website: 'http://spam.example' });
    const fast = await submit(enquiry({ mobile: '9123456781' }), { elapsedMs: 300 });
    check('Honeypot and instant submissions are rejected', bot.status === 400 && fast.status === 400);

    console.log('\nSimulating a temporary CRM outage');
    stop('crm');
    await sleep(1500);
    const queued = await submit(enquiry({ fullName: 'Lakshmi R', mobile: '9445566778', email: 'lakshmi@example.test',
      service: serviceId('E-Filing (Private Limited)'), requirement: 'Pending annual filings for two years.' }));
    const queuedDoc = await webDb.collection('enquiries').findOne({ submissionId: queued.submissionId });
    check('Website confirms only after the outage submission is durably queued', queued.status === 200 && queued.data.ok === true && queuedDoc?.status === 'pending');
    const unauthorizedCron = await fetch(`${WEB}/api/cron/deliver-leads`, { method: 'POST' });
    const cronWhileDown = await fetch(`${WEB}/api/cron/deliver-leads`, { method: 'POST', headers: { Authorization: `Bearer ${CRON_SECRET}` } });
    await webDb.collection('enquiries').updateOne({ submissionId: queued.submissionId }, { $set: { nextAttemptAt: new Date() } });
    await fetch(`${WEB}/api/cron/deliver-leads`, { method: 'POST', headers: { Authorization: `Bearer ${CRON_SECRET}` } });
    const pendingAgain = await webDb.collection('enquiries').findOne({ submissionId: queued.submissionId });
    check('Retry worker is protected and backs off while CRM is down', unauthorizedCron.status === 401 && cronWhileDown.ok
      && pendingAgain?.status === 'pending' && pendingAgain.attempts >= 2 && pendingAgain.nextAttemptAt > new Date());

    start('crm', CRM_DIR, CRM_PORT, crmEnv);
    await waitFor(`${CRM}/api/auth/session`);
    await webDb.collection('enquiries').updateOne({ submissionId: queued.submissionId }, { $set: { nextAttemptAt: new Date() } });
    const cron = await fetch(`${WEB}/api/cron/deliver-leads`, { method: 'POST', headers: { Authorization: `Bearer ${CRON_SECRET}` } }).then((r) => r.json());
    const delivered = await webDb.collection('enquiries').findOne({ submissionId: queued.submissionId });
    const recovered = await crmDb.collection('leads').find({ mobile_number: '9445566778' }).toArray();
    check('Queued submission is delivered once after CRM recovery', delivered?.status === 'delivered' && recovered.length === 1
      && recovered[0].status === 'New Lead' && Boolean(delivered.crmLeadId), `processed=${cron.processed}, delivered=${cron.delivered}`);
    await webDb.collection('enquiries').updateOne({ submissionId: queued.submissionId }, { $set: { status: 'pending', nextAttemptAt: new Date() } });
    await fetch(`${WEB}/api/cron/deliver-leads`, { method: 'POST', headers: { Authorization: `Bearer ${CRON_SECRET}` } });
    const replayCount = await crmDb.collection('leads').countDocuments({ mobile_number: '9445566778' });
    const replayDoc = await webDb.collection('enquiries').findOne({ submissionId: queued.submissionId });
    check('Forced outbox redelivery uses the same idempotency key', replayCount === 1 && replayDoc?.crmDuplicate === true);
  } finally {
    stop('web');
    stop('crm');
    await mongo.close();
    await replicaSet.stop();
    writeFileSync(crmTsconfig, tsconfigBackup);
    rmSync(path.join(CRM_DIR, DIST_DIR), { recursive: true, force: true });
  }

  const failed = results.filter((result) => !result.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
  process.exit(failed.length ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  for (const name of Object.keys(procs)) stop(name);
  process.exit(1);
});
