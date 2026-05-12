import { getCurrentUser } from '@/lib/dal';
import { supabaseAdmin } from '@/lib/supabase';
import { Sidebar } from '@/components/sidebar';
import { MobileNav } from '@/components/mobile-nav';
import { UserMenu } from '@/components/user-menu';
import { NotificationsBell } from '@/components/notifications-bell';
import { CommandPalette } from '@/components/command-palette';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  const supabase = supabaseAdmin();

  // Notifications (last 20)
  const { data: notifications } = await supabase
    .from('notifications')
    .select('id, type, body, target_url, read_at, created_at')
    .eq('recipient_id', user.id)
    .order('created_at', { ascending: false })
    .limit(20);

  // Quick-search index for Cmd+K (titles only)
  const [tasksRes, decisionsRes, meetingsRes, docsRes] = await Promise.all([
    supabase.from('tasks').select('id, title').order('updated_at', { ascending: false }).limit(50),
    supabase.from('decisions').select('id, title').order('decided_at', { ascending: false }).limit(50),
    supabase.from('meetings').select('id, title').order('held_at', { ascending: false }).limit(50),
    supabase.from('documents').select('id, title').order('created_at', { ascending: false }).limit(50),
  ]);

  const search = [
    ...(tasksRes.data ?? []).map((t) => ({ id: t.id, type: 'task' as const, title: t.title, url: `/tasks?focus=${t.id}` })),
    ...(decisionsRes.data ?? []).map((d) => ({ id: d.id, type: 'decision' as const, title: d.title, url: `/decisions?focus=${d.id}` })),
    ...(meetingsRes.data ?? []).map((m) => ({ id: m.id, type: 'meeting' as const, title: m.title, url: `/meetings?focus=${m.id}` })),
    ...(docsRes.data ?? []).map((d) => ({ id: d.id, type: 'document' as const, title: d.title, url: `/documents?focus=${d.id}` })),
  ];

  return (
    <div className="min-h-screen flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="lg:hidden h-9 w-9 rounded-xl bg-brand-500 text-white grid place-items-center text-lg">
              🌿
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight">Mùa Hè Xanh 2026</p>
              <p className="text-[11px] text-muted-foreground">Campaign Hub</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                const ev = new KeyboardEvent('keydown', { key: 'k', metaKey: true });
                document.dispatchEvent(ev);
              }}
              className="hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-sm text-zinc-600 transition"
            >
              <span className="text-zinc-400">🔍</span>
              <span>Tìm kiếm...</span>
              <kbd className="ml-2 text-[10px] px-1.5 py-0.5 rounded border border-zinc-300 bg-white text-zinc-500 font-mono">
                Ctrl K
              </kbd>
            </button>
            <NotificationsBell initial={notifications ?? []} />
            <UserMenu user={user} />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      <MobileNav />
      <CommandPalette search={search} />
    </div>
  );
}
