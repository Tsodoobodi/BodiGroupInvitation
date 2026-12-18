import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, cookieBase, safeEqual, sign } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { password?: unknown };
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return NextResponse.json({ error: 'ADMIN_PASSWORD тохируулаагүй байна.' }, { status: 500 });
  }
  if (!safeEqual(String(body.password ?? ''), expected)) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: 'Нууц үг буруу байна.' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, sign('admin'), { ...cookieBase, maxAge: 60 * 60 * 12 });
  return res;
}
