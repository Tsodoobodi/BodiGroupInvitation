import { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/auth';
import { db, isValidEmail, normalizeEmail, type Guest } from '@/lib/db';

export const runtime = 'nodejs';

const unauthorized = () => NextResponse.json({ error: 'Admin эрх шаардлагатай.' }, { status: 401 });

async function listGuests(): Promise<Guest[]> {
  return (await db()`
    select id, full_name, email, table_no, rsvp, rsvp_at, opened_at, created_at
    from guests
    order by full_name asc
  `) as Guest[];
}

/** Бүх зочдын жагсаалт */
export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  return NextResponse.json({ guests: await listGuests() });
}

type IncomingRow = { name?: unknown; email?: unknown; table?: unknown };

/** Олноор нэмэх / шинэчлэх (имэйлээр давхардлыг шалгана) */
export async function POST(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as { rows?: IncomingRow[] };
  const rows = Array.isArray(body.rows) ? body.rows : [];

  const errors: string[] = [];
  let saved = 0;

  for (const [i, r] of rows.entries()) {
    const name = String(r.name ?? '').trim();
    const email = normalizeEmail(r.email);
    const table = String(r.table ?? '').trim() || null;
    if (!name || !isValidEmail(email)) {
      errors.push(`${i + 1}-р мөр: нэр эсвэл имэйл буруу`);
      continue;
    }
    await db()`
      insert into guests (full_name, email, table_no)
      values (${name}, ${email}, ${table})
      on conflict (email) do update
        set full_name = excluded.full_name,
            table_no  = coalesce(excluded.table_no, guests.table_no)
    `;
    saved++;
  }

  return NextResponse.json({ saved, errors, guests: await listGuests() });
}

/** Нэг зочны мэдээлэл засах (нэр, ширээ, RSVP-г гараар тэмдэглэх) */
export async function PATCH(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const body = (await req.json().catch(() => ({}))) as {
    id?: unknown;
    rsvp?: unknown;
    table?: unknown;
  };
  const id = Number(body.id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'id буруу' }, { status: 400 });

  if (body.rsvp !== undefined) {
    const rsvp = body.rsvp === 'yes' || body.rsvp === 'no' ? body.rsvp : null;
    await db()`
      update guests
      set rsvp = ${rsvp}, rsvp_at = ${rsvp ? new Date().toISOString() : null}
      where id = ${id}
    `;
  }
  if (body.table !== undefined) {
    const table = String(body.table ?? '').trim() || null;
    await db()`update guests set table_no = ${table} where id = ${id}`;
  }
  return NextResponse.json({ guests: await listGuests() });
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const id = Number(new URL(req.url).searchParams.get('id'));
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'id буруу' }, { status: 400 });
  await db()`delete from guests where id = ${id}`;
  return NextResponse.json({ guests: await listGuests() });
}
