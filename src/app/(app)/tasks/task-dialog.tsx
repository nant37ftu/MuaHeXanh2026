'use client';

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { X, Trash2, Send } from 'lucide-react';
import { Button } from '@/components/ui';
import { Avatar } from '@/components/avatar';
import { createTask, updateTask, deleteTask, addTaskComment } from '@/app/actions/tasks';
import type { Task, User, Milestone, TaskPriority } from '@/lib/types';
import { formatRelative } from '@/lib/utils';

type Comment = { id: string; body: string; author_id: string; created_at: string };

export function TaskDialog({
  open, task, users, milestones, currentUserId, onClose,
}: {
  open: boolean;
  task: Task | null;
  users: User[];
  milestones: Milestone[];
  currentUserId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentBody, setCommentBody] = useState('');

  useEffect(() => {
    if (!open || !task) return;
    fetch(`/api/tasks/${task.id}/comments`)
      .then((r) => r.json())
      .then((d) => setComments(d.comments ?? []))
      .catch(() => {});
  }, [open, task]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = task ? await updateTask(task.id, fd) : await createTask(fd);
      if (res?.ok) {
        toast.success(task ? 'Đã cập nhật' : 'Đã tạo việc mới');
        onClose();
        router.refresh();
      } else {
        toast.error(res?.error || 'Có lỗi xảy ra');
      }
    });
  }

  function handleDelete() {
    if (!task) return;
    if (!confirm('Xoá việc này?')) return;
    start(async () => {
      await deleteTask(task.id);
      toast.success('Đã xoá');
      onClose();
      router.refresh();
    });
  }

  function postComment() {
    if (!task || !commentBody.trim()) return;
    start(async () => {
      await addTaskComment(task.id, commentBody);
      setCommentBody('');
      const r = await fetch(`/api/tasks/${task.id}/comments`).then((r) => r.json());
      setComments(r.comments ?? []);
      router.refresh();
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm grid place-items-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-zinc-200 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur">
          <h2 className="text-base font-semibold">{task ? 'Chi tiết việc' : 'Tạo việc mới'}</h2>
          <button onClick={onClose} className="h-8 w-8 grid place-items-center rounded-lg hover:bg-zinc-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Tiêu đề *</label>
            <input
              name="title"
              defaultValue={task?.title}
              required
              autoFocus
              className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
              placeholder="Vd: Liên hệ địa phương về thời gian khởi động"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Mô tả</label>
            <textarea
              name="description"
              defaultValue={task?.description ?? ''}
              rows={3}
              className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
              placeholder="Chi tiết, link, checklist..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Giao cho</label>
              <select
                name="assignee_id"
                defaultValue={task?.assignee_id ?? ''}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none bg-white"
              >
                <option value="">— Chưa giao —</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Ưu tiên</label>
              <select
                name="priority"
                defaultValue={task?.priority ?? 'p2'}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none bg-white"
              >
                <option value="p0">P0 — Khẩn</option>
                <option value="p1">P1 — Cao</option>
                <option value="p2">P2 — Trung bình</option>
                <option value="p3">P3 — Thấp</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Hạn cuối</label>
              <input
                name="due_date"
                type="date"
                defaultValue={task?.due_date ? task.due_date.slice(0, 10) : ''}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Milestone</label>
              <select
                name="milestone_id"
                defaultValue={task?.milestone_id ?? ''}
                className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none bg-white"
              >
                <option value="">— Không —</option>
                {milestones.map((m) => (
                  <option key={m.id} value={m.id}>{m.title}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Tags (cách nhau bởi dấu phẩy)</label>
            <input
              name="tags"
              defaultValue={task?.tags?.join(', ') ?? ''}
              className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
              placeholder="vd: hậu cần, truyền thông, kế toán"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-2">
            {task && (
              <Button type="button" variant="ghost" onClick={handleDelete} disabled={pending} className="text-red-600 hover:bg-red-50">
                <Trash2 className="h-4 w-4" /> Xoá
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button type="button" variant="outline" onClick={onClose}>Huỷ</Button>
              <Button type="submit" disabled={pending}>
                {pending ? 'Đang lưu...' : task ? 'Cập nhật' : 'Tạo việc'}
              </Button>
            </div>
          </div>
        </form>

        {/* Comments */}
        {task && (
          <div className="border-t border-zinc-100 p-5 bg-zinc-50/30">
            <h3 className="font-semibold text-sm mb-3">Bình luận ({comments.length})</h3>

            {comments.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">Chưa có bình luận. Hãy là người đầu tiên!</p>
            ) : (
              <ul className="space-y-3 mb-3">
                {comments.map((c) => {
                  const author = users.find((u) => u.id === c.author_id);
                  return (
                    <li key={c.id} className="flex items-start gap-2">
                      {author && <Avatar name={author.name} color={author.avatar_color} emoji={author.emoji} size="sm" />}
                      <div className="flex-1 bg-white rounded-lg border border-zinc-200 px-3 py-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium">{author?.name}</span>
                          <span className="text-muted-foreground">{formatRelative(c.created_at)}</span>
                        </div>
                        <p className="text-sm mt-1 whitespace-pre-wrap">{c.body}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="flex gap-2">
              <input
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) postComment(); }}
                placeholder="Viết bình luận... (Ctrl+Enter để gửi)"
                className="flex-1 h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-sm bg-white"
              />
              <Button type="button" onClick={postComment} disabled={!commentBody.trim() || pending}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
