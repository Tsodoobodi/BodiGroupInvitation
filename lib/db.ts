import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export type RsvpStatus = 'yes' | 'no';

export type Guest = {
  id: number;
  full_name: string;
  email: string;
  table_no: string | null;
  rsvp: RsvpStatus | null;
  rsvp_at: string | null;
  opened_at: string | null;
  created_at: string;
};

/** Зочинд харуулах хэсэг (email, id-г client руу явуулахгүй) */
export type PublicGuest = {
  name: string;
  rsvp: RsvpStatus | null;
  tableNo: string | null;
};

let client: NeonQueryFunction<false, false> | null = null;

/** Lazy холболт: build үед DATABASE_URL байхгүй байсан ч алдаа өгөхгүй */
export function db(): NeonQueryFunction<false, false> {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL тохируулаагүй байна');
    client = neon(url);
  }
  return client;
}

export function toPublic(g: Pick<Guest, 'full_name' | 'rsvp' | 'table_no'>): PublicGuest {
  return { name: g.full_name, rsvp: g.rsvp, tableNo: g.table_no };
}

export async function getGuestById(id: number): Promise<Guest | null> {
  const rows = (await db()`
    select id, full_name, email, table_no, rsvp, rsvp_at, opened_at, created_at
    from guests where id = ${id}
  `) as Guest[];
  return rows[0] ?? null;
}

export function normalizeEmail(raw: unknown): string {
  return String(raw ?? '').trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
