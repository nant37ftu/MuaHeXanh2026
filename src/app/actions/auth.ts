'use server';

import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';
import { supabaseAdmin } from '@/lib/supabase';
import { createSession, destroySession } from '@/lib/session';

export type LoginState = { error?: string } | undefined;

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const username = String(formData.get('username') || '').trim().toLowerCase();
  const passcode = String(formData.get('passcode') || '');
  const next = String(formData.get('next') || '/dashboard');

  if (!username || !passcode) {
    return { error: 'Vui lòng nhập đầy đủ tên đăng nhập và mã khoá.' };
  }

  const supabase = supabaseAdmin();
  const { data: user, error } = await supabase
    .from('users')
    .select('id, name, username, passcode_hash')
    .eq('username', username)
    .maybeSingle();

  if (error || !user) {
    return { error: 'Tên đăng nhập hoặc mã khoá không đúng.' };
  }

  const ok = await bcrypt.compare(passcode, user.passcode_hash);
  if (!ok) {
    return { error: 'Tên đăng nhập hoặc mã khoá không đúng.' };
  }

  await createSession({
    userId: user.id,
    username: user.username,
    name: user.name,
  });

  // Log activity
  await supabase.from('activity_logs').insert({
    actor_id: user.id,
    action: 'login',
    entity_type: 'session',
    summary: `${user.name} đã đăng nhập`,
  });

  redirect(next.startsWith('/') ? next : '/dashboard');
}

export async function logoutAction() {
  await destroySession();
  redirect('/login');
}
