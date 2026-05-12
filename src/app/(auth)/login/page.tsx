import { LoginForm } from './login-form';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  return (
    <main className="min-h-screen leaf-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white text-2xl shadow-lg shadow-brand-500/30 mb-4">
            🌿
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Mùa Hè Xanh 2026</h1>
          <p className="text-sm text-muted-foreground mt-1">Campaign Hub — Nơi 3 leader cùng quản lý chiến dịch</p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
          <LoginForm next={next} />
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Chỉ dành cho team leader. Nếu quên mã khoá, liên hệ admin.
        </p>
      </div>
    </main>
  );
}
