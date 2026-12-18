import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { db, toPublic, type Guest } from '@/lib/db';
import { GUEST_COOKIE, verify } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const store = await cookies();
  const id = Number(verify(store.get(GUEST_COOKIE)?.value));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: 'Дахин нэвтэрнэ үү.' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { status?: unknown };
  const status = body.status;
  if (status !== 'yes' && status !== 'no') {
    return NextResponse.json({ error: 'Хариу буруу байна.' }, { status: 400 });
  }

  const rows = (await db()`
    update guests
    set rsvp = ${status}, rsvp_at = now()
    where id = ${id}
    returning full_name, table_no, rsvp
  `) as Pick<Guest, 'full_name' | 'table_no' | 'rsvp'>[];

  if (!rows[0]) return NextResponse.json({ error: 'Зочин олдсонгүй.' }, { status: 404 });
  return NextResponse.json({ guest: toPublic(rows[0]) });
}
