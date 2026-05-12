'use client';

import { useActionState } from 'react';
import { loginAction, type LoginState } from '@/app/actions/auth';

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, undefined);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next || '/dashboard'} />

      <div>
        <label htmlFor="username" className="block text-sm font-medium mb-1.5">
          Tên đăng nhập
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          required
          placeholder="vd: chinh, sang, quynh"
          className="w-full h-11 px-3 rounded-lg border border-zinc-300 bg-white placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition"
        />
      </div>

      <div>
        <label htmlFor="passcode" className="block text-sm font-medium mb-1.5">
          Mã khoá
        </label>
        <input
          id="passcode"
          name="passcode"
          type="password"
          autoComplete="current-password"
          required
          className="w-full h-11 px-3 rounded-lg border border-zinc-300 bg-white placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition"
        />
      </div>

      {state?.error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full h-11 rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-medium transition shadow-sm"
      >
        {pending ? 'Đang đăng nhập...' : 'Đăng nhập'}
      </button>
    </form>
  );
}
