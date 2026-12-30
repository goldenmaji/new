import 'server-only';
import { day } from './format';
import { modules } from './modules';
import { find, nameOf, refMaps, todayNC, type Row } from './records';
import { can, sb } from './server';
import type { Profile } from './types';
export type Alert = { text: string; href: string; tag: string; late: boolean; at: string };
export const quarter = () => { const t = todayNC(), y = Number(t.slice(0, 4)), q = Math.floor((Number(t.slice(5, 7)) - 1) / 3); return { start: `${y}-${String(q * 3 + 1).padStart(2, '0')}-01`, name: `quarter ${q + 1} of ${y}` }; };
export async function drillGaps() {
  const c = await sb(), q = quarter();
  const [h, d] = await Promise.all([c.from('homes').select('id,name').eq('status', 'open').order('name'), c.from('drills').select('home_id,kind,shift').gte('held_at', q.start + 'T05:00:00Z')]);
  const done = new Set((d.data || []).map((x) => `${x.home_id}|${x.kind}|${x.shift}`));
  return { q, homes: (h.data || []) as { id: string; name: string }[], has: (id: string, k: string, s: string) => done.has(`${id}|${k}|${s}`) };
}
export async function attention(p: Profile): Promise<Alert[]> {
  const c = await sb(), t = todayNC(), soon = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), out: Alert[] = [];
  await Promise.all(modules.filter((m) => m.expiry && can(p, m.read)).flatMap((m) => m.expiry!.map(async (k) => {
    let x = c.from(m.table).select('*').lte(k, soon).order(k).limit(30);
    if (['care-plans', 'authorizations'].includes(m.key)) x = x.eq('status', 'active'); if (m.key === 'vehicles') x = x.neq('status', 'retired'); if (m.key === 'homes') x = x.neq('status', 'closed');
    const { data } = await x, f = m.fields.find((y) => y.k === k)!, ref = m.fields.find((y) => y.t === 'ref' && y.req), maps = ref && data?.length ? await refMaps([ref]) : {};
    for (const r of (data || []) as Row[]) { const who = ref ? maps[ref.ref!]?.get(String(r[ref.k])) : ''; out.push({ text: `${who ? who + ': ' : ''}${nameOf(m, r)}`, href: `/admin/m/${m.key}/${r.id}`, tag: `${f.label.replace(/ expires$|^Expires$/, ' expires').trim()} ${day(r[k] + 'T12:00Z')}`, late: String(r[k]) < t, at: String(r[k]) }); }
  })));
  const [inc, tasks, sup, inv, open] = await Promise.all([
    c.from('incidents').select('id,kind,level,learned_at').neq('level', 'Level I').is('reported_at', null).limit(30),
    c.from('tasks').select('id,title,due_on').neq('status', 'done').lte('due_on', t).order('due_on').limit(30),
    c.from('supplies').select('id,name,quantity,reorder_at').limit(500),
    can(p, 'admin') ? c.from('invoices').select('id,number,due_on').in('status', ['sent', 'part paid']).lt('due_on', t).limit(30) : { data: [] },
    c.from('shifts').select('id,starts_at').is('staff_id', null).eq('status', 'scheduled').gte('starts_at', new Date().toISOString()).lte('starts_at', new Date(Date.now() + 7 * 864e5).toISOString()).limit(30)]);
  for (const r of inc.data || []) { const hrs = r.kind.startsWith('Abuse') ? 24 : 72, due = new Date(+new Date(r.learned_at) + hrs * 36e5), left = Math.round((+due - Date.now()) / 36e5); out.push({ text: `${r.level} incident: ${r.kind}`, href: '/admin/m/incidents/' + r.id, tag: left < 0 ? 'State report overdue' : `Report within ${left} hours`, late: left < 12, at: '0' }); }
  for (const r of tasks.data || []) out.push({ text: r.title, href: '/admin/m/tasks/' + r.id, tag: `Task due ${day(r.due_on + 'T12:00Z')}`, late: r.due_on < t, at: r.due_on });
  for (const r of sup.data || []) if (Number(r.quantity) <= Number(r.reorder_at) && Number(r.reorder_at) > 0) out.push({ text: r.name, href: '/admin/m/supplies/' + r.id, tag: `${r.quantity} left, reorder`, late: false, at: '9' });
  for (const r of inv.data || []) out.push({ text: `Invoice ${r.number}`, href: '/admin/m/invoices/' + r.id, tag: `Due ${day(r.due_on + 'T12:00Z')}`, late: true, at: r.due_on });
  if (open.data?.length) out.push({ text: `${open.data.length} open ${open.data.length === 1 ? 'shift' : 'shifts'} in the next 7 days`, href: '/admin/schedule', tag: 'Needs staff', late: true, at: '1' });
  const g = await drillGaps(); for (const h of g.homes) { const miss = ['Fire', 'Disaster'].flatMap((k) => ['First', 'Second', 'Third'].filter((s) => !g.has(h.id, k, s))).length; if (miss) out.push({ text: `${h.name}: ${miss} of 6 drills still to do`, href: '/admin/reports#drills', tag: 'This quarter', late: false, at: '5' }); }
  return out.sort((a, b) => Number(b.late) - Number(a.late) || a.at.localeCompare(b.at));
}
