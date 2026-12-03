import 'server-only';
import { createHmac, timingSafeEqual, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/**
 * Website admin authentication (content management only — leads are managed in the CRM).
 *
 *   ADMIN_EMAIL            the admin login email
 *   ADMIN_PASSWORD_HASH    bcrypt hash (generate with `npm run admin:hash`)
 *   ADMIN_SESSION_SECRET   ≥ 32 random characters, signs the session cookie
 *
 * Session: HttpOnly, Secure, SameSite=Strict cookie holding `<payload>.<hmac>`, valid 8 hours.
 */

const COOKIE = 'f1_admin';
const MAX_AGE_SECONDS = 8 * 60 * 60;

export function isAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD_HASH && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32);
}

function sign(value: string): string {
  return createHmac('sha256', process.env.ADMIN_SESSION_SECRET!).update(value).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function verifyCredentials(email: string, password: string): Promise<boolean> {
  if (!isAdminConfigured()) return false;
  const emailOk = safeEqual(email.trim().toLowerCase(), process.env.ADMIN_EMAIL!.trim().toLowerCase());
  // Always run bcrypt so response time does not reveal whether the email matched.
  const passwordOk = await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH!);
  return emailOk && passwordOk;
}

export async function startAdminSession(): Promise<void> {
  const payload = Buffer.from(JSON.stringify({ sub: process.env.ADMIN_EMAIL, exp: Date.now() + MAX_AGE_SECONDS * 1000, n: randomBytes(8).toString('hex') })).toString('base64url');
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function endAdminSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  if (!isAdminConfigured()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [payload, signature] = value.split('.');
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { sub?: string; exp?: number };
    return data.sub === process.env.ADMIN_EMAIL && typeof data.exp === 'number' && data.exp > Date.now();
  } catch {
    return false;
  }
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect('/admin/login');
}
