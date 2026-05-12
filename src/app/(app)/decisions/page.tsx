import { getAllUsers, getCurrentUser } from '@/lib/dal';
import { supabaseAdmin } from '@/lib/supabase';
import { DecisionsClient } from './decisions-client';

export const dynamic = 'force-dynamic';

export default async function DecisionsPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; new?: string }>;
}) {
  const { new: createNew, focus } = await searchParams;
  await getCurrentUser();
  const users = await getAllUsers();
  const supabase = supabaseAdmin();
  const { data } = await supabase
    .from('decisions')
    .select('*')
    .order('decided_at', { ascending: false });

  return (
    <DecisionsClient
      initial={data ?? []}
      users={users}
      autoOpenNew={createNew === '1'}
      focusId={focus}
    />
  );
}
