import { getAllUsers, getCurrentUser } from '@/lib/dal';
import { supabaseAdmin } from '@/lib/supabase';
import { TaskBoard } from './task-board';

export const dynamic = 'force-dynamic';

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string; new?: string }>;
}) {
  const { focus, new: createNew } = await searchParams;
  const user = await getCurrentUser();
  const users = await getAllUsers();
  const supabase = supabaseAdmin();

  const [tasksRes, milestonesRes] = await Promise.all([
    supabase.from('tasks').select('*').order('position', { ascending: true }).order('created_at', { ascending: false }),
    supabase.from('milestones').select('*').order('position', { ascending: true }),
  ]);

  return (
    <TaskBoard
      currentUserId={user.id}
      users={users}
      initialTasks={tasksRes.data ?? []}
      milestones={milestonesRes.data ?? []}
      focusTaskId={focus}
      autoOpenNew={createNew === '1'}
    />
  );
}
