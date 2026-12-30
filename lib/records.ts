import 'server-only';
import { TZ } from './config';
import { day, when } from './format';
import { can, sb } from './server';
import { MODS, REFS, type Field, type Mod } from './modules';
import type { Profile } from './types';
export type Row = Record<string, unknown> & { id: string };
export type Query = { q?: string; status?: string; sort?: string; dir?: string; page?: string; by?: string };
export const SIZE = 25;
export function modFor(key: string, p: Profile): Mod | null { const m = MODS[key]; return m && can(p, m.read) ? m : null; }
export async function phiOn(): Promise<boolean> { const { data } = await (await sb()).from('compliance').select('phi_enabled').maybeSingle(); return !!data?.phi_enabled; }
export async function options(ref: string): Promise<[string, string][]> {
  const r = REFS[ref]; let x = (await sb()).from(r.table).select(r.cols).limit(1000);
  if (r.eq) x = x.eq(...r.eq); if (r.neq) x = x.neq(...r.neq);
  const { data } = await x;
  return ((data || []) as unknown as Record<string, string>[]).map((d) => [d.id, r.label(d)] as [string, string]).sort((a, b) => a[1].localeCompare(b[1]));
}
export async function refMaps(fields: Field[]) {
  const keys = [...new Set(fields.filter((f) => f.t === 'ref').map((f) => f.ref!))];
  return Object.fromEntries(await Promise.all(keys.map(async (k) => [k, new Map(await options(k))] as const)));
}
export async function find(m: Mod, s: Query, opts: { all?: boolean; ids?: string[]; limit?: number } = {}) {
  const c = await sb(), page = Math.max(1, Math.min(9999, Number(s.page) || 1)), cols = new Set([...m.fields.map((f) => f.k), 'created_at']);
  const sort = s.sort && cols.has(s.sort) ? s.sort : m.order, asc = s.sort ? s.dir === 'asc' : !!m.asc;
  let x = c.from(m.table).select('*', { count: 'exact' }).order(sort, { ascending: asc, nullsFirst: false }).order('id');
  if (m.key === 'customers') x = x.eq('role', 'customer');
  if (s.status && m.fields.some((f) => f.k === 'status' && f.o?.includes(s.status!))) x = x.eq('status', s.status);
  const [bk, bv] = (s.by || '').split(':');
  if (bv && /^[0-9a-f-]{36}$/.test(bv) && m.fields.some((f) => f.k === bk && f.t === 'ref')) x = x.eq(bk, bv);
  const t = (s.q || '').replace(/[^\p{L}\p{N}@.+\- ]/gu, '').trim().slice(0, 80);
  if (t) x = x.or(m.search.map((k) => `${k}.ilike."%${t}%"`).join(','));
  if (opts.ids) x = x.in('id', opts.ids);
  x = opts.all ? x.limit(5000) : opts.limit ? x.limit(opts.limit) : x.range((page - 1) * SIZE, page * SIZE - 1);
  const { data, count, error } = await x;
  return { rows: (data || []) as Row[], count: count || 0, page, sort, asc, error: error && error.code !== 'PGRST103' ? error.message : null };
}
export const money = (n: unknown) => Number(n || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
export function show(f: Field, v: unknown, maps: Record<string, Map<string, string>>): string {
  if (v === null || v === undefined || v === '') return '';
  if (f.t === 'ref') return maps[f.ref!]?.get(String(v)) || 'Not found';
  if (f.t === 'date') return day(String(v) + 'T12:00:00Z');
  if (f.t === 'datetime') return when(String(v));
  if (f.t === 'money') return money(v);
  if (f.t === 'bool') return v ? 'Yes' : 'No';
  return String(v);
}
export const nameOf = (m: Mod, r: Row) => m.name.map((k) => r[k]).filter(Boolean).join(' ') || String(r.email || m.one);
export const todayNC = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });
export const inputDT = (iso: string) => new Date(iso).toLocaleString('sv-SE', { timeZone: TZ }).slice(0, 16).replace(' ', 'T');
export function errorText(e: { code?: string; message: string }): string {
  if (e.code === '23P01') return 'That person already has a shift at this time.';
  if (e.code === '23505') return /per_bed/.test(e.message) ? 'That bed already has an active resident.' : 'That number is already in use.';
  if (e.code === '23503') return 'Some of these have linked records that must be kept, so they were not deleted. Change their status instead.';
  if (e.code === '23514') return 'Please check the dates and amounts.';
  if (e.code === '42501') return 'You do not have permission for this, or resident records are still locked.';
  return e.code === 'P0001' ? e.message : 'That did not save. Please check the form and try again.';
}
