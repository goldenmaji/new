import { FastLink as Link } from '@/components/dash-client';
import { BedDouble, CalendarDays, Inbox, Users } from 'lucide-react';
import { Bars, Empty, Kpi, Meter, Tag, Top } from '@/components/dash';
import { TZ } from '@/lib/config';
import { day, when } from '@/lib/format';
import { alertsFrom, getHome } from '@/lib/attention';
import { boot, can, need } from '@/lib/server';
export default async function Page({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const range = Number((await searchParams).range) || 30, days = [7, 30, 90].includes(range) ? range : 30, now = Date.now(), DAY = 864e5;
  const [p, b, d] = await Promise.all([need('staff'), boot(), getHome(days * 2)]);
  const edge = now - days * DAY, rows = d.reqs.filter((r) => +new Date(r.created_at) >= edge), before = d.reqs.length - rows.length, visits = d.visits, last = d.latest, alerts = alertsFrom(d), counts = b!.counts;
  const key = (d: number | string) => new Date(d).toLocaleDateString('en-CA', { timeZone: TZ }), by = new Map<string, number>();
  rows.forEach((r) => by.set(key(r.created_at), (by.get(key(r.created_at)) || 0) + 1));
  const short = (k: string) => new Date(k + 'T12:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const all = Array.from({ length: days }, (_, i) => key(now - (days - 1 - i) * DAY));
  const step = days === 90 ? 6 : 1, data = [];
  for (let i = 0; i < all.length; i += step) { const g = all.slice(i, i + step); data.push({ label: short(g[0]), full: step > 1 ? `${short(g[0])} to ${short(g[g.length - 1])}` : short(g[0]), n: g.reduce((a, k) => a + (by.get(k) || 0), 0) }); }
  const sv = new Map<string, number>(); rows.forEach((r) => sv.set(r.service || 'Not sure yet', (sv.get(r.service || 'Not sure yet') || 0) + 1));
  const n = counts.requests;
  const hour = Number(new Date().toLocaleString('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: TZ })), late = alerts.filter((a) => a.late), soon = alerts.filter((a) => !a.late), first = p.full_name.split(' ')[0];
  const Row = ({ a }: { a: (typeof alerts)[0] }) => <Link href={a.href}><span>{a.text}</span><span className={'tag ' + (a.late ? 'r' : 'w')}>{a.tag}</span></Link>;
  return <><Top title={`Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}${first ? ', ' + first : ''}`} p={p}><div className="seg">{[7, 30, 90].map((x) => <Link key={x} href={'/admin?range=' + x} scroll={false} className={x === days ? 'on' : ''}>{x} days</Link>)}</div></Top>
    {n > 0 && <div className="ban slim"><div><h2>{n} care {n === 1 ? 'request is' : 'requests are'} waiting for a first call</h2></div><Link className="btn white small" href="/admin/m/requests?status=new">Reply now</Link></div>}
    {d.notices.length > 0 && <div className="notices">{d.notices.map((x) => <div key={x.id}><b>{x.title}</b><p>{x.body}</p></div>)}</div>}
    <div className="kpis"><Kpi icon={<Inbox size={21} />} c="g" trend={rows.length - before} label="Care requests" value={rows.length} href="/admin/m/requests" /><Kpi icon={<Users size={21} />} c="m" tag="Families with a login" label="Customer accounts" value={d.customers} href="/admin/m/customers" /><Kpi icon={<CalendarDays size={21} />} c="d" tag={visits[0] ? 'Next: ' + when(visits[0].starts_at) : 'None booked'} label="Upcoming visits" value={visits.length} href="/admin/m/visits" /><Kpi icon={<BedDouble size={21} />} tag={`${d.beds - d.full} free`} label="Beds filled" value={`${d.full} of ${d.beds}`} href="/admin/m/beds" /></div>
    <div className="cols"><section className="p"><div className="p-h"><h2>Needs attention</h2>{alerts.length > 0 && <span className="tag w">{alerts.length}</span>}</div>{alerts.length ? <div className="alerts" style={{ maxHeight: 360, overflow: 'auto' }}>{late.length > 0 && <p className="al">Do now ({late.length})</p>}{late.map((a, i) => <Row key={i} a={a} />)}{soon.length > 0 && <p className="al">Coming up ({soon.length})</p>}{soon.map((a, i) => <Row key={i} a={a} />)}</div> : <Empty>Nothing is due. Expiring licenses, training, drills, plans and reports will show here.</Empty>}</section>
      <section className="p"><div className="p-h"><h2>On shift and up next</h2><Link className="btn soft small" href="/admin/schedule">Schedule</Link></div>{d.shifts.length ? <div className="alerts">{d.shifts.map((x) => <Link key={x.id} href={'/admin/m/shifts/' + x.id}><span>{x.who || 'Open shift'}<small className="muted" style={{ display: 'block' }}>{x.home}, {when(x.starts_at)}</small></span>{!x.who ? <span className="tag r">Open</span> : <Tag s={x.status} />}</Link>)}</div> : <Empty>No shifts in the next 12 hours.{can(p, 'admin') && <Link className="btn small" href="/admin/m/shifts/new">Add shift</Link>}</Empty>}</section></div>
    <div className="cols"><section className="p"><div className="p-h"><h2>Care requests over time</h2></div><Bars data={data} /></section>
      <section className="p"><div className="p-h"><h2>Requests by service</h2></div>{sv.size ? [...sv].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => <Meter key={k} label={k} n={v} of={rows.length} />) : <Empty>Services will be ranked here when requests arrive.</Empty>}</section></div>
    <div className="cols"><section className="p"><div className="p-h"><h2>Latest requests</h2><Link className="btn soft small" href="/admin/m/requests">View all</Link></div>{last.length ? <div className="tw"><table className="t"><thead><tr><th>Name</th><th>Service</th><th>Received</th><th>Status</th></tr></thead><tbody>{last.map((r) => <tr key={r.id}><td><Link href={'/admin/m/requests/' + r.id}>{r.name}</Link><small>{r.phone}</small></td><td>{r.service || 'Not sure yet'}</td><td>{day(r.created_at)}</td><td><Tag s={r.status} /></td></tr>)}</tbody></table></div> : <Empty>Requests from the website form will show here.</Empty>}</section>
      <section className="p"><div className="p-h"><h2>Next visits</h2></div>{visits.length ? <div className="tw"><table className="t"><tbody>{visits.slice(0, 5).map((v) => <tr key={v.id}><td><Link href={'/admin/m/customers/' + v.customer_id}>{v.who}</Link><small>{v.kind}, {when(v.starts_at)}</small></td><td><Tag s={v.status} /></td></tr>)}</tbody></table></div> : <Empty>No visits are booked.</Empty>}</section></div></>;
}
