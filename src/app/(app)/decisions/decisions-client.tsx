'use client';

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, X, Target, Trash2 } from 'lucide-react';
import { Button, Card, CardBody, Empty } from '@/components/ui';
import { Avatar } from '@/components/avatar';
import { createDecision, deleteDecision } from '@/app/actions/decisions';
import { formatDateTime } from '@/lib/utils';
import type { Decision, User } from '@/lib/types';

export function DecisionsClient({
  initial, users, autoOpenNew, focusId,
}: { initial: Decision[]; users: User[]; autoOpenNew?: boolean; focusId?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => { if (autoOpenNew) setOpen(true); }, [autoOpenNew]);
  useEffect(() => {
    if (focusId) {
      setTimeout(() => {
        const el = document.getElementById(`decision-${focusId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-2', 'ring-brand-400');
          setTimeout(() => el.classList.remove('ring-2', 'ring-brand-400'), 2000);
        }
      }, 100);
    }
  }, [focusId]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = await createDecision(fd);
      if (res?.ok) {
        toast.success('Đã ghi quyết định');
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res?.error || 'Có lỗi');
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm('Xoá quyết định này?')) return;
    start(async () => {
      await deleteDecision(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Quyết định</h1>
          <p className="text-sm text-muted-foreground">
            Ghi lại các quyết định lớn để tránh &ldquo;tao tưởng đã chốt rồi mà&rdquo; 😅
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Ghi quyết định
        </Button>
      </div>

      {initial.length === 0 ? (
        <Empty icon="🎯" title="Chưa có quyết định nào được ghi nhận" hint="Ghi lại quyết định đầu tiên để team không lạc lối!" />
      ) : (
        <div className="space-y-3">
          {initial.map((d) => {
            const author = users.find((u) => u.id === d.decided_by);
            return (
              <Card key={d.id} id={`decision-${d.id}`}>
                <CardBody>
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 rounded-lg bg-brand-50 text-brand-600 grid place-items-center shrink-0">
                      <Target className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold">{d.title}</h3>
                        <button
                          onClick={() => handleDelete(d.id)}
                          className="text-zinc-400 hover:text-red-500 transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {d.context && (
                        <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">
                          <span className="font-medium text-zinc-700">Bối cảnh: </span>
                          {d.context}
                        </p>
                      )}
                      <p className="text-sm mt-2 whitespace-pre-wrap bg-brand-50/50 border-l-2 border-brand-400 pl-3 py-1 rounded-r">
                        <span className="font-medium">Quyết định: </span>
                        {d.outcome}
                      </p>

                      <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground flex-wrap">
                        {author && (
                          <span className="flex items-center gap-1">
                            <Avatar name={author.name} color={author.avatar_color} emoji={author.emoji} size="xs" />
                            {author.name}
                          </span>
                        )}
                        <span>•</span>
                        <span>{formatDateTime(d.decided_at)}</span>
                        {d.tags.map((tag) => (
                          <span key={tag} className="text-brand-700 bg-brand-50 rounded px-1.5 py-0.5">#{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm grid place-items-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-zinc-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h2 className="text-base font-semibold">Ghi quyết định mới</h2>
              <button onClick={() => setOpen(false)} className="h-8 w-8 grid place-items-center rounded-lg hover:bg-zinc-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submit} className="p-5 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Tiêu đề *</label>
                <input
                  name="title" required autoFocus
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  placeholder="VD: Chọn địa bàn xã A làm điểm chính"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Bối cảnh (tại sao có quyết định này?)</label>
                <textarea
                  name="context" rows={2}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
                  placeholder="VD: Sau khi cân nhắc 3 phương án..."
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Quyết định *</label>
                <textarea
                  name="outcome" required rows={3}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
                  placeholder="Quyết định cuối cùng và lý do..."
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Tags (cách nhau bởi dấu phẩy)</label>
                <input
                  name="tags"
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  placeholder="vd: chiến lược, ngân sách"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
                <Button type="submit" disabled={pending}>{pending ? 'Đang lưu...' : 'Lưu quyết định'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
