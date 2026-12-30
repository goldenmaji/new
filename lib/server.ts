import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { SB_KEY, SB_URL } from './config';
import type { Profile, Role } from './types';

/* Acts as the signed-in person, so row level security applies to everything. */
export const sb = cache(async () => {
  const jar = await cookies();
  return createServerClient(SB_URL, SB_KEY, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (all) => { try { all.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* read-only during render; proxy.ts refreshes */ } },
    },
  });
});
export const me = cache(async (): Promise<Profile | null> => {
  const c = await sb();
  const { data: { user } } = await c.auth.getUser();
  if (!user) return null;
  const { data } = await c.from('profiles').select('*').eq('id', user.id).maybeSingle();
  return data as Profile | null;
});
const rank: Record<Role, number> = { customer: 0, staff: 1, admin: 2, super_admin: 3 };
export const can = (p: Profile | null, r: Role) => !!p && rank[p.role] >= rank[r];
export async function need(r: Role = 'customer'): Promise<Profile> {
  const p = await me();
  if (!p) redirect('/login');
  if (!can(p, r)) redirect(p.role === 'customer' ? '/portal' : '/admin');
  return p;
}
