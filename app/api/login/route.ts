import { NextResponse } from 'next/server';
import { db, isValidEmail, normalizeEmail, toPublic, type Guest } from '@/lib/db';
import { GUEST_COOKIE, cookieBase, sign } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: unknown };
  const email = normalizeEmail(body.email);

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: 'Имэйл хаягаа зөв оруулна уу.' }, { status: 400 });
  }

  const rows = (await db()`
    update guests
    set opened_at = coalesce(opened_at, now())
    where email = ${email}
    returning id, full_name, table_no, rsvp
  `) as Pick<Guest, 'id' | 'full_name' | 'table_no' | 'rsvp'>[];

  const guest = rows[0];
  if (!guest) {
    return NextResponse.json(
      { error: 'Энэ имэйл урилгын жагсаалтад алга. Зохион байгуулагчтай холбогдоно уу.' },
      { status: 404 },
    );
  }

  const res = NextResponse.json({ guest: toPublic(guest) });
  res.cookies.set(GUEST_COOKIE, sign(String(guest.id)), {
    ...cookieBase,
    maxAge: 60 * 60 * 24 * 60,
  });
  return res;
}
