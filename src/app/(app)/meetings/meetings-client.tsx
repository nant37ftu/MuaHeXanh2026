'use client';

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, X, Users, Calendar, Trash2 } from 'lucide-react';
import { Button, Card, CardBody, Empty } from '@/components/ui';
import { AvatarStack, Avatar } from '@/components/avatar';
import { createMeeting, deleteMeeting } from '@/app/actions/meetings';
import { formatDateTime } from '@/lib/utils';
import type { Meeting, User } from '@/lib/types';

export function MeetingsClient({
  initial, users, autoOpenNew, focusId,
}: { initial: Meeting[]; users: User[]; autoOpenNew?: boolean; focusId?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => { if (autoOpenNew) setOpen(true); }, [autoOpenNew]);
  useEffect(() => { if (focusId) setExpanded(focusId); }, [focusId]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = await createMeeting(fd);
      if (res?.ok) {
        toast.success('Đã thêm cuộc họp');
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res?.error || 'Có lỗi');
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm('Xoá cuộc họp này?')) return;
    start(async () => {
      await deleteMeeting(id);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Họp</h1>
          <p className="text-sm text-muted-foreground">Lịch họp, agenda, biên bản và action items</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Thêm cuộc họp
        </Button>
      </div>

      {initial.length === 0 ? (
        <Empty icon="💬" title="Chưa có cuộc họp nào" hint="Lưu biên bản họp để không quên action items!" />
      ) : (
        <div className="space-y-3">
          {initial.map((m) => {
            const creator = users.find((u) => u.id === m.created_by);
            const attendees = users.filter((u) => m.attendees.includes(u.id));
            const isExpanded = expanded === m.id;
            return (
              <Card key={m.id}>
                <CardBody>
                  <div
                    onClick={() => setExpanded(isExpanded ? null : m.id)}
                    className="flex items-start gap-3 cursor-pointer"
                  >
                    <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 grid place-items-center shrink-0">
                      <Users className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <h3 className="font-semibold">{m.title}</h3>
                          <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                            <Calendar className="h-3 w-3" /> {formatDateTime(m.held_at)}
                            {creator && <> • {creator.name}</>}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {attendees.length > 0 && <AvatarStack users={attendees} size="xs" />}
                          <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(m.id); }}
                            className="text-zinc-400 hover:text-red-500 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pl-12 space-y-3 text-sm">
                      {m.agenda && (
                        <div>
                          <p className="font-medium text-xs text-muted-foreground mb-1">📋 AGENDA</p>
                          <p className="whitespace-pre-wrap">{m.agenda}</p>
                        </div>
                      )}
                      {m.notes && (
                        <div>
                          <p className="font-medium text-xs text-muted-foreground mb-1">📝 BIÊN BẢN</p>
                          <p className="whitespace-pre-wrap">{m.notes}</p>
                        </div>
                      )}
                      {m.action_items && (
                        <div className="bg-brand-50/50 border-l-2 border-brand-400 pl-3 py-2 rounded-r">
                          <p className="font-medium text-xs text-brand-700 mb-1">✅ ACTION ITEMS</p>
                          <p className="whitespace-pre-wrap">{m.action_items}</p>
                        </div>
                      )}
                    </div>
                  )}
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
            className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-zinc-200 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-base font-semibold">Thêm cuộc họp</h2>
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
                  placeholder="VD: Họp tuần 1 — kick-off chiến dịch"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Thời gian *</label>
                  <input
                    name="held_at" type="datetime-local" required
                    defaultValue={new Date().toISOString().slice(0, 16)}
                    className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Người tham dự</label>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {users.map((u) => (
                      <label
                        key={u.id}
                        className="flex items-center gap-1.5 cursor-pointer rounded-lg px-2 py-1 border border-zinc-200 has-[:checked]:bg-brand-50 has-[:checked]:border-brand-400"
                      >
                        <input type="checkbox" name="attendees" value={u.id} className="accent-brand-600" defaultChecked />
                        <Avatar name={u.name} color={u.avatar_color} emoji={u.emoji} size="xs" />
                        <span className="text-xs">{u.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Agenda</label>
                <textarea
                  name="agenda" rows={3}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
                  placeholder="1. Review tuần trước&#10;2. Plan tuần này&#10;3. Blockers"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Biên bản</label>
                <textarea
                  name="notes" rows={4}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
                  placeholder="Ghi chú chính của buổi họp..."
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Action items</label>
                <textarea
                  name="action_items" rows={3}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
                  placeholder="- @chinh: liên hệ địa phương trước T6&#10;- @sang: chuẩn bị banner&#10;..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
                <Button type="submit" disabled={pending}>{pending ? 'Đang lưu...' : 'Thêm cuộc họp'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
