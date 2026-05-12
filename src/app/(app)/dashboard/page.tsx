import Link from 'next/link';
import { getCurrentUser, getAllUsers } from '@/lib/dal';
import { supabaseAdmin } from '@/lib/supabase';
import { pickDailyIndex, FALLBACK_QUOTES } from '@/lib/motivation';
import { Card, CardBody, CardHeader, CardTitle, Empty } from '@/components/ui';
import { Avatar } from '@/components/avatar';
import { formatRelative, formatDate, priorityLabel } from '@/lib/utils';
import {
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
  Flame,
  Sparkles,
} from 'lucide-react';
import { DashboardCharts } from './charts';
import { DailyCheckin } from './daily-checkin';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const users = await getAllUsers();
  const supabase = supabaseAdmin();

  // ---------- Fetch in parallel ----------
  const [
    campaignRes,
    tasksRes,
    milestonesRes,
    activityRes,
    quotesRes,
    myCheckinRes,
    myStreakRes,
    todayKudosRes,
  ] = await Promise.all([
    supabase.from('campaign_info').select('*').eq('id', 1).single(),
    supabase.from('tasks').select('id, title, status, priority, due_date, completed_at, assignee_id, created_at'),
    supabase.from('milestones').select('*').order('position', { ascending: true }),
    supabase
      .from('activity_logs')
      .select('id, action, entity_type, summary, created_at, actor_id')
      .order('created_at', { ascending: false })
      .limit(10),
    supabase.from('quotes').select('text, author'),
    supabase
      .from('checkins')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', new Date().toISOString().slice(0, 10))
      .maybeSingle(),
    supabase
      .from('checkins')
      .select('date')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(60),
    supabase
      .from('kudos')
      .select('id, message, emoji, from_user, to_user, created_at')
      .order('created_at', { ascending: false })
      .limit(5),
  ]);

  const campaign = campaignRes.data;
  const tasks = tasksRes.data ?? [];
  const milestones = milestonesRes.data ?? [];
  const activity = activityRes.data ?? [];
  const quotes = quotesRes.data ?? [];
  const myCheckin = myCheckinRes.data;
  const recentKudos = todayKudosRes.data ?? [];

  // ---------- Stats ----------
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const now = Date.now();
  const overdue = tasks.filter(
    (t) => t.status !== 'done' && t.due_date && new Date(t.due_date).getTime() < now
  ).length;
  const dueSoon = tasks
    .filter(
      (t) =>
        t.status !== 'done' &&
        t.due_date &&
        new Date(t.due_date).getTime() >= now &&
        new Date(t.due_date).getTime() < now + 7 * 24 * 3600 * 1000
    )
    .sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime())
    .slice(0, 5);
  const completion = total > 0 ? Math.round((done / total) * 100) : 0;

  // Workload per user
  const workload = users.map((u) => {
    const userTasks = tasks.filter((t) => t.assignee_id === u.id && t.status !== 'done');
    return { user: u, count: userTasks.length };
  });

  // Status breakdown for chart
  const statusBreakdown = [
    { name: 'Cần làm', value: tasks.filter((t) => t.status === 'todo').length, color: '#a1a1aa' },
    { name: 'Đang làm', value: tasks.filter((t) => t.status === 'doing').length, color: '#3b82f6' },
    { name: 'Đang xem', value: tasks.filter((t) => t.status === 'review').length, color: '#f59e0b' },
    { name: 'Hoàn thành', value: done, color: '#22c55e' },
  ];

  // Daily quote
  const quotePool = quotes.length > 0 ? quotes : FALLBACK_QUOTES;
  const quote = quotePool[pickDailyIndex(quotePool.length)];

  // Streak — consecutive days from today backwards
  const checkinDates = new Set((myStreakRes.data ?? []).map((c) => c.date));
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    if (checkinDates.has(ds)) streak++;
    else if (i > 0) break;
  }

  // Campaign timeline progress
  const start = campaign?.start_date ? new Date(campaign.start_date) : null;
  const end = campaign?.end_date ? new Date(campaign.end_date) : null;
  let timeProgress = 0;
  if (start && end) {
    const total_ = end.getTime() - start.getTime();
    const elapsed = Math.max(0, Math.min(total_, Date.now() - start.getTime()));
    timeProgress = Math.round((elapsed / total_) * 100);
  }

  return (
    <div className="space-y-6">
      {/* Greeting + Quote */}
      <div className="leaf-bg rounded-2xl border border-brand-100 bg-gradient-to-br from-white to-brand-50/50 px-6 py-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Chào {user.name} {user.emoji ?? '👋'}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Hôm nay là {formatDate(new Date(), { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
            </p>
          </div>
          {streak > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-orange-50 border border-orange-200 text-orange-700">
              <Flame className="h-5 w-5" />
              <div>
                <p className="font-bold text-sm leading-tight">{streak} ngày</p>
                <p className="text-[11px] leading-tight">check-in liên tục</p>
              </div>
            </div>
          )}
        </div>

        <blockquote className="mt-4 text-sm italic text-zinc-700 border-l-2 border-brand-400 pl-3">
          &ldquo;{quote.text}&rdquo;
          {quote.author && <span className="not-italic text-muted-foreground"> — {quote.author}</span>}
        </blockquote>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          icon={<TrendingUp className="h-5 w-5" />}
          label="Tổng công việc"
          value={total.toString()}
          color="brand"
        />
        <KpiCard
          icon={<CheckCircle2 className="h-5 w-5" />}
          label="Đã hoàn thành"
          value={`${done} / ${total}`}
          color="green"
          extra={`${completion}%`}
        />
        <KpiCard
          icon={<Clock className="h-5 w-5" />}
          label="Sắp đến hạn"
          value={dueSoon.length.toString()}
          color="amber"
          extra="trong 7 ngày"
        />
        <KpiCard
          icon={<AlertTriangle className="h-5 w-5" />}
          label="Quá hạn"
          value={overdue.toString()}
          color={overdue > 0 ? 'red' : 'zinc'}
        />
      </div>

      {/* Campaign progress + Check-in */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Tiến độ chiến dịch</CardTitle>
            {campaign?.start_date && campaign.end_date && (
              <span className="text-xs text-muted-foreground">
                {formatDate(campaign.start_date)} → {formatDate(campaign.end_date)}
              </span>
            )}
          </CardHeader>
          <CardBody>
            {/* Timeline bar */}
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                <span>Thời gian</span>
                <span>{timeProgress}%</span>
              </div>
              <div className="h-2 rounded-full bg-zinc-100 overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all"
                  style={{ width: `${timeProgress}%` }}
                />
              </div>
            </div>
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1.5">
                <span>Công việc hoàn thành</span>
                <span>{completion}%</span>
              </div>
              <div className="h-2 rounded-full bg-zinc-100 overflow-hidden">
                <div
                  className="h-full bg-brand-500 transition-all"
                  style={{ width: `${completion}%` }}
                />
              </div>
            </div>

            {/* Milestones */}
            {milestones.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Chưa có milestone. Thêm vào để theo dõi các mốc lớn của chiến dịch.
              </p>
            ) : (
              <div className="space-y-2">
                {milestones.map((m) => {
                  const dotColor =
                    m.status === 'completed' ? 'bg-brand-500' :
                    m.status === 'in_progress' ? 'bg-blue-500' : 'bg-zinc-300';
                  return (
                    <div key={m.id} className="flex items-center gap-3 text-sm">
                      <span className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />
                      <span className="flex-1">{m.title}</span>
                      {m.due_date && (
                        <span className="text-xs text-muted-foreground">{formatDate(m.due_date)}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardBody>
        </Card>

        <DailyCheckin existing={myCheckin} />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <DashboardCharts statusBreakdown={statusBreakdown} workload={workload} />
      </div>

      {/* Tasks due soon + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Việc sắp đến hạn</CardTitle>
            <Link href="/tasks" className="text-xs text-brand-700 hover:underline">
              Xem tất cả →
            </Link>
          </CardHeader>
          <CardBody>
            {dueSoon.length === 0 ? (
              <Empty icon="✨" title="Không có việc nào sắp đến hạn" hint="Khá thoải mái đó!" />
            ) : (
              <ul className="space-y-2">
                {dueSoon.map((t) => {
                  const assignee = users.find((u) => u.id === t.assignee_id);
                  const p = priorityLabel(t.priority);
                  return (
                    <li key={t.id} className="flex items-center gap-3 py-2 border-b border-zinc-100 last:border-0">
                      <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ring-1 ring-inset ${p.color}`}>{p.label}</span>
                      <span className="flex-1 text-sm">{t.title}</span>
                      {assignee && <Avatar name={assignee.name} color={assignee.avatar_color} emoji={assignee.emoji} size="xs" />}
                      <span className="text-xs text-muted-foreground tabular-nums">{formatRelative(t.due_date)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hoạt động gần đây</CardTitle>
          </CardHeader>
          <CardBody>
            {activity.length === 0 ? (
              <Empty icon="🌱" title="Chưa có hoạt động" hint="Bắt đầu tạo việc đầu tiên đi nhé!" />
            ) : (
              <ul className="space-y-3">
                {activity.map((a) => {
                  const actor = users.find((u) => u.id === a.actor_id);
                  return (
                    <li key={a.id} className="flex items-start gap-2.5">
                      {actor && <Avatar name={actor.name} color={actor.avatar_color} emoji={actor.emoji} size="xs" />}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm truncate">{a.summary}</p>
                        <p className="text-[11px] text-muted-foreground">{formatRelative(a.created_at)}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Workload heatmap + Recent kudos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Khối lượng công việc theo người</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            {workload.map(({ user: u, count }) => {
              const max = Math.max(...workload.map((w) => w.count), 5);
              const pct = (count / max) * 100;
              return (
                <div key={u.id} className="flex items-center gap-3">
                  <Avatar name={u.name} color={u.avatar_color} emoji={u.emoji} size="sm" />
                  <span className="text-sm w-24 truncate">{u.name}</span>
                  <div className="flex-1 h-2 bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium tabular-nums w-8 text-right">{count}</span>
                </div>
              );
            })}
            <p className="text-[11px] text-muted-foreground mt-2">
              Số việc đang mở (chưa hoàn thành) — ai quá tải cần nhờ hỗ trợ?
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-600" /> Kudos gần đây
            </CardTitle>
            <Link href="/kudos" className="text-xs text-brand-700 hover:underline">
              Gửi kudos →
            </Link>
          </CardHeader>
          <CardBody>
            {recentKudos.length === 0 ? (
              <Empty icon="💚" title="Chưa có lời khen nào" hint="Bắt đầu khen team đi nào!" />
            ) : (
              <ul className="space-y-3">
                {recentKudos.map((k) => {
                  const from = users.find((u) => u.id === k.from_user);
                  const to = users.find((u) => u.id === k.to_user);
                  return (
                    <li key={k.id} className="flex items-start gap-2.5">
                      <span className="text-xl">{k.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm">
                          <span className="font-medium">{from?.name}</span>
                          <span className="text-muted-foreground"> khen </span>
                          <span className="font-medium">{to?.name}</span>
                        </p>
                        <p className="text-xs text-zinc-600 italic mt-0.5">&ldquo;{k.message}&rdquo;</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{formatRelative(k.created_at)}</p>
                      </div>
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

function KpiCard({
  icon, label, value, color, extra,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: 'brand' | 'green' | 'amber' | 'red' | 'zinc';
  extra?: string;
}) {
  const colors = {
    brand: 'bg-brand-50 text-brand-700 ring-brand-100',
    green: 'bg-green-50 text-green-700 ring-green-100',
    amber: 'bg-amber-50 text-amber-700 ring-amber-100',
    red:   'bg-red-50 text-red-700 ring-red-100',
    zinc:  'bg-zinc-50 text-zinc-700 ring-zinc-100',
  };
  return (
    <Card>
      <CardBody className="!pt-5">
        <div className="flex items-center justify-between mb-2">
          <span className={`h-9 w-9 grid place-items-center rounded-lg ring-1 ring-inset ${colors[color]}`}>
            {icon}
          </span>
          {extra && <span className="text-xs font-medium text-muted-foreground">{extra}</span>}
        </div>
        <p className="text-2xl font-bold tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardBody>
    </Card>
  );
}
