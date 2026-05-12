import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { readSession } from './session';
import { supabaseAdmin } from './supabase';
import type { User } from './types';

/**
 * Verifies the session. Redirects to /login if missing/invalid.
 * Cached per-request via React `cache`.
 */
export const verifySession = cache(async () => {
  const session = await readSession();
  if (!session?.userId) {
    redirect('/login');
  }
  return session;
});

/**
 * Returns the current logged-in user, fully hydrated from DB.
 * Cached per-request.
 */
export const getCurrentUser = cache(async (): Promise<User> => {
  const session = await verifySession();
  const supabase = supabaseAdmin();
  const { data, error } = await supabase
    .from('users')
    .select('id, name, username, avatar_color, emoji, role')
    .eq('id', session.userId)
    .single();

  if (error || !data) redirect('/login');
  return data as User;
});

/**
 * Returns all users (for assignee dropdowns, mentions, etc).
 */
export const getAllUsers = cache(async (): Promise<User[]> => {
  const supabase = supabaseAdmin();
  const { data } = await supabase
    .from('users')
    .select('id, name, username, avatar_color, emoji, role')
    .order('created_at', { ascending: true });
  return (data as User[]) ?? [];
});
