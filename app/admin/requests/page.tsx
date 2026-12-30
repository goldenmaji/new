import Link from 'next/link';
import { Empty, Tag, Top } from '@/components/dash';
import { day, nice } from '@/lib/format';
import { need, sb } from '@/lib/server';
import type { Req } from '@/lib/types';
const ST = ['new', 'contacted', 'assessment', 'accepted', 'closed', 'cancelled'];
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const p = await need('staff'), { q = '', status = '' } = await searchParams;
  let x = (await sb()).from('care_requests').select('*').order('created_at', { ascending: false }).limit(200);
  if (ST.includes(status)) x = x.eq('status', status);
  const t = q.replace(/[^\p{L}\p{N}@.+\- ]/gu, '').trim();
  if (t) x = x.or(['name', 'email', 'phone', 'service'].map((k) => `${k}.ilike."%${t}%"`).join(','));
  const rows = ((await x).data || []) as Req[];
  return <><Top title="Care requests" p={p} search={{ action: '/admin/requests', q, label: 'Search requests' }} /><section className="p"><div className="p-h"><h2>{t ? `Results for “${t}”` : 'All requests'}</h2><div className="seg"><Link href="/admin/requests" className={status ? '' : 'on'}>All</Link>{ST.map((s) => <Link key={s} className={s === status ? 'on' : ''} href={'/admin/requests?status=' + s}>{nice(s)}</Link>)}</div></div>
    {rows.length ? <div className="tw"><table className="t"><thead><tr><th>Name</th><th>Contact</th><th>Service</th><th>Received</th><th>Status</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td><Link href={'/admin/requests/' + r.id}>{r.name}</Link><small>{r.zip}</small></td><td>{r.phone}<small>{r.email}</small></td><td>{r.service || 'Not sure yet'}</td><td>{day(r.created_at)}</td><td><Tag s={r.status} /></td></tr>)}</tbody></table></div> : <Empty>{t || status ? 'Nothing matches. Try another filter.' : 'Requests from the website form will show here.'}</Empty>}</section></>;
}
