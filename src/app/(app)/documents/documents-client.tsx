'use client';

import { useState, useTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Plus, X, ExternalLink, Trash2, FileText, Table2, Presentation, FolderOpen, Search } from 'lucide-react';
import { Button, Card, CardBody, Empty } from '@/components/ui';
import { Avatar } from '@/components/avatar';
import { createDocument, deleteDocument } from '@/app/actions/documents';
import { formatRelative } from '@/lib/utils';
import type { DocumentItem, User } from '@/lib/types';

const TYPE_META: Record<string, { icon: React.ComponentType<{ className?: string }>; label: string; color: string }> = {
  drive:  { icon: FolderOpen,    label: 'Drive',    color: 'bg-yellow-50 text-yellow-700' },
  doc:    { icon: FileText,      label: 'Doc',      color: 'bg-blue-50 text-blue-700' },
  sheet:  { icon: Table2,        label: 'Sheet',    color: 'bg-green-50 text-green-700' },
  slide:  { icon: Presentation,  label: 'Slide',    color: 'bg-orange-50 text-orange-700' },
  notion: { icon: FileText,      label: 'Notion',   color: 'bg-zinc-50 text-zinc-700' },
  figma:  { icon: FileText,      label: 'Figma',    color: 'bg-purple-50 text-purple-700' },
  link:   { icon: ExternalLink,  label: 'Link',     color: 'bg-zinc-50 text-zinc-600' },
};

export function DocumentsClient({
  initial, users, autoOpenNew,
}: { initial: DocumentItem[]; users: User[]; autoOpenNew?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [pending, start] = useTransition();

  useEffect(() => { if (autoOpenNew) setOpen(true); }, [autoOpenNew]);

  const filtered = initial.filter((d) =>
    !q ||
    d.title.toLowerCase().includes(q.toLowerCase()) ||
    d.description?.toLowerCase().includes(q.toLowerCase()) ||
    d.tags.some((t) => t.toLowerCase().includes(q.toLowerCase()))
  );

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = await createDocument(fd);
      if (res?.ok) {
        toast.success('Đã thêm tài liệu');
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res?.error || 'Có lỗi');
      }
    });
  }

  function handleDelete(id: string) {
    if (!confirm('Xoá tài liệu này khỏi danh sách?')) return;
    start(async () => { await deleteDocument(id); router.refresh(); });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold">Tài liệu</h1>
          <p className="text-sm text-muted-foreground">Tổng hợp link Drive / Sheet / Doc / Notion để không phải đi tìm</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> Thêm tài liệu
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm theo tiêu đề, mô tả hoặc tag..."
          className="w-full h-10 pl-9 pr-3 rounded-lg border border-zinc-200 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none text-sm"
        />
      </div>

      {filtered.length === 0 ? (
        <Empty icon="📁" title={initial.length === 0 ? 'Chưa có tài liệu' : 'Không tìm thấy'} hint="Thêm link Drive/Sheet đầu tiên để team dùng chung" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((d) => {
            const author = users.find((u) => u.id === d.added_by);
            const meta = TYPE_META[d.doc_type] ?? TYPE_META.link;
            const Icon = meta.icon;
            return (
              <Card key={d.id} className="hover:shadow-md transition group">
                <CardBody className="!pt-4">
                  <div className="flex items-start gap-2">
                    <span className={`h-8 w-8 rounded-lg grid place-items-center shrink-0 ${meta.color}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <a
                        href={d.url} target="_blank" rel="noopener noreferrer"
                        className="font-medium hover:text-brand-700 flex items-center gap-1.5 truncate"
                      >
                        <span className="truncate">{d.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 opacity-0 group-hover:opacity-100 transition" />
                      </a>
                      {d.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{d.description}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDelete(d.id)}
                      className="text-zinc-400 hover:text-red-500 transition opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {d.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {d.tags.map((tag) => (
                        <span key={tag} className="text-[10px] text-brand-700 bg-brand-50 rounded px-1.5 py-0.5">#{tag}</span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3 text-[11px] text-muted-foreground">
                    <span>{meta.label}</span>
                    {author && (
                      <span className="flex items-center gap-1">
                        <Avatar name={author.name} color={author.avatar_color} emoji={author.emoji} size="xs" />
                        {formatRelative(d.created_at)}
                      </span>
                    )}
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm grid place-items-center p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-zinc-200" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h2 className="text-base font-semibold">Thêm tài liệu</h2>
              <button onClick={() => setOpen(false)} className="h-8 w-8 grid place-items-center rounded-lg hover:bg-zinc-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={submit} className="p-5 space-y-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Tiêu đề *</label>
                <input
                  name="title" required autoFocus
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  placeholder="VD: Kế hoạch tổng thể chiến dịch"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">URL *</label>
                <input
                  name="url" type="url" required
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  placeholder="https://docs.google.com/..."
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Mô tả</label>
                <textarea
                  name="description" rows={2}
                  className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none resize-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Tags (cách nhau bởi dấu phẩy)</label>
                <input
                  name="tags"
                  className="mt-1 w-full h-10 px-3 rounded-lg border border-zinc-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 outline-none"
                  placeholder="vd: kế hoạch, ngân sách"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Huỷ</Button>
                <Button type="submit" disabled={pending}>{pending ? 'Đang lưu...' : 'Thêm'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
