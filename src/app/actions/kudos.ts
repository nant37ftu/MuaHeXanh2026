'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase';
import { verifySession } from '@/lib/dal';

export async function sendKudos(formData: FormData) {
  const session = await verifySession();
  const supabase = supabaseAdmin();

  const to = String(formData.get('to_user') || '');
  const message = String(formData.get('message') || '').trim();
  const emoji = String(formData.get('emoji') || '👏');

  if (!to || !message) return { ok: false, error: 'Chọn người và viết lời khen' };
  if (to === session.userId) return { ok: false, error: 'Không thể tự khen mình 😅' };

  const { data, error } = await supabase.from('kudos').insert({
    from_user: session.userId,
    to_user: to,
    message,
    emoji,
  }).select('id').single();

  if (error || !data) return { ok: false, error: error?.message };

  const { data: recipient } = await supabase.from('users').select('name').eq('id', to).single();
  await supabase.from('activity_logs').insert({
    actor_id: session.userId,
    action: 'kudos',
    entity_type: 'kudos',
    entity_id: data.id,
    summary: `${session.name} gửi kudos cho ${recipient?.name ?? 'team'}: "${message}"`,
  });

  await supabase.from('notifications').insert({
    recipient_id: to,
    actor_id: session.userId,
    type: 'kudos',
    body: `${emoji} ${session.name} gửi bạn lời khen: "${message}"`,
    target_url: `/kudos`,
  });

  revalidatePath('/kudos');
  revalidatePath('/dashboard');
  return { ok: true };
}
