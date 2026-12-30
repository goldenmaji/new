import { redirect } from 'next/navigation';
import type { EmailOtpType } from '@supabase/supabase-js';
import { sb } from '@/lib/server';
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const c = await sb();
  const n = q.get('next') || '/portal';
  const next = /^\/(?![/\\])/.test(n) ? n : '/portal';
  let ok = false;
  if (q.get('code')) ok = !(await c.auth.exchangeCodeForSession(q.get('code')!)).error;
  else if (q.get('token_hash')) ok = !(await c.auth.verifyOtp({ token_hash: q.get('token_hash')!, type: (q.get('type') || 'email') as EmailOtpType })).error;
  redirect(ok ? next : '/login?expired=1');
}
