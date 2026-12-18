import { NextResponse } from 'next/server';
import { getCurrentGuest } from '@/lib/auth';
import { toPublic } from '@/lib/db';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Одоогийн зочны хамгийн сүүлийн мэдээлэл (ширээ, хариу) — admin дээр өөрчлөгдсөн бол шууд тусна */
export async function GET() {
  const guest = await getCurrentGuest();
  if (!guest) {
    return NextResponse.json({ error: 'Нэвтрээгүй байна.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  }
  return NextResponse.json({ guest: toPublic(guest) }, { headers: { 'Cache-Control': 'no-store' } });
}