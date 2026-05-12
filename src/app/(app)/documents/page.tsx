import { getAllUsers, getCurrentUser } from '@/lib/dal';
import { supabaseAdmin } from '@/lib/supabase';
import { DocumentsClient } from './documents-client';

export const dynamic = 'force-dynamic';

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; new?: string }>;
}) {
  const { new: createNew } = await searchParams;
  await getCurrentUser();
  const users = await getAllUsers();
  const supabase = supabaseAdmin();
  const { data } = await supabase
    .from('documents')
    .select('*')
    .order('created_at', { ascending: false });
  return <DocumentsClient initial={data ?? []} users={users} autoOpenNew={createNew === '1'} />;
}
