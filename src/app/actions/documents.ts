'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase';
import { verifySession } from '@/lib/dal';

function detectType(url: string): string {
  if (/drive\.google/.test(url))      return 'drive';
  if (/docs\.google\.com\/document/.test(url)) return 'doc';
  if (/docs\.google\.com\/spreadsheets/.test(url)) return 'sheet';
  if (/docs\.google\.com\/presentation/.test(url)) return 'slide';
  if (/notion\.so/.test(url))         return 'notion';
  if (/figma\.com/.test(url))         return 'figma';
  return 'link';
}

export async function createDocument(formData: FormData) {
  const session = await verifySession();
  const supabase = supabaseAdmin();

  const title = String(formData.get('title') || '').trim();
  const url = String(formData.get('url') || '').trim();
  if (!title || !url) return { ok: false, error: 'Cần có tiêu đề và URL' };

  const row = {
    title,
    url,
    description: String(formData.get('description') || '') || null,
    doc_type: detectType(url),
    tags: String(formData.get('tags') || '').split(',').map((t) => t.trim()).filter(Boolean),
    added_by: session.userId,
  };

  const { data, error } = await supabase.from('documents').insert(row).select('id').single();
  if (error || !data) return { ok: false, error: error?.message };

  await supabase.from('activity_logs').insert({
    actor_id: session.userId,
    action: 'created',
    entity_type: 'document',
    entity_id: data.id,
    summary: `${session.name} thêm tài liệu: "${title}"`,
  });

  revalidatePath('/documents');
  return { ok: true, id: data.id };
}

export async function deleteDocument(id: string) {
  const session = await verifySession();
  const supabase = supabaseAdmin();
  const { data } = await supabase.from('documents').select('title').eq('id', id).single();
  await supabase.from('documents').delete().eq('id', id);
  await supabase.from('activity_logs').insert({
    actor_id: session.userId,
    action: 'deleted',
    entity_type: 'document',
    entity_id: id,
    summary: `${session.name} xoá tài liệu "${data?.title ?? ''}"`,
  });
  revalidatePath('/documents');
  return { ok: true };
}
