import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

/**
 * Email one-time-code (second factor) for the admin login.
 *
 * State is kept in signed, httpOnly cookies — never in the database — so turning
 * 2FA on needs no schema change and never touches live data:
 *   • admin_otp   — the pending challenge (hashed code + expiry + attempts), ~10 min
 *   • admin_2fa   — "this browser already passed 2FA for <email>", ~7 days
 *
 * Both are signed with a key derived from SUPABASE_SERVICE_ROLE_KEY (already a
 * server-only secret), so there is no extra env var to set and no risk of the
 * owner being locked out because one was forgotten.
 */

export const OTP_COOKIE = 'admin_otp';
export const TRUSTED_COOKIE = 'admin_2fa';

export const CODE_TTL_MS = 10 * 60 * 1000; // code valid for 10 minutes
export const TRUSTED_TTL_MS = 7 * 24 * 60 * 60 * 1000; // remember device 7 days
export const MAX_ATTEMPTS = 5; // wrong-code tries before the code is burned

function signingKey(): Buffer {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set');
  return createHmac('sha256', secret).update('admin-otp-v1').digest();
}

function b64url(buf: Buffer | string): string {
  return Buffer.from(buf).toString('base64url');
}

/**
 * What a signed cookie is for. It is part of the signature, so a pending-code cookie
 * can't be renamed and passed off as a trusted-browser one.
 */
type Purpose = 'otp' | 'trusted';

function mac(purpose: Purpose, body: string): Buffer {
  return createHmac('sha256', signingKey()).update(`${purpose}.${body}`).digest();
}

/** `<base64url(json)>.<base64url(hmac)>` */
export function sign(purpose: Purpose, payload: Record<string, unknown>): string {
  const body = b64url(JSON.stringify(payload));
  return `${body}.${b64url(mac(purpose, body))}`;
}

/** Returns null if tampered, malformed or signed for another purpose. */
export function verify<T = Record<string, unknown>>(
  purpose: Purpose,
  token: string | undefined | null,
): T | null {
  if (!token || !token.includes('.')) return null;
  const [body, signature] = token.split('.');
  if (!body || !signature) return null;
  const expected = mac(purpose, body);
  let given: Buffer;
  try {
    given = Buffer.from(signature, 'base64url');
  } catch {
    return null;
  }
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as T;
  } catch {
    return null;
  }
}

/** A 6-digit code, uniformly random, zero-padded. */
export function generateCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

/** Hash a code so the plaintext is never stored, bound to the email it was sent for. */
export function hashCode(email: string, code: string): string {
  return createHmac('sha256', signingKey())
    .update(`${email.trim().toLowerCase()}:${code}`)
    .digest('base64url');
}

export function codesMatch(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export type OtpState = { email: string; hash: string; exp: number; attempts: number };
export type TrustedState = { email: string; exp: number };

/** True when this browser's trusted-device cookie still vouches for `email`. */
export function isTrusted(cookieValue: string | undefined, email: string): boolean {
  const state = verify<TrustedState>('trusted', cookieValue);
  if (!state) return false;
  if (state.exp < Date.now()) return false;
  return state.email.trim().toLowerCase() === email.trim().toLowerCase();
}

export function cookieOptions(maxAgeMs: number) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: Math.floor(maxAgeMs / 1000),
  };
}
