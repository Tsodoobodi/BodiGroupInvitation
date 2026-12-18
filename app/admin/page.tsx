import type { Metadata } from 'next';
import { isAdmin } from '@/lib/auth';
import { db, type Guest } from '@/lib/db';
import AdminLogin from './AdminLogin';
import Dashboard from './Dashboard';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'BODI Night · Admin', robots: { index: false, follow: false } };

export default async function AdminPage() {
  if (!(await isAdmin())) return <AdminLogin />;

  const guests = (await db()`
    select id, full_name, email, table_no, rsvp, rsvp_at, opened_at, created_at
    from guests order by full_name asc
  `) as Guest[];

  return <Dashboard initialGuests={JSON.parse(JSON.stringify(guests)) as Guest[]} />;
}
