'use client';

import { useState, useEffect, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';
import { Plus, LayoutGrid, List, Filter } from 'lucide-react';
import { Button, Empty } from '@/components/ui';
import { Avatar } from '@/components/avatar';
import { TaskCard } from './task-card';
import { TaskDialog } from './task-dialog';
import { updateTaskStatus } from '@/app/actions/tasks';
import { randomCelebration } from '@/lib/motivation';
import type { Task, User, Milestone, TaskStatus } from '@/lib/types';
import { cn, statusLabel } from '@/lib/utils';

const COLUMNS: { status: TaskStatus; title: string; tint: string }[] = [
  { status: 'todo',   title: 'Cần làm',    tint: 'border-t-zinc-400' },
  { status: 'doing',  title: 'Đang làm',   tint: 'border-t-blue-500' },
  { status: 'review', title: 'Đang xem',   tint: 'border-t-amber-500' },
  { status: 'done',   title: 'Hoàn thành', tint: 'border-t-brand-500' },
];

export function TaskBoard({
  currentUserId,
  users,
  initialTasks,
  milestones,
  focusTaskId,
  autoOpenNew,
}: {
  currentUserId: string;
  users: User[];
  initialTasks: Task[];
  milestones: Milestone[];
  focusTaskId?: string;
  autoOpenNew?: boolean;
}) {
  const router = useRouter();
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [filter, setFilter] = useState<string>('all'); // 'all' | 'mine' | user.id
  const [tasks, setTasks] = useState(initialTasks);
  const [editing, setEditing] = useState<Task | null>(null);
  const [creating, setCreating] = useState(false);
  const [, start] = useTransition();

  useEffect(() => { setTasks(initialTasks); }, [initialTasks]);
  useEffect(() => {
    if (autoOpenNew) setCreating(true);
    if (focusTaskId) {
      const t = initialTasks.find((x) => x.id === focusTaskId);
      if (t) setEditing(t);
    }
  }, [autoOpenNew, focusTaskId, initialTasks]);

  const filtered = tasks.filter((t) => {
    if (filter === 'all') return true;
    if (filter === 'mine') return t.assignee_id === currentUserId;
    return t.assignee_id === filter;
  });

  function changeStatus(task: Task, newStatus: TaskStatus) {
    // optimistic
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: newStatus } : t)));
    start(async () => {
      const res = await updateTaskStatus(task.id, newStatus);
      if (!res?.ok) {
        toast.error('Cập nhật thất bại');
        setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t)));
      } else if (res.completed) {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.4 },
          colors: ['#22c55e', '#16a34a', '#86efac', '#fef08a'],
        });
        toast.success(randomCelebration());
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Công việc</h1>
          <p className="text-sm text-muted-foreground">Quản lý task của chiến dịch — kéo qua các cột để cập nhật</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 p-1 rounded-lg border border-zinc-200 bg-white">
            <button
              onClick={() => setView('kanban')}
              className={cn(
                'h-8 px-3 rounded text-sm flex items-center gap-1.5 transition',
                view === 'kanban' ? 'bg-brand-100 text-brand-700' : 'text-zinc-600 hover:bg-zinc-100'
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Kanban
            </button>
            <button
              onClick={() => setView('list')}
              className={cn(
                'h-8 px-3 rounded text-sm flex items-center gap-1.5 transition',
                view === 'list' ? 'bg-brand-100 text-brand-700' : 'text-zinc-600 hover:bg-zinc-100'
              )}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
          </div>

          <div className="relative">
            <Filter className="h-3.5 w-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="h-9 pl-7 pr-3 rounded-lg border border-zinc-200 bg-white text-sm cursor-pointer hover:bg-zinc-50"
            >
              <option value="all">Tất cả</option>
              <option value="mine">Việc của tôi</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>Của {u.name}</option>
              ))}
            </select>
          </div>

          <Button onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" /> Tạo việc
          </Button>
        </div>
      </div>

      {tasks.length === 0 && (
        <Empty icon="🌱" title="Chưa có việc nào" hint="Tạo việc đầu tiên để khởi động chiến dịch!" />
      )}

      {/* Kanban view */}
      {view === 'kanban' && tasks.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          {COLUMNS.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col.status);
            return (
              <div key={col.status} className={cn('rounded-2xl bg-zinc-50/70 border-t-4 border border-zinc-200', col.tint)}>
                <div className="px-4 py-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-sm">{col.title}</h3>
                    <p className="text-[11px] text-muted-foreground">{colTasks.length} việc</p>
                  </div>
                  <button
                    onClick={() => setCreating(true)}
                    className="h-7 w-7 grid place-items-center rounded-md hover:bg-zinc-200 text-zinc-500"
                    title="Thêm việc"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="px-2 pb-2 space-y-2 min-h-12">
                  {colTasks.map((t) => {
                    const assignee = users.find((u) => u.id === t.assignee_id) ?? null;
                    return (
                      <TaskCard
                        key={t.id}
                        task={t}
                        assignee={assignee}
                        onClick={() => setEditing(t)}
                        onChangeStatus={(s) => changeStatus(t, s)}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List view */}
      {view === 'list' && tasks.length > 0 && (
        <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-zinc-600 text-xs uppercase tracking-wider">
              <tr>
                <th className="text-left px-4 py-2.5 w-12"></th>
                <th className="text-left px-4 py-2.5">Tiêu đề</th>
                <th className="text-left px-4 py-2.5 w-24">Trạng thái</th>
                <th className="text-left px-4 py-2.5 w-20">Ưu tiên</th>
                <th className="text-left px-4 py-2.5 w-32">Người làm</th>
                <th className="text-left px-4 py-2.5 w-28">Hạn</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => {
                const assignee = users.find((u) => u.id === t.assignee_id);
                const s = statusLabel(t.status);
                return (
                  <tr
                    key={t.id}
                    onClick={() => setEditing(t)}
                    className="cursor-pointer hover:bg-zinc-50 border-t border-zinc-100"
                  >
                    <td className="px-4 py-2.5">
                      <input
                        type="checkbox"
                        checked={t.status === 'done'}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => changeStatus(t, e.target.checked ? 'done' : 'todo')}
                        className="h-4 w-4 accent-brand-600 cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-2.5 font-medium">{t.title}</td>
                    <td className="px-4 py-2.5">
                      <span className={cn('text-[11px] px-2 py-0.5 rounded font-medium', s.color)}>{s.label}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="text-xs uppercase font-semibold text-zinc-500">{t.priority}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      {assignee ? (
                        <div className="flex items-center gap-1.5">
                          <Avatar name={assignee.name} color={assignee.avatar_color} emoji={assignee.emoji} size="xs" />
                          <span className="text-xs">{assignee.name}</span>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-muted-foreground tabular-nums">
                      {t.due_date ? new Date(t.due_date).toLocaleDateString('vi-VN') : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Dialog */}
      <TaskDialog
        open={creating || !!editing}
        task={editing}
        users={users}
        milestones={milestones}
        currentUserId={currentUserId}
        onClose={() => { setCreating(false); setEditing(null); }}
      />
    </div>
  );
}
