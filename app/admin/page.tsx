import Link from 'next/link';
import { CalendarDays, FileText, Inbox, Users } from 'lucide-react';
import { Bars, Empty, Kpi, Meter, Tag, Top } from '@/components/dash';
import { TZ } from '@/lib/config';
import { day, when } from '@/lib/format';
import { need, sb } from '@/lib/server';
import type { Req, Visit } from '@/lib/types';
export default async function Page({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const p = await need('staff'), c = await sb();
  const range = Number((await searchParams).range) || 30;
  const days = [7, 30, 90].includes(range) ? range : 30, now = Date.now(), DAY = 864e5, o = { count: 'exact' as const, head: true };
  const [reqs, latest, cust, vis, pages, fresh, unread] = await Promise.all([
    c.from('care_requests').select('service,status,created_at').gte('created_at', new Date(now - days * DAY).toISOString()).limit(5000),
    c.from('care_requests').select('*').order('created_at', { ascending: false }).limit(6),
    c.from('profiles').select('id', o).eq('role', 'customer'),
    c.from('visits').select('*,profiles(full_name,email,phone)').gte('starts_at', new Date(now).toISOString()).neq('status', 'cancelled').order('starts_at').limit(100),
    c.from('pages').select('slug', o).eq('published', true),
    c.from('care_requests').select('id', o).eq('status', 'new'),
    c.from('messages').select('id', o).eq('from_staff', false).is('read_at', null)]);
  const rows = (reqs.data || []) as Req[], visits = (vis.data || []) as Visit[], last = (latest.data || []) as Req[];
  const key = (d: number | string) => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ }), by = new Map<string, number>();
  rows.forEach((r) => by.set(key(r.created_at), (by.get(key(r.created_at)) || 0) + 1));
  const short = (k: string) => new Date(k + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const all = Array.from({ length: days }, (_, i) => key(now - (days - 1 - i) * DAY));
  const step = days === 90 ? 6 : 1, data = [];
  for (let i = 0; i < all.length; i += step) { const g = all.slice(i, i + step); data.push({ label: short(g[0]), full: step > 1 ? `${short(g[0])} to ${short(g[g.length - 1])}` : short(g[0]), n: g.reduce((a, k) => a + (by.get(k) || 0), 0) }); }
  const sv = new Map<string, number>(); rows.forEach((r) => sv.set(r.service || 'Not sure yet', (sv.get(r.service || 'Not sure yet') || 0) + 1));
  const n = fresh.count || 0;
  return <><Top title="Dashboard" p={p} alerts={unread.count || 0} search={{ action: '/admin/requests', label: 'Search requests' }} />
    <div className="ban"><div><span>Golden Care NC LLC</span><h2>{n ? `${n} care ${n === 1 ? 'request is' : 'requests are'} waiting for a first call` : 'You are up to date on care requests'}</h2><Link className="btn white small" href="/admin/requests">{n ? 'Reply now' : 'View requests'}</Link></div>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/media/golden-care-nc5.webp" alt="" /></div>
    <div className="kpis"><Kpi icon={<Inbox size={21} />} c="g" tag={`Last ${days} days`} label="Care requests" value={rows.length} href="/admin/requests" /><Kpi icon={<Users size={21} />} c="m" label="Customer accounts" value={cust.count || 0} href="/admin/customers" /><Kpi icon={<CalendarDays size={21} />} c="d" label="Upcoming visits" value={visits.length} href="/admin/visits" /><Kpi icon={<FileText size={21} />} tag="Live" label="Website pages" value={pages.count || 0} href="/admin/pages" /></div>
    <div className="cols"><section className="p"><div className="p-h"><h2>Care requests over time</h2><div className="seg">{[7, 30, 90].map((d) => <Link key={d} href={'/admin?range=' + d} scroll={false} className={d === days ? 'on' : ''}>{d} days</Link>)}</div></div><Bars data={data} /></section>
      <section className="p"><div className="p-h"><h2>Requests by service</h2></div>{sv.size ? [...sv].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => <Meter key={k} label={k} n={v} of={rows.length} />) : <Empty>Services will be ranked here when requests arrive.</Empty>}</section></div>
    <div className="cols"><section className="p"><div className="p-h"><h2>Latest requests</h2><Link className="btn soft small" href="/admin/requests">View all</Link></div>{last.length ? <div className="tw"><table className="t"><thead><tr><th>Name</th><th>Service</th><th>Received</th><th>Status</th></tr></thead><tbody>{last.map((r) => <tr key={r.id}><td><Link href={'/admin/requests/' + r.id}>{r.name}</Link><small>{r.phone}</small></td><td>{r.service || 'Not sure yet'}</td><td>{day(r.created_at)}</td><td><Tag s={r.status} /></td></tr>)}</tbody></table></div> : <Empty>Requests from the website form will show here.</Empty>}</section>
      <section className="p"><div className="p-h"><h2>Next visits</h2></div>{visits.length ? <div className="tw"><table className="t"><tbody>{visits.slice(0, 5).map((v) => <tr key={v.id}><td><Link href={'/admin/customers/' + v.customer_id}>{v.profiles?.full_name || v.profiles?.email}</Link><small>{v.kind}, {when(v.starts_at)}</small></td><td><Tag s={v.status} /></td></tr>)}</tbody></table></div> : <Empty>No visits are booked.</Empty>}</section></div></>;
}
