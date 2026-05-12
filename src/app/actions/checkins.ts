'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase';
import { verifySession } from '@/lib/dal';

export async function saveCheckin(formData: FormData) {
  const session = await verifySession();
  const supabase = supabaseAdmin();
  const today = new Date().toISOString().slice(0, 10);

  const row = {
    user_id: session.userId,
    date: today,
    yesterday: String(formData.get('yesterday') || ''),
    today:     String(formData.get('today') || ''),
    blockers:  String(formData.get('blockers') || ''),
    mood:      Number(formData.get('mood') || 0) || null,
  };

  const { error } = await supabase
    .from('checkins')
    .upsert(row, { onConflict: 'user_id,date' });

  if (error) return { ok: false, error: error.message };

  await supabase.from('activity_logs').insert({
    actor_id: session.userId,
    action: 'checkin',
    entity_type: 'checkin',
    summary: `${session.name} đã check-in hôm nay`,
  });

  revalidatePath('/dashboard');
  return { ok: true };
}
