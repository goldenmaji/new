import Link from 'next/link';
import { setVisitStatus } from '@/app/actions';
import { Empty, Tag, Top } from '@/components/dash';
import { VisitForm } from '@/components/visit-form';
import { when } from '@/lib/format';
import { need, sb } from '@/lib/server';
import type { Profile, Visit } from '@/lib/types';
export default async function Page() {
  const p = await need('staff'), c = await sb();
  const [v, u] = await Promise.all([c.from('visits').select('*,profiles(full_name,email,phone)').order('starts_at', { ascending: false }).limit(200), c.from('profiles').select('id,full_name,email').eq('role', 'customer').order('full_name')]);
  const rows = (v.data || []) as Visit[], next: Record<string, [string, string][]> = { requested: [['confirmed', 'Confirm'], ['cancelled', 'Decline']], confirmed: [['completed', 'Mark done'], ['cancelled', 'Cancel']] };
  return <><Top title="Visits" p={p} /><div className="cols"><section className="p"><div className="p-h"><h2>All visits</h2></div>{rows.length ? <div className="tw"><table className="t"><thead><tr><th>Customer</th><th>Visit</th><th>Status</th><th /></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td><Link href={'/admin/customers/' + r.customer_id}>{r.profiles?.full_name || r.profiles?.email}</Link><small>{r.profiles?.phone}</small></td><td>{r.kind}<small>{when(r.starts_at)}</small>{r.note && <small>{r.note}</small>}</td><td><Tag s={r.status} /></td><td><div className="row">{(next[r.status] || []).map(([s, t]) => <form key={s} action={setVisitStatus}><input type="hidden" name="id" value={r.id} /><button name="status" value={s} className={'btn small ' + (s === 'cancelled' ? 'danger' : 'soft')}>{t}</button></form>)}</div></td></tr>)}</tbody></table></div> : <Empty>Visits requested by families will show here.</Empty>}</section><section className="p"><div className="p-h"><h2>Book a visit</h2></div><VisitForm customers={(u.data || []) as Profile[]} /></section></div></>;
}
