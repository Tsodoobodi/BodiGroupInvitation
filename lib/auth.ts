import { cookies } from 'next/headers';
import { getGuestById, type Guest } from './db';
import { ADMIN_COOKIE, GUEST_COOKIE, verify } from './session';

/** Server component / route handler-т одоогийн зочныг cookie-оос олно */
export async function getCurrentGuest(): Promise<Guest | null> {
  const store = await cookies();
  const id = Number(verify(store.get(GUEST_COOKIE)?.value));
  if (!Number.isInteger(id) || id <= 0) return null;
  try {
    return await getGuestById(id);
  } catch {
    return null;
  }
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return verify(store.get(ADMIN_COOKIE)?.value) === 'admin';
}
