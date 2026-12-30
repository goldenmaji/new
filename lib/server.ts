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
type Boot = { profile: Profile; phi: boolean; counts: Record<string, number> };
/* Who is signed in, plus the sidebar numbers, in one trip. The database works out the person from the signed token. */
export const boot = cache(async (): Promise<Boot | null> => {
  const c = await sb();
  const { data } = await c.auth.getClaims();
  if (!data?.claims) return null;
  const r = await c.rpc('dash_boot');
  if (r.error) throw new Error(r.error.message);
  return r.data as Boot | null;
});
/* The signed-in person's id, read from the verified token without a trip */
export const uid = cache(async (): Promise<string> => { const { data } = await (await sb()).auth.getClaims(); if (!data?.claims) redirect('/login'); return data.claims.sub; });
export const me = async (): Promise<Profile | null> => (await boot())?.profile ?? null;
const rank: Record<Role, number> = { customer: 0, staff: 1, admin: 2, super_admin: 3 };
export const can = (p: Profile | null, r: Role) => !!p && rank[p.role] >= rank[r];
export async function need(r: Role = 'customer'): Promise<Profile> {
  const p = await me();
  if (!p) redirect('/login');
  if (!can(p, r)) redirect(p.role === 'customer' ? '/portal' : '/admin');
  return p;
}
