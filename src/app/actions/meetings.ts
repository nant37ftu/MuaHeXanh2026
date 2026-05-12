'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase';
import { verifySession } from '@/lib/dal';

export async function createMeeting(formData: FormData) {
  const session = await verifySession();
  const supabase = supabaseAdmin();

  const title = String(formData.get('title') || '').trim();
  if (!title) return { ok: false, error: 'Tiêu đề không được trống' };

  const held_at = String(formData.get('held_at') || '');
  if (!held_at) return { ok: false, error: 'Thời gian họp không được trống' };

  const attendeesRaw = formData.getAll('attendees') as string[];
  const row = {
    title,
    held_at: new Date(held_at).toISOString(),
    attendees: attendeesRaw.filter(Boolean),
    agenda: String(formData.get('agenda') || '') || null,
    notes: String(formData.get('notes') || '') || null,
    action_items: String(formData.get('action_items') || '') || null,
    created_by: session.userId,
  };

  const { data, error } = await supabase.from('meetings').insert(row).select('id').single();
  if (error || !data) return { ok: false, error: error?.message };

  await supabase.from('activity_logs').insert({
    actor_id: session.userId,
    action: 'created',
    entity_type: 'meeting',
    entity_id: data.id,
    summary: `${session.name} thêm cuộc họp: "${title}"`,
  });

  // Notify attendees (except self)
  const otherAttendees = row.attendees.filter((id) => id !== session.userId);
  if (otherAttendees.length > 0) {
    await supabase.from('notifications').insert(
      otherAttendees.map((rid) => ({
        recipient_id: rid,
        actor_id: session.userId,
        type: 'meeting_new',
        body: `🗓 ${session.name} thêm cuộc họp: ${title}`,
        target_url: `/meetings?focus=${data.id}`,
      }))
    );
  }

  revalidatePath('/meetings');
  return { ok: true, id: data.id };
}

export async function deleteMeeting(id: string) {
  const session = await verifySession();
  const supabase = supabaseAdmin();
  const { data } = await supabase.from('meetings').select('title').eq('id', id).single();
  await supabase.from('meetings').delete().eq('id', id);
  await supabase.from('activity_logs').insert({
    actor_id: session.userId,
    action: 'deleted',
    entity_type: 'meeting',
    entity_id: id,
    summary: `${session.name} xoá họp "${data?.title ?? ''}"`,
  });
  revalidatePath('/meetings');
  return { ok: true };
}
