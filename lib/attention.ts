import 'server-only';
import { day } from './format';
import { todayNC } from './records';
import { sb } from './server';
export type Alert = { text: string; href: string; tag: string; late: boolean; at: string };
export const quarter = () => { const t = todayNC(), y = Number(t.slice(0, 4)), q = Math.floor((Number(t.slice(5, 7)) - 1) / 3); return { start: `${y}-${String(q * 3 + 1).padStart(2, '0')}-01`, name: `quarter ${q + 1} of ${y}` }; };
export async function drillGaps() {
  const c = await sb(), q = quarter();
  const [h, d] = await Promise.all([c.from('homes').select('id,name').eq('status', 'open').order('name'), c.from('drills').select('home_id,kind,shift').gte('held_at', q.start + 'T05:00:00Z')]);
  const done = new Set((d.data || []).map((x) => `${x.home_id}|${x.kind}|${x.shift}`));
  return { q, homes: (h.data || []) as { id: string; name: string }[], has: (id: string, k: string, s: string) => done.has(`${id}|${k}|${s}`) };
}
type Any = Record<string, string>;
export type Home = { reqs: { service: string; created_at: string }[]; latest: Any[]; customers: number; visits: Any[]; beds: number; full: number; shifts: Any[]; notices: Any[]; expiring: Any[]; incidents: Any[]; tasks: Any[]; supplies: Any[]; overdue: Any[]; open_shifts: number; drills: { name: string; missing: number }[] };
export async function getHome(days: number): Promise<Home> {
  const { data, error } = await (await sb()).rpc('dash_home', { p_days: days, p_today: todayNC(), p_quarter: quarter().start + 'T05:00:00Z' });
  if (error) throw new Error(error.message);
  return data as Home;
}
export function alertsFrom(d: Home): Alert[] {
  const t = todayNC(), at = (x: string) => day(x + 'T12:00Z'), out: Alert[] = [];
  for (const r of d.expiring) out.push({ text: `${r.who ? r.who + ': ' : ''}${r.name}`, href: `/admin/m/${r.mod}/${r.id}`, tag: `${r.label} ${at(r.on_date)}`, late: r.on_date < t, at: r.on_date });
  for (const r of d.incidents) { const hrs = r.kind.startsWith('Abuse') ? 24 : 72, left = Math.round((+new Date(r.learned_at) + hrs * 36e5 - Date.now()) / 36e5); out.push({ text: `${r.level} incident: ${r.kind}`, href: '/admin/m/incidents/' + r.id, tag: left < 0 ? 'State report overdue' : `Report within ${left} hours`, late: left < 12, at: '0' }); }
  for (const r of d.tasks) out.push({ text: r.title, href: '/admin/m/tasks/' + r.id, tag: `Task due ${at(r.due_on)}`, late: r.due_on < t, at: r.due_on });
  for (const r of d.supplies) out.push({ text: r.name, href: '/admin/m/supplies/' + r.id, tag: `${r.quantity} left, reorder`, late: false, at: '9' });
  for (const r of d.overdue) out.push({ text: `Invoice ${r.number}`, href: '/admin/m/invoices/' + r.id, tag: `Due ${at(r.due_on)}`, late: true, at: r.due_on });
  if (d.open_shifts) out.push({ text: `${d.open_shifts} open ${d.open_shifts === 1 ? 'shift' : 'shifts'} in the next 7 days`, href: '/admin/schedule', tag: 'Needs staff', late: true, at: '1' });
  for (const h of d.drills) out.push({ text: `${h.name}: ${h.missing} of 6 drills still to do`, href: '/admin/reports#drills', tag: 'This quarter', late: false, at: '5' });
  return out.sort((a, b) => Number(b.late) - Number(a.late) || a.at.localeCompare(b.at));
}
