import { getAllUsers, getCurrentUser } from '@/lib/dal';
import { supabaseAdmin } from '@/lib/supabase';
import { MeetingsClient } from './meetings-client';

export const dynamic = 'force-dynamic';

export default async function MeetingsPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; new?: string }>;
}) {
  const { new: createNew, focus } = await searchParams;
  await getCurrentUser();
  const users = await getAllUsers();
  const supabase = supabaseAdmin();
  const { data } = await supabase
    .from('meetings')
    .select('*')
    .order('held_at', { ascending: false });

  return (
    <MeetingsClient
      initial={data ?? []}
      users={users}
      autoOpenNew={createNew === '1'}
      focusId={focus}
    />
  );
}
