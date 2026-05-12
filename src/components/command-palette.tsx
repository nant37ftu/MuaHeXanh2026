'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Command } from 'cmdk';
import {
  LayoutDashboard,
  CheckSquare,
  Target,
  Users,
  FolderOpen,
  Plus,
  Sparkles,
  Activity,
  LogOut,
  Search,
} from 'lucide-react';
import { logoutAction } from '@/app/actions/auth';

type SearchItem = {
  id: string;
  type: 'task' | 'decision' | 'meeting' | 'document';
  title: string;
  url: string;
};

export function CommandPalette({ search }: { search: SearchItem[] }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  function go(url: string) {
    setOpen(false);
    router.push(url);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm grid place-items-start pt-[15vh] px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-zinc-200 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Quick search" className="">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-zinc-100">
            <Search className="h-4 w-4 text-zinc-400" />
            <Command.Input
              placeholder="Tìm kiếm hoặc gõ một lệnh..."
              className="flex-1 outline-none bg-transparent text-sm placeholder:text-zinc-400"
            />
            <kbd className="text-[10px] px-1.5 py-0.5 rounded border border-zinc-200 bg-zinc-50 text-zinc-500 font-mono">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="px-3 py-6 text-center text-sm text-muted-foreground">
              Không tìm thấy kết quả nào.
            </Command.Empty>

            <Command.Group heading="Đi nhanh" className="text-[11px] text-muted-foreground px-2 pt-2">
              <Item icon={<LayoutDashboard className="h-4 w-4" />} label="Tổng quan" onSelect={() => go('/dashboard')} />
              <Item icon={<CheckSquare className="h-4 w-4" />} label="Công việc" onSelect={() => go('/tasks')} />
              <Item icon={<Target className="h-4 w-4" />} label="Quyết định" onSelect={() => go('/decisions')} />
              <Item icon={<Users className="h-4 w-4" />} label="Họp" onSelect={() => go('/meetings')} />
              <Item icon={<FolderOpen className="h-4 w-4" />} label="Tài liệu" onSelect={() => go('/documents')} />
              <Item icon={<Sparkles className="h-4 w-4" />} label="Khen team" onSelect={() => go('/kudos')} />
              <Item icon={<Activity className="h-4 w-4" />} label="Hoạt động của tôi" onSelect={() => go('/me')} />
            </Command.Group>

            <Command.Group heading="Tạo mới" className="text-[11px] text-muted-foreground px-2 pt-2">
              <Item icon={<Plus className="h-4 w-4" />} label="Tạo công việc mới" onSelect={() => go('/tasks?new=1')} />
              <Item icon={<Plus className="h-4 w-4" />} label="Ghi quyết định mới" onSelect={() => go('/decisions?new=1')} />
              <Item icon={<Plus className="h-4 w-4" />} label="Thêm cuộc họp" onSelect={() => go('/meetings?new=1')} />
              <Item icon={<Plus className="h-4 w-4" />} label="Thêm tài liệu" onSelect={() => go('/documents?new=1')} />
              <Item icon={<Plus className="h-4 w-4" />} label="Gửi kudos cho team" onSelect={() => go('/kudos?new=1')} />
            </Command.Group>

            {search.length > 0 && (
              <Command.Group heading="Tìm trong dữ liệu" className="text-[11px] text-muted-foreground px-2 pt-2">
                {search.slice(0, 20).map((s) => (
                  <Item
                    key={s.id}
                    icon={<TypeIcon t={s.type} />}
                    label={s.title}
                    hint={typeLabel(s.type)}
                    onSelect={() => go(s.url)}
                  />
                ))}
              </Command.Group>
            )}

            <Command.Group heading="Khác" className="text-[11px] text-muted-foreground px-2 pt-2">
              <Item
                icon={<LogOut className="h-4 w-4 text-red-500" />}
                label="Đăng xuất"
                onSelect={async () => {
                  setOpen(false);
                  await logoutAction();
                }}
              />
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}

function Item({
  icon,
  label,
  hint,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: string;
  onSelect: () => void;
}) {
  return (
    <Command.Item
      onSelect={onSelect}
      className="flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer aria-selected:bg-brand-50 aria-selected:text-brand-800 text-sm"
    >
      <span className="text-zinc-500">{icon}</span>
      <span className="flex-1">{label}</span>
      {hint && <span className="text-[11px] text-muted-foreground">{hint}</span>}
    </Command.Item>
  );
}

function TypeIcon({ t }: { t: SearchItem['type'] }) {
  const C = { task: CheckSquare, decision: Target, meeting: Users, document: FolderOpen }[t];
  return <C className="h-4 w-4" />;
}

function typeLabel(t: SearchItem['type']) {
  return { task: 'Công việc', decision: 'Quyết định', meeting: 'Họp', document: 'Tài liệu' }[t];
}
