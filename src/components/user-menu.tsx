'use client';

import { useState, useRef, useEffect } from 'react';
import { LogOut, User as UserIcon } from 'lucide-react';
import Link from 'next/link';
import { Avatar } from './avatar';
import { logoutAction } from '@/app/actions/auth';
import type { User } from '@/lib/types';

export function UserMenu({ user }: { user: User }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 h-9 pl-1 pr-3 rounded-full hover:bg-zinc-100 transition"
      >
        <Avatar name={user.name} color={user.avatar_color} emoji={user.emoji} size="sm" />
        <span className="text-sm font-medium hidden sm:inline">{user.name}</span>
      </button>

      {open && (
        <div className="absolute right-0 top-11 w-56 rounded-xl bg-white border border-zinc-200 shadow-lg overflow-hidden z-50">
          <div className="px-3 py-3 border-b border-zinc-100">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs text-muted-foreground">@{user.username}</p>
          </div>
          <Link
            href="/me"
            className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-zinc-50"
            onClick={() => setOpen(false)}
          >
            <UserIcon className="h-4 w-4" /> Hoạt động của tôi
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" /> Đăng xuất
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
