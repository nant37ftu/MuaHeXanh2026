import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date | null | undefined, opts?: Intl.DateTimeFormatOptions) {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    ...opts,
  }).format(d);
}

export function formatDateTime(date: string | Date | null | undefined) {
  return formatDate(date, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelative(date: string | Date | null | undefined): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  const diff = Date.now() - d.getTime();
  const abs = Math.abs(diff);
  const future = diff < 0;

  const min = 60_000;
  const hr = 60 * min;
  const day = 24 * hr;

  if (abs < min) return future ? 'sắp tới' : 'vừa xong';
  if (abs < hr)  return `${Math.floor(abs / min)} phút ${future ? 'nữa' : 'trước'}`;
  if (abs < day) return `${Math.floor(abs / hr)} giờ ${future ? 'nữa' : 'trước'}`;
  if (abs < 7 * day) return `${Math.floor(abs / day)} ngày ${future ? 'nữa' : 'trước'}`;
  return formatDate(d);
}

export function priorityLabel(p: string): { label: string; color: string } {
  switch (p) {
    case 'p0': return { label: 'Khẩn',      color: 'bg-red-100 text-red-700 ring-red-200' };
    case 'p1': return { label: 'Cao',       color: 'bg-orange-100 text-orange-700 ring-orange-200' };
    case 'p2': return { label: 'Trung bình', color: 'bg-blue-100 text-blue-700 ring-blue-200' };
    case 'p3': return { label: 'Thấp',      color: 'bg-zinc-100 text-zinc-700 ring-zinc-200' };
    default:   return { label: p,            color: 'bg-zinc-100 text-zinc-700 ring-zinc-200' };
  }
}

export function statusLabel(s: string): { label: string; color: string } {
  switch (s) {
    case 'todo':   return { label: 'Cần làm',   color: 'bg-zinc-100 text-zinc-700' };
    case 'doing':  return { label: 'Đang làm',  color: 'bg-blue-100 text-blue-700' };
    case 'review': return { label: 'Đang xem',  color: 'bg-amber-100 text-amber-700' };
    case 'done':   return { label: 'Hoàn thành', color: 'bg-green-100 text-green-700' };
    default:       return { label: s,            color: 'bg-zinc-100 text-zinc-700' };
  }
}

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .slice(-2)
    .join('')
    .toUpperCase();
}
