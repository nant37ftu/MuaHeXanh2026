'use server';

import { revalidatePath } from 'next/cache';
import { supabaseAdmin } from '@/lib/supabase';
import { verifySession } from '@/lib/dal';
import { notifyOthers } from './notifications';
import type { TaskStatus, TaskPriority } from '@/lib/types';

async function logActivity(opts: {
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  meta?: Record<string, unknown>;
}) {
  const supabase = supabaseAdmin();
  await supabase.from('activity_logs').insert({
    actor_id: opts.actorId,
    action: opts.action,
    entity_type: opts.entityType,
    entity_id: opts.entityId ?? null,
    summary: opts.summary,
    meta: opts.meta ?? {},
  });
}

export async function createTask(formData: FormData) {
  const session = await verifySession();
  const supabase = supabaseAdmin();

  const title = String(formData.get('title') || '').trim();
  if (!title) return { ok: false, error: 'Tiêu đề không được trống' };

  const row = {
    title,
    description:  String(formData.get('description') || '') || null,
    assignee_id:  String(formData.get('assignee_id') || '') || null,
    priority:     (String(formData.get('priority') || 'p2') as TaskPriority),
    due_date:     String(formData.get('due_date') || '') || null,
    milestone_id: String(formData.get('milestone_id') || '') || null,
    status:       'todo' as TaskStatus,
    created_by:   session.userId,
    tags:         (String(formData.get('tags') || '').split(',').map((t) => t.trim()).filter(Boolean)),
  };

  const { data, error } = await supabase
    .from('tasks')
    .insert(row)
    .select('id, title, assignee_id')
    .single();

  if (error || !data) return { ok: false, error: error?.message };

  await logActivity({
    actorId: session.userId,
    action: 'created',
    entityType: 'task',
    entityId: data.id,
    summary: `${session.name} tạo việc "${data.title}"`,
  });

  // Notify assignee if different from creator
  if (data.assignee_id && data.assignee_id !== session.userId) {
    await supabase.from('notifications').insert({
      recipient_id: data.assignee_id,
      actor_id: session.userId,
      type: 'task_assigned',
      body: `${session.name} giao bạn việc: ${data.title}`,
      target_url: `/tasks?focus=${data.id}`,
    });
  }

  revalidatePath('/tasks');
  revalidatePath('/dashboard');
  return { ok: true, id: data.id };
}

export async function updateTaskStatus(taskId: string, status: TaskStatus) {
  const session = await verifySession();
  const supabase = supabaseAdmin();

  const update: Record<string, unknown> = { status, updated_at: new Date().toISOString() };
  if (status === 'done') update.completed_at = new Date().toISOString();
  else update.completed_at = null;

  const { data, error } = await supabase
    .from('tasks')
    .update(update)
    .eq('id', taskId)
    .select('title, assignee_id, created_by')
    .single();

  if (error || !data) return { ok: false, error: error?.message };

  await logActivity({
    actorId: session.userId,
    action: status === 'done' ? 'completed' : 'updated',
    entityType: 'task',
    entityId: taskId,
    summary: status === 'done'
      ? `${session.name} hoàn thành việc "${data.title}"`
      : `${session.name} đổi trạng thái "${data.title}" → ${status}`,
  });

  // Notify when completed
  if (status === 'done') {
    await notifyOthers({
      actorId: session.userId,
      type: 'task_completed',
      body: `🎉 ${session.name} vừa hoàn thành: ${data.title}`,
      targetUrl: `/tasks?focus=${taskId}`,
    });
  }

  revalidatePath('/tasks');
  revalidatePath('/dashboard');
  return { ok: true, completed: status === 'done' };
}

export async function updateTask(taskId: string, formData: FormData) {
  const session = await verifySession();
  const supabase = supabaseAdmin();

  const update: Record<string, unknown> = {
    title:        String(formData.get('title') || '').trim(),
    description:  String(formData.get('description') || '') || null,
    assignee_id:  String(formData.get('assignee_id') || '') || null,
    priority:     String(formData.get('priority') || 'p2'),
    due_date:     String(formData.get('due_date') || '') || null,
    milestone_id: String(formData.get('milestone_id') || '') || null,
    tags:         String(formData.get('tags') || '').split(',').map((t) => t.trim()).filter(Boolean),
    updated_at:   new Date().toISOString(),
  };

  const { data: prev } = await supabase
    .from('tasks').select('assignee_id, title').eq('id', taskId).single();

  const { error } = await supabase.from('tasks').update(update).eq('id', taskId);
  if (error) return { ok: false, error: error.message };

  await logActivity({
    actorId: session.userId,
    action: 'updated',
    entityType: 'task',
    entityId: taskId,
    summary: `${session.name} cập nhật việc "${update.title}"`,
  });

  // Notify if assignee changed
  const newAssignee = update.assignee_id as string | null;
  if (newAssignee && newAssignee !== prev?.assignee_id && newAssignee !== session.userId) {
    await supabase.from('notifications').insert({
      recipient_id: newAssignee,
      actor_id: session.userId,
      type: 'task_assigned',
      body: `${session.name} giao bạn việc: ${update.title}`,
      target_url: `/tasks?focus=${taskId}`,
    });
  }

  revalidatePath('/tasks');
  revalidatePath('/dashboard');
  return { ok: true };
}

export async function deleteTask(taskId: string) {
  const session = await verifySession();
  const supabase = supabaseAdmin();
  const { data } = await supabase.from('tasks').select('title').eq('id', taskId).single();
  await supabase.from('tasks').delete().eq('id', taskId);
  await logActivity({
    actorId: session.userId,
    action: 'deleted',
    entityType: 'task',
    entityId: taskId,
    summary: `${session.name} xoá việc "${data?.title ?? ''}"`,
  });
  revalidatePath('/tasks');
  revalidatePath('/dashboard');
  return { ok: true };
}

export async function addTaskComment(taskId: string, body: string) {
  const session = await verifySession();
  if (!body.trim()) return { ok: false, error: 'Empty' };
  const supabase = supabaseAdmin();

  const { data: task } = await supabase.from('tasks').select('title, assignee_id, created_by').eq('id', taskId).single();
  await supabase.from('task_comments').insert({
    task_id: taskId,
    author_id: session.userId,
    body,
  });

  await logActivity({
    actorId: session.userId,
    action: 'commented',
    entityType: 'task',
    entityId: taskId,
    summary: `${session.name} bình luận trên "${task?.title ?? 'một việc'}"`,
  });

  // Notify task assignee + creator (excluding actor)
  const targets = new Set<string>();
  if (task?.assignee_id) targets.add(task.assignee_id);
  if (task?.created_by) targets.add(task.created_by);
  targets.delete(session.userId);
  if (targets.size > 0) {
    await supabase.from('notifications').insert(
      [...targets].map((rid) => ({
        recipient_id: rid,
        actor_id: session.userId,
        type: 'task_comment',
        body: `${session.name} bình luận trên "${task?.title}": ${body.slice(0, 60)}`,
        target_url: `/tasks?focus=${taskId}`,
      }))
    );
  }

  revalidatePath('/tasks');
  return { ok: true };
}
