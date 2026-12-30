import { FastLink as Link } from '@/components/dash-client';
import { CalendarDays, Inbox, MessageSquare, UserRound } from 'lucide-react';
import { Empty, Kpi, Tag, Top } from '@/components/dash';
import { Notices } from '@/components/notices';
import { day, when } from '@/lib/format';
import { need, sb, uid } from '@/lib/server';
import type { Msg, Req, Visit } from '@/lib/types';
export default async function Page() {
  const id = await uid(), c = await sb();
  const [p, r, v, m] = await Promise.all([need(),
    c.from('care_requests').select('*').eq('user_id', id).order('created_at', { ascending: false }),
    c.from('visits').select('*').eq('customer_id', id).gt('starts_at', new Date().toISOString()).neq('status', 'cancelled').order('starts_at'),
    c.from('messages').select('*').eq('customer_id', id).order('created_at', { ascending: false }).limit(30)]);
  const reqs = (r.data || []) as Req[], visits = (v.data || []) as Visit[], msgs = (m.data || []) as Msg[];
  const unread = msgs.filter((x) => x.from_staff && !x.read_at).length, open = reqs.filter((x) => !['closed', 'cancelled'].includes(x.status));
  return <><Top title="Overview" p={p} alerts={unread} />
    <div className="ban"><div><span>{visits[0] ? 'Your next visit' : 'Welcome' + (p.full_name ? ', ' + p.full_name.split(' ')[0] : '')}</span><h2>{visits[0] ? `${visits[0].kind}, ${when(visits[0].starts_at)}` : open.length ? 'Your care request is with our team' : 'Let’s find the right care together'}</h2><Link className="btn white small" href={open.length ? '/portal/visits' : '/portal/requests'}>{open.length ? 'Book a visit' : 'Request care'}</Link></div>{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/media/golden-care-nc3.webp" alt="" /></div>
    <Notices who={['Families', 'Everyone']} />
    <div className="kpis"><Kpi icon={<Inbox size={21} />} c="g" label="Open requests" value={open.length} href="/portal/requests" /><Kpi icon={<CalendarDays size={21} />} c="m" label="Upcoming visits" value={visits.length} href="/portal/visits" /><Kpi icon={<MessageSquare size={21} />} c="d" label="Unread messages" value={unread} href="/portal/messages" /><Kpi icon={<UserRound size={21} />} label="My details" value={p.phone && p.full_name ? 'Complete' : 'Add phone'} href="/portal/profile" /></div>
    <div className="cols eq"><section className="p"><div className="p-h"><h2>Care requests</h2><Link className="btn soft small" href="/portal/requests">View all</Link></div>{reqs.length ? <div className="tw"><table className="t"><tbody>{reqs.slice(0, 4).map((x) => <tr key={x.id}><td>{x.service || 'General enquiry'}<small>{day(x.created_at)}</small></td><td><Tag s={x.status} /></td></tr>)}</tbody></table></div> : <Empty>You have no requests yet.<Link className="btn small" href="/portal/requests">Request care</Link></Empty>}</section>
      <section className="p"><div className="p-h"><h2>Upcoming visits</h2><Link className="btn soft small" href="/portal/visits">View all</Link></div>{visits.length ? <div className="tw"><table className="t"><tbody>{visits.slice(0, 4).map((x) => <tr key={x.id}><td>{x.kind}<small>{when(x.starts_at)}</small></td><td><Tag s={x.status} /></td></tr>)}</tbody></table></div> : <Empty>No visits booked.<Link className="btn small" href="/portal/visits">Book a visit</Link></Empty>}</section></div></>;
}
