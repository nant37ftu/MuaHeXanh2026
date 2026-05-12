import { getCurrentUser, getAllUsers } from '@/lib/dal';
import { supabaseAdmin } from '@/lib/supabase';
import { Card, CardBody, CardHeader, CardTitle, Empty } from '@/components/ui';
import { Avatar } from '@/components/avatar';
import { formatRelative, formatDate } from '@/lib/utils';
import {
  Plus, CheckCircle2, Edit3, MessageSquare, Sparkles,
  Trash2, FileText, Activity as ActivityIcon, LogIn,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

const ACTION_META: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; label: string }> = {
  created:   { icon: Plus,          color: 'bg-blue-50 text-blue-600',   label: 'Tạo' },
  updated:   { icon: Edit3,         color: 'bg-amber-50 text-amber-600', label: 'Cập nhật' },
  completed: { icon: CheckCircle2,  color: 'bg-green-50 text-green-600', label: 'Hoàn thành' },
  deleted:   { icon: Trash2,        color: 'bg-red-50 text-red-600',     label: 'Xoá' },
  commented: { icon: MessageSquare, color: 'bg-zinc-50 text-zinc-600',   label: 'Bình luận' },
  kudos:     { icon: Sparkles,      color: 'bg-brand-50 text-brand-600', label: 'Khen' },
  checkin:   { icon: ActivityIcon,  color: 'bg-orange-50 text-orange-600', label: 'Check-in' },
  login:     { icon: LogIn,         color: 'bg-zinc-50 text-zinc-500',   label: 'Đăng nhập' },
};

export default async function MePage() {
  const me = await getCurrentUser();
  const users = await getAllUsers();
  const supabase = supabaseAdmin();

  const [logsRes, tasksRes, checkinsRes, kudosFromRes, kudosToRes] = await Promise.all([
    supabase.from('activity_logs').select('*').eq('actor_id', me.id).order('created_at', { ascending: false }).limit(100),
    supabase.from('tasks').select('id, title, status, completed_at, created_at').eq('assignee_id', me.id),
    supabase.from('checkins').select('date').eq('user_id', me.id).order('date', { ascending: false }).limit(60),
    supabase.from('kudos').select('id').eq('from_user', me.id),
    supabase.from('kudos').select('id, message, emoji, from_user, created_at').eq('to_user', me.id).order('created_at', { ascending: false }).limit(5),
  ]);

  const logs = logsRes.data ?? [];
  const myTasks = tasksRes.data ?? [];
  const checkinDates = new Set((checkinsRes.data ?? []).map((c) => c.date));
  const kudosFrom = (kudosFromRes.data ?? []).length;
  const kudosTo = kudosToRes.data ?? [];

  // Streak
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    if (checkinDates.has(d.toISOString().slice(0, 10))) streak++;
    else if (i > 0) break;
  }

  const completed = myTasks.filter((t) => t.status === 'done').length;
  const total = myTasks.length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="leaf-bg rounded-2xl border border-brand-100 bg-gradient-to-br from-white to-brand-50/40 px-6 py-5">
        <div className="flex items-center gap-4">
          <Avatar name={me.name} color={me.avatar_color} emoji={me.emoji} size="lg" />
          <div>
            <h1 className="text-2xl font-bold">{me.name}</h1>
            <p className="text-sm text-muted-foreground">@{me.username} • Hoạt động riêng của bạn</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card><CardBody>
          <p className="text-3xl font-bold tabular-nums">{streak}</p>
          <p className="text-xs text-muted-foreground">🔥 ngày check-in liên tục</p>
        </CardBody></Card>
        <Card><CardBody>
          <p className="text-3xl font-bold tabular-nums">{completed} / {total}</p>
          <p className="text-xs text-muted-foreground">✅ việc bạn đã hoàn thành</p>
        </CardBody></Card>
        <Card><CardBody>
          <p className="text-3xl font-bold tabular-nums">{kudosFrom}</p>
          <p className="text-xs text-muted-foreground">💚 lời khen bạn đã gửi</p>
        </CardBody></Card>
        <Card><CardBody>
          <p className="text-3xl font-bold tabular-nums">{kudosTo.length}</p>
          <p className="text-xs text-muted-foreground">🌟 lời khen bạn nhận được</p>
        </CardBody></Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Activity log */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Nhật ký hoạt động</CardTitle>
          </CardHeader>
          <CardBody>
            {logs.length === 0 ? (
              <Empty icon="🌱" title="Chưa có hoạt động" hint="Bắt đầu tạo việc đầu tiên đi nhé!" />
            ) : (
              <ul className="space-y-3">
                {logs.map((log) => {
                  const meta = ACTION_META[log.action] ?? { icon: ActivityIcon, color: 'bg-zinc-50 text-zinc-600', label: log.action };
                  const Icon = meta.icon;
                  return (
                    <li key={log.id} className="flex items-start gap-3">
                      <span className={`h-7 w-7 rounded-lg grid place-items-center shrink-0 ${meta.color}`}>
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">{log.summary}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatDate(log.created_at, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                          {' • '}
                          {formatRelative(log.created_at)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-600" /> Lời khen bạn nhận
            </CardTitle>
          </CardHeader>
          <CardBody>
            {kudosTo.length === 0 ? (
              <Empty icon="💚" title="Chưa có lời khen nào" hint="Cố lên! Mọi nỗ lực sẽ được ghi nhận 💪" />
            ) : (
              <ul className="space-y-3">
                {kudosTo.map((k) => {
                  const from = users.find((u) => u.id === k.from_user);
                  return (
                    <li key={k.id} className="text-sm">
                      <div className="flex items-center gap-1.5">
                        <span className="text-lg">{k.emoji}</span>
                        <span className="font-medium text-xs">{from?.name}</span>
                      </div>
                      <p className="italic text-zinc-700 mt-0.5 text-xs">&ldquo;{k.message}&rdquo;</p>
                      <p className="text-[10px] text-muted-foreground">{formatRelative(k.created_at)}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
