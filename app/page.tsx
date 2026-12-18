import InvitationApp from '@/components/InvitationApp';
import { getCurrentGuest } from '@/lib/auth';
import { toPublic } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const guest = await getCurrentGuest();
  return <InvitationApp initialGuest={guest ? toPublic(guest) : null} />;
}
