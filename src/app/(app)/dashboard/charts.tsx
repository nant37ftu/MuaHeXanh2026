'use client';

import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import { Card, CardBody, CardHeader, CardTitle } from '@/components/ui';
import type { User } from '@/lib/types';

type Workload = { user: User; count: number };

export function DashboardCharts({
  statusBreakdown,
  workload,
}: {
  statusBreakdown: { name: string; value: number; color: string }[];
  workload: Workload[];
}) {
  const totalTasks = statusBreakdown.reduce((s, x) => s + x.value, 0);

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Phân bổ trạng thái</CardTitle>
        </CardHeader>
        <CardBody className="!pt-0">
          {totalTasks === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Chưa có dữ liệu</p>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {statusBreakdown.map((s, i) => (
                      <Cell key={i} fill={s.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <ul className="grid grid-cols-2 gap-2 text-xs">
            {statusBreakdown.map((s) => (
              <li key={s.name} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                <span>{s.name}: <strong>{s.value}</strong></span>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Phân công việc theo người (đang mở)</CardTitle>
        </CardHeader>
        <CardBody className="!pt-0">
          {workload.every((w) => w.count === 0) ? (
            <p className="text-sm text-muted-foreground text-center py-8">Chưa có việc đang mở</p>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={workload.map((w) => ({ name: w.user.name, count: w.count, fill: w.user.avatar_color }))}
                  margin={{ left: -16, right: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardBody>
      </Card>
    </>
  );
}
