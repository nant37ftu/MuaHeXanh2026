import { getAllUsers, getCurrentUser } from '@/lib/dal';
import { supabaseAdmin } from '@/lib/supabase';
import { KudosClient } from './kudos-client';

export const dynamic = 'force-dynamic';

export default async function KudosPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const { new: createNew } = await searchParams;
  const me = await getCurrentUser();
  const users = await getAllUsers();
  const supabase = supabaseAdmin();
  const { data } = await supabase.from('kudos').select('*').order('created_at', { ascending: false }).limit(100);

  // Compute leaderboard
  const counts = new Map<string, number>();
  (data ?? []).forEach((k) => counts.set(k.to_user, (counts.get(k.to_user) ?? 0) + 1));
  const leaderboard = users
    .map((u) => ({ user: u, count: counts.get(u.id) ?? 0 }))
    .sort((a, b) => b.count - a.count);

  return (
    <KudosClient
      currentUser={me}
      users={users}
      initial={data ?? []}
      leaderboard={leaderboard}
      autoOpenNew={createNew === '1'}
    />
  );
}
