'use client';

import { useState, useTransition } from 'react';
import { saveCheckin } from '@/app/actions/checkins';
import { Card, CardBody, CardHeader, CardTitle, Button } from '@/components/ui';
import { toast } from 'sonner';
import type { Checkin } from '@/lib/types';

const MOODS = [
  { v: 5, e: '🤩', l: 'Tuyệt vời' },
  { v: 4, e: '😊', l: 'Vui vẻ' },
  { v: 3, e: '😐', l: 'Bình thường' },
  { v: 2, e: '😕', l: 'Hơi tệ' },
  { v: 1, e: '😩', l: 'Mệt' },
];

export function DailyCheckin({ existing }: { existing: Checkin | null }) {
  const [yesterday, setYesterday] = useState(existing?.yesterday ?? '');
  const [today, setToday] = useState(existing?.today ?? '');
  const [blockers, setBlockers] = useState(existing?.blockers ?? '');
  const [mood, setMood] = useState(existing?.mood ?? 0);
  const [pending, start] = useTransition();
  const [done, setDone] = useState(!!existing);

  function submit() {
    start(async () => {
      const fd = new FormData();
      fd.set('yesterday', yesterday);
      fd.set('today', today);
      fd.set('blockers', blockers);
      fd.set('mood', mood.toString());
      const res = await saveCheckin(fd);
      if (res?.ok) {
        toast.success('Đã lưu check-in. Streak +1! 🔥');
        setDone(true);
      } else {
        toast.error(res?.error || 'Lưu thất bại');
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>📝 Check-in hôm nay</CardTitle>
      </CardHeader>
      <CardBody className="space-y-3">
        <div className="flex items-center gap-1">
          {MOODS.map((m) => (
            <button
              key={m.v}
              type="button"
              onClick={() => setMood(m.v)}
              title={m.l}
              className={`h-9 w-9 rounded-lg text-lg transition ${
                mood === m.v ? 'bg-brand-100 scale-110' : 'hover:bg-zinc-100'
              }`}
            >
              {m.e}
            </button>
          ))}
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground">Hôm qua làm gì?</label>
          <textarea
            value={yesterday}
            onChange={(e) => setYesterday(e.target.value)}
            rows={2}
            className="mt-1 w-full text-sm rounded-lg border border-zinc-200 px-2 py-1.5 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
            placeholder="Vd: Họp với UBND xã..."
          />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground">Hôm nay sẽ làm gì?</label>
          <textarea
            value={today}
            onChange={(e) => setToday(e.target.value)}
            rows={2}
            className="mt-1 w-full text-sm rounded-lg border border-zinc-200 px-2 py-1.5 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
            placeholder="Vd: Hoàn thiện kế hoạch tuần..."
          />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground">Có gì đang stuck?</label>
          <textarea
            value={blockers}
            onChange={(e) => setBlockers(e.target.value)}
            rows={1}
            className="mt-1 w-full text-sm rounded-lg border border-zinc-200 px-2 py-1.5 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
            placeholder="Vd: đang chờ feedback từ..."
          />
        </div>

        <Button onClick={submit} disabled={pending} className="w-full">
          {pending ? 'Đang lưu...' : done ? 'Cập nhật check-in' : 'Lưu check-in'}
        </Button>
      </CardBody>
    </Card>
  );
}
