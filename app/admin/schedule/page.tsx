import { FastLink as Link } from '@/components/dash-client';
import { Top } from '@/components/dash';
import { TZ } from '@/lib/config';
import { fromNC } from '@/lib/format';
import { options, todayNC } from '@/lib/records';
import { can, need, sb } from '@/lib/server';
export default async function Page({ searchParams }: { searchParams: Promise<{ from?: string; home?: string }> }) {
  const s = await searchParams, c = await sb(), add = (d: string, n: number) => { const x = new Date(d + 'T12:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const base = /^\d{4}-\d\d-\d\d$/.test(s.from || '') && !isNaN(+new Date(s.from!)) ? s.from! : todayNC(), start = add(base, -((new Date(base + 'T12:00Z').getUTCDay() + 6) % 7)), days = Array.from({ length: 7 }, (_, i) => add(start, i)), home = /^[0-9a-f-]{36}$/.test(s.home || '') ? s.home : undefined;
  let x = c.from('shifts').select('id,starts_at,ends_at,role,status,homes(name),staff_members(first_name,last_name)').gte('starts_at', fromNC(start + 'T00:00')!).lt('starts_at', fromNC(add(start, 7) + 'T00:00')!).neq('status', 'cancelled').order('starts_at').limit(1000);
  if (home) x = x.eq('home_id', home);
  const [p, homes, got] = await Promise.all([need('staff'), options('homes'), x]);
  const rows = ((got).data || []) as unknown as { id: string; starts_at: string; ends_at: string; role: string; status: string; homes: { name: string } | null; staff_members: { first_name: string; last_name: string } | null }[];
  const dk = (d: string) => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ }), hm = (d: string) => new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TZ }), nm = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d + 'T12:00Z').toLocaleDateString('en-US', o), q = (f: string, h = home) => `/admin/schedule?from=${f}${h ? '&home=' + h : ''}`, hours = rows.reduce((a, r) => a + (+new Date(r.ends_at) - +new Date(r.starts_at)) / 36e5, 0);
  return <><Top title="Week schedule" sub={`${nm(start, { month: 'long', day: 'numeric' })} to ${nm(days[6], { month: 'long', day: 'numeric' })}`} p={p} /><section className="p"><div className="p-h"><div className="row"><Link className="btn soft small" href={q(add(start, -7))}>Previous</Link><Link className="btn soft small" href={q(todayNC())}>This week</Link><Link className="btn soft small" href={q(add(start, 7))}>Next</Link></div>
    {homes.length > 1 && <div className="seg"><Link href={'/admin/schedule?from=' + start} className={home ? '' : 'on'}>All homes</Link>{homes.map(([id, n]) => <Link key={id} href={q(start, id)} className={id === home ? 'on' : ''}>{n}</Link>)}</div>}{can(p, 'admin') && <Link className="btn small" href="/admin/m/shifts/new">Add shift</Link>}</div>
    <p className="muted" style={{ marginBottom: 14 }}>{rows.length} shifts, {Math.round(hours)} hours, {rows.filter((r) => !r.staff_members).length} open</p>
    <div className="week">{days.map((d) => <div key={d} className={d === todayNC() ? 'today' : ''}><h3>{nm(d, { weekday: 'short', month: 'short', day: 'numeric' })}</h3>{rows.filter((r) => dk(r.starts_at) === d).map((r) => <Link key={r.id} className={'sh' + (r.staff_members ? '' : ' open')} href={'/admin/m/shifts/' + r.id}><b>{r.staff_members ? `${r.staff_members.first_name} ${r.staff_members.last_name}` : 'Open shift'}</b>{hm(r.starts_at)} to {hm(r.ends_at)}<br />{r.role}{!home && r.homes ? `, ${r.homes.name}` : ''}</Link>)}{can(p, 'admin') && <Link className="muted" style={{ fontSize: '.88rem' }} href={`/admin/m/shifts/new?starts_at=${d}T07:00&ends_at=${d}T15:00${home ? '&home_id=' + home : ''}`}>Add shift</Link>}</div>)}</div></section></>;
}
