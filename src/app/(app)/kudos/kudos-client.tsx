'use client';

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { Plus, X, Sparkles, Trophy } from 'lucide-react';
import { Button, Card, CardBody, CardHeader, CardTitle, Empty } from '@/components/ui';
import { Avatar } from '@/components/avatar';
import { sendKudos } from '@/app/actions/kudos';
import { formatRelative } from '@/lib/utils';
import type { Kudos, User } from '@/lib/types';

const EMOJIS = ['👏', '💚', '🌟', '🏆', '🔥', '🚀', '💪', '🎉', '☘️', '🌸'];

export function KudosClient({
  currentUser, users, initial, leaderboard, autoOpenNew,
}: {
  currentUser: User;
  users: User[];
  initial: Kudos[];
  leaderboard: { user: User; count: number }[];
  autoOpenNew?: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [emoji, setEmoji] = useState('👏');
  const [pending, start] = useTransition();

  useEffect(() => { if (autoOpenNew) setOpen(true); }, [autoOpenNew]);

  const others = users.filter((u) => u.id !== currentUser.id);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set('emoji', emoji);
    start(async () => {
      const res = await sendKudos(fd);
      if (res?.ok) {
        toast.success('Đã gửi kudos 💚');
        confetti({ particleCount: 60, spread: 60, origin: { y: 0.5 }, colors: ['#22c55e', '#fef08a', '#86efac'] });
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res?.error || 'Có lỗi');
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-brand-600" /> Khen team
          </h1>
          <p className="text-sm text-muted-foreground">Một lời khen đúng lúc — bằng cả tháng động viên!</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Gửi kudos
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Leaderboard */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" /> Bảng vàng tháng
            </CardTitle>
          </CardHeader>
          <CardBody className="space-y-2">
            {leaderboard.map((l, i) => (
              <div key={l.user.id} className="flex items-center gap-3">
                <span className="text-sm font-bold w-5 text-center text-muted-foreground">{i + 1}</span>
                <Avatar name={l.user.name} color={l.user.avatar_color} emoji={l.user.emoji} size="sm" />
                <span className="flex-1 text-sm">{l.user.name}</span>
                <span className="text-sm font-bold tabular-nums">{l.count}</span>
                <span className="text-xs text-muted-foreground">kudos</span>
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Recent kudos */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Kudos gần đây</CardTitle>
          </CardHeader>
          <CardBody>
            {initial.length === 0 ? (
              <Empty icon="💚" title="Chưa có kudos nào" hint="Hãy là người đầu tiên gửi lời khen!" />
            ) : (
              <ul className="space-y-3">
                {initial.map((k) => {
                  const from = users.find((u) => u.id === k.from_user);
                  const to = users.find((u) => u.id === k.to_user);
                  return (
                    <li key={k.id} className="flex items-start gap-3 pb-3 border-b border-zinc-100 last:border-0 last:pb-0">
                      <span className="text-2xl">{k.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">
                          {from && <Avatar name={from.name} color={from.avatar_color} emoji={from.emoji} size="xs" className="inline-block mr-1 align-middle" />}
                          <span className="font-medium">{from?.name}</span>
                          <span className="text-muted-foreground"> khen </span>
                          <span className="font-medium">{to?.name}</span>
                          {to && <Avatar name={to.name} color={to.avatar_color} emoji={to.emoji} size="xs" className="inline-block ml-1 align-middle" />}
                        </p>
                        <p className="text-sm italic text-zinc-700 mt-1 bg-brand-50/50 border-l-2 border-brand-400 pl-3 py-1 rounded-r">
                          &ldquo;{k.message}&rdquo;
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-1">{formatRelative(k.created_at)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm grid place-items-center p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-zinc-200" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h2 className="text-base font-semibold">Gửi kudos cho team</h2>
              <button onClick={() => setOpen(false)} className="h-8 w-8 grid place-items-center rounded-lg hover:bg-zinc-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submit} className="p-5 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Khen ai?</label>
                <div className="grid grid-cols-2 gap-2 mt-1.5">
                  {others.map((u) => (
                    <label
                      key={u.id}
                      className="flex items-center gap-2 cursor-pointer rounded-lg border border-zinc-200 px-3 py-2 has-[:checked]:bg-brand-50 has-[:checked]:border-brand-400"
                    >
                      <input type="radio" name="to_user" value={u.id} required className="accent-brand-600" />
                      <Avatar name={u.name} color={u.avatar_color} emoji={u.emoji} size="xs" />
                      <span className="text-sm">{u.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Emoji</label>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {EMOJIS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setEmoji(e)}
                      className={`h-9 w-9 rounded-lg text-xl transition ${emoji === e ? 'bg-brand-100 scale-110' : 'hover:bg-zinc-100'}`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Lời khen *</label>
                <textarea
                  name="message" required autoFocus rows={3}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
                  placeholder="VD: Cảm ơn vì đã ở lại làm việc với mình tới khuya..."
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
                <Button type="submit" disabled={pending}>{pending ? 'Đang gửi...' : 'Gửi kudos 💚'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
