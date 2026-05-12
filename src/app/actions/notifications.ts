'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase';
import { verifySession } from '@/lib/dal';

export async function markNotificationsRead() {
  const session = await verifySession();
  const supabase = supabaseAdmin();
  await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('recipient_id', session.userId)
    .is('read_at', null);
  revalidatePath('/', 'layout');
}

/** Helper to fan out a notification to recipients (excluding the actor) */
export async function notifyOthers(opts: {
  actorId: string;
  type: string;
  body: string;
  targetUrl?: string;
}) {
  const supabase = supabaseAdmin();
  const { data: users } = await supabase
    .from('users')
    .select('id')
    .neq('id', opts.actorId);
  if (!users?.length) return;

  await supabase.from('notifications').insert(
    users.map((u) => ({
      recipient_id: u.id,
      actor_id: opts.actorId,
      type: opts.type,
      body: opts.body,
      target_url: opts.targetUrl ?? null,
    }))
  );
}
