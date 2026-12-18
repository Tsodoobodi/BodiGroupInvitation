import { NextResponse } from 'next/server';
import { GUEST_COOKIE, cookieBase } from '@/lib/session';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(GUEST_COOKIE, '', { ...cookieBase, maxAge: 0 });
  return res;
}
