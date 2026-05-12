'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  CheckSquare,
  Target,
  Users,
  FolderOpen,
  Activity,
  Sparkles,
} from 'lucide-react';

const NAV = [
  { href: '/dashboard',  label: 'Tổng quan',  icon: LayoutDashboard },
  { href: '/tasks',      label: 'Công việc',  icon: CheckSquare },
  { href: '/decisions',  label: 'Quyết định', icon: Target },
  { href: '/meetings',   label: 'Họp',        icon: Users },
  { href: '/documents',  label: 'Tài liệu',   icon: FolderOpen },
  { href: '/kudos',      label: 'Khen team',  icon: Sparkles },
  { href: '/me',         label: 'Hoạt động',  icon: Activity },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-zinc-200 bg-white">
      <div className="px-5 h-16 flex items-center gap-2.5 border-b border-zinc-200">
        <div className="h-9 w-9 rounded-xl bg-brand-500 text-white grid place-items-center text-lg shadow-sm shadow-brand-500/20">
          🌿
        </div>
        <div className="leading-tight">
          <p className="font-semibold text-sm">Mùa Hè Xanh</p>
          <p className="text-[11px] text-muted-foreground">2026 — Campaign Hub</p>
        </div>
      </div>

      <nav className="p-3 space-y-1 flex-1">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 h-9 px-3 rounded-lg text-sm font-medium transition',
                active
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              )}
            >
              <Icon className={cn('h-4 w-4', active && 'text-brand-600')} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-zinc-200 text-[11px] text-muted-foreground">
        Mẹo: nhấn <kbd className="px-1.5 py-0.5 rounded bg-zinc-100 border border-zinc-200 text-zinc-700 font-mono">Ctrl K</kbd> để search nhanh
      </div>
    </aside>
  );
}
