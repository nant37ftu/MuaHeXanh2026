'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase';
import { verifySession } from '@/lib/dal';

export async function createDecision(formData: FormData) {
  const session = await verifySession();
  const supabase = supabaseAdmin();

  const title = String(formData.get('title') || '').trim();
  if (!title) return { ok: false, error: 'Tiêu đề không được trống' };

  const row = {
    title,
    context: String(formData.get('context') || '') || null,
    outcome: String(formData.get('outcome') || '').trim(),
    decided_by: session.userId,
    tags: String(formData.get('tags') || '').split(',').map((t) => t.trim()).filter(Boolean),
  };
  if (!row.outcome) return { ok: false, error: 'Cần có nội dung quyết định' };

  const { data, error } = await supabase.from('decisions').insert(row).select('id').single();
  if (error || !data) return { ok: false, error: error?.message };

  await supabase.from('activity_logs').insert({
    actor_id: session.userId,
    action: 'created',
    entity_type: 'decision',
    entity_id: data.id,
    summary: `${session.name} ghi quyết định: "${title}"`,
  });

  // Fan-out notification
  const { data: others } = await supabase.from('users').select('id').neq('id', session.userId);
  if (others?.length) {
    await supabase.from('notifications').insert(
      others.map((u) => ({
        recipient_id: u.id,
        actor_id: session.userId,
        type: 'decision_new',
        body: `📌 ${session.name} ghi quyết định mới: ${title}`,
        target_url: `/decisions?focus=${data.id}`,
      }))
    );
  }

  revalidatePath('/decisions');
  revalidatePath('/dashboard');
  return { ok: true, id: data.id };
}

export async function deleteDecision(id: string) {
  const session = await verifySession();
  const supabase = supabaseAdmin();
  const { data } = await supabase.from('decisions').select('title').eq('id', id).single();
  await supabase.from('decisions').delete().eq('id', id);
  await supabase.from('activity_logs').insert({
    actor_id: session.userId,
    action: 'deleted',
    entity_type: 'decision',
    entity_id: id,
    summary: `${session.name} xoá quyết định "${data?.title ?? ''}"`,
  });
  revalidatePath('/decisions');
  return { ok: true };
}
