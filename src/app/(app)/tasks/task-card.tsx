'use client';

import { Avatar } from '@/components/avatar';
import { cn, formatRelative, priorityLabel } from '@/lib/utils';
import type { Task, User, TaskStatus } from '@/lib/types';
import { Check, ArrowRight, Calendar } from 'lucide-react';

const NEXT_STATUS: Record<TaskStatus, TaskStatus | null> = {
  todo: 'doing',
  doing: 'review',
  review: 'done',
  done: null,
};

export function TaskCard({
  task,
  assignee,
  onClick,
  onChangeStatus,
}: {
  task: Task;
  assignee: Pick<User, 'id' | 'name' | 'avatar_color' | 'emoji'> | null;
  onClick: () => void;
  onChangeStatus: (s: TaskStatus) => void;
}) {
  const p = priorityLabel(task.priority);
  const overdue = task.due_date && task.status !== 'done' && new Date(task.due_date).getTime() < Date.now();
  const next = NEXT_STATUS[task.status];

  return (
    <div
      onClick={onClick}
      className="bg-white border border-zinc-200 rounded-xl p-3 cursor-pointer hover:shadow-md hover:border-brand-300 transition group"
    >
      <div className="flex items-start justify-between gap-2">
        <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded ring-1 ring-inset', p.color)}>
          {p.label}
        </span>
        {next && (
          <button
            onClick={(e) => { e.stopPropagation(); onChangeStatus(next); }}
            className="opacity-0 group-hover:opacity-100 transition h-6 w-6 grid place-items-center rounded text-zinc-500 hover:bg-brand-50 hover:text-brand-700"
            title={next === 'done' ? 'Đánh dấu hoàn thành' : `Chuyển sang ${next}`}
          >
            {next === 'done' ? <Check className="h-3.5 w-3.5" /> : <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      <h4 className="text-sm font-medium mt-1.5 line-clamp-2">{task.title}</h4>

      {task.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {task.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-[10px] text-brand-700 bg-brand-50 rounded px-1.5 py-0.5">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-3">
        {assignee ? (
          <Avatar name={assignee.name} color={assignee.avatar_color} emoji={assignee.emoji} size="xs" />
        ) : (
          <span className="text-[10px] text-muted-foreground">Chưa giao</span>
        )}
        {task.due_date && (
          <span className={cn(
            'text-[10px] flex items-center gap-0.5 tabular-nums',
            overdue ? 'text-red-600 font-medium' : 'text-muted-foreground'
          )}>
            <Calendar className="h-3 w-3" />
            {formatRelative(task.due_date)}
          </span>
        )}
      </div>
    </div>
  );
}
