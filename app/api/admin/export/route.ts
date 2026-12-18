import { isAdmin } from '@/lib/auth';
import { db, type Guest } from '@/lib/db';

export const runtime = 'nodejs';

const label = (r: Guest['rsvp']) => (r === 'yes' ? 'Ирнэ' : r === 'no' ? 'Ирэхгүй' : 'Хариу өгөөгүй');

function fmt(ts: string | null): string {
  if (!ts) return '';
  return new Date(ts).toLocaleString('sv-SE', { timeZone: 'Asia/Ulaanbaatar' });
}

function csvCell(v: string): string {
  return /[",\n;]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
}

/** Excel-д кирилл зөв харагдахаар BOM-тэй CSV */
export async function GET() {
  if (!(await isAdmin())) return new Response('Unauthorized', { status: 401 });

  const guests = (await db()`
    select id, full_name, email, table_no, rsvp, rsvp_at, opened_at, created_at
    from guests order by rsvp nulls last, full_name
  `) as Guest[];

  const header = ['Нэр', 'Имэйл', 'Ширээ', 'Хариу', 'Хариу өгсөн', 'Урилга нээсэн'];
  const lines = guests.map((g) =>
    [g.full_name, g.email, g.table_no ?? '', label(g.rsvp), fmt(g.rsvp_at), fmt(g.opened_at)]
      .map(csvCell)
      .join(','),
  );
  const csv = '\uFEFF' + [header.join(','), ...lines].join('\r\n');

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="bodi-night-rsvp.csv"',
      'Cache-Control': 'no-store',
    },
  });
}
