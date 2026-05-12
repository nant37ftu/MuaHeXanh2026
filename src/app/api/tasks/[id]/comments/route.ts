import { NextResponse } from 'next/server';
import { verifySession } from '@/lib/dal';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await verifySession();
  const { id } = await params;
  const supabase = supabaseAdmin();
  const { data } = await supabase
    .from('task_comments')
    .select('id, body, author_id, created_at')
    .eq('task_id', id)
    .order('created_at', { ascending: true });
  return NextResponse.json({ comments: data ?? [] });
}
