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
} from 'lucide-react';

const ITEMS = [
  { href: '/dashboard',  label: 'Tổng quan',  icon: LayoutDashboard },
  { href: '/tasks',      label: 'Việc',       icon: CheckSquare },
  { href: '/decisions',  label: 'Quyết định', icon: Target },
  { href: '/meetings',   label: 'Họp',        icon: Users },
  { href: '/documents',  label: 'Tài liệu',   icon: FolderOpen },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-zinc-200">
      <ul className="grid grid-cols-5">
        {ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-medium transition',
                  active ? 'text-brand-700' : 'text-zinc-500'
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
