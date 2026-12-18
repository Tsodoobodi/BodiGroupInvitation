import crypto from 'crypto';

export const GUEST_COOKIE = 'bn_guest';
export const ADMIN_COOKIE = 'bn_admin';

function secret(): string {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error('SESSION_SECRET (16+ тэмдэгт) тохируулаагүй байна');
  return s;
}

/** value.signature хэлбэрийн гарын үсэгтэй token */
export function sign(value: string): string {
  const mac = crypto.createHmac('sha256', secret()).update(value).digest('base64url');
  return `${value}.${mac}`;
}

/** Гарын үсэг зөв бол анхны value-г буцаана, буруу бол null */
export function verify(token: string | undefined | null): string | null {
  if (!token) return null;
  const i = token.lastIndexOf('.');
  if (i < 1) return null;
  const value = token.slice(0, i);
  let expected: string;
  try {
    expected = sign(value);
  } catch {
    return null;
  }
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return value;
}

export function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export const cookieBase = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/',
  secure: process.env.NODE_ENV === 'production',
};
