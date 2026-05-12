'use client';

import { useState, useEffect, useRef, useTransition } from 'react';
import { Bell } from 'lucide-react';
import Link from 'next/link';
import { cn, formatRelative } from '@/lib/utils';
import { markNotificationsRead } from '@/app/actions/notifications';

type Notif = {
  id: string;
  type: string;
  body: string;
  target_url: string | null;
  read_at: string | null;
  created_at: string;
};

export function NotificationsBell({ initial }: { initial: Notif[] }) {
  const [open, setOpen] = useState(false);
  const [items] = useState(initial);
  const [, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const unread = items.filter((n) => !n.read_at).length;

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  function handleOpen() {
    setOpen((v) => {
      const nextOpen = !v;
      if (nextOpen && unread > 0) {
        startTransition(() => markNotificationsRead());
      }
      return nextOpen;
    });
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={handleOpen}
        className="relative h-9 w-9 grid place-items-center rounded-full hover:bg-zinc-100 transition"
        aria-label="Thông báo"
      >
        <Bell className="h-4 w-4 text-zinc-600" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 h-4 min-w-4 px-1 grid place-items-center rounded-full bg-red-500 text-white text-[10px] font-medium">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 w-80 max-h-96 overflow-y-auto rounded-xl bg-white border border-zinc-200 shadow-lg z-50">
          <div className="px-3 py-2.5 border-b border-zinc-100 flex items-center justify-between">
            <span className="text-sm font-semibold">Thông báo</span>
            {items.length > 0 && (
              <span className="text-xs text-muted-foreground">{unread} chưa đọc</span>
            )}
          </div>
          {items.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-muted-foreground">
              🌿 Chưa có thông báo nào
            </div>
          ) : (
            <ul>
              {items.slice(0, 20).map((n) => {
                const inner = (
                  <div className="px-3 py-2.5 hover:bg-zinc-50 transition">
                    <p className={cn('text-sm', !n.read_at && 'font-medium')}>{n.body}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      {formatRelative(n.created_at)}
                    </p>
                  </div>
                );
                return (
                  <li key={n.id} className="border-b border-zinc-100 last:border-0">
                    {n.target_url ? (
                      <Link href={n.target_url} onClick={() => setOpen(false)}>{inner}</Link>
                    ) : inner}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
