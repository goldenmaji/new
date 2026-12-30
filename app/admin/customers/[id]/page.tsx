import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Empty, Tag, Top } from '@/components/dash';
import { day, tel, when } from '@/lib/format';
import { need, sb } from '@/lib/server';
import type { Profile, Req, Visit } from '@/lib/types';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const me = await need('staff'), c = await sb(), { id } = await params;
  const [a, b, d] = await Promise.all([c.from('profiles').select('*').eq('id', id).maybeSingle(), c.from('care_requests').select('*').eq('user_id', id).order('created_at', { ascending: false }), c.from('visits').select('*').eq('customer_id', id).order('starts_at', { ascending: false })]);
  if (!a.data) notFound();
  const u = a.data as Profile, reqs = (b.data || []) as Req[], visits = (d.data || []) as Visit[];
  return <><Top title={u.full_name || u.email} sub={'Joined ' + day(u.created_at)} p={me} /><section className="p" style={{ marginBottom: 20 }}><div className="p-h"><h2>Contact</h2><Link className="btn small" href={'/admin/messages?c=' + u.id}>Send message</Link></div><dl className="dl"><dt>Email</dt><dd><a href={'mailto:' + u.email}>{u.email}</a></dd><dt>Phone</dt><dd>{u.phone ? <a href={tel(u.phone)}>{u.phone}</a> : 'Not given'}</dd><dt>Zip</dt><dd>{u.zip || 'Not given'}</dd></dl></section>
    <div className="cols eq"><section className="p"><div className="p-h"><h2>Requests</h2></div>{reqs.length ? <div className="tw"><table className="t"><tbody>{reqs.map((r) => <tr key={r.id}><td><Link href={'/admin/requests/' + r.id}>{r.service || 'General enquiry'}</Link><small>{day(r.created_at)}</small></td><td><Tag s={r.status} /></td></tr>)}</tbody></table></div> : <Empty>No requests.</Empty>}</section><section className="p"><div className="p-h"><h2>Visits</h2></div>{visits.length ? <div className="tw"><table className="t"><tbody>{visits.map((v) => <tr key={v.id}><td>{v.kind}<small>{when(v.starts_at)}</small></td><td><Tag s={v.status} /></td></tr>)}</tbody></table></div> : <Empty>No visits.</Empty>}</section></div></>;
}
