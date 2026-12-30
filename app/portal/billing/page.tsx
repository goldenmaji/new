import { Empty, Tag, Top } from '@/components/dash';
import { PrintButton } from '@/components/dash-client';
import { getSettings } from '@/lib/data';
import { day, tel } from '@/lib/format';
import { money } from '@/lib/records';
import { need, sb } from '@/lib/server';
export default async function Page() {
  const c = await sb(), [p, s, mine] = await Promise.all([need(), getSettings(), c.rpc('my_residents')]), ids = ((mine.data || []) as { id: string }[]).map((r) => r.id);
  const rows = ids.length ? (await c.from('invoices').select('id,number,issued_on,due_on,description,notes,amount,status,payments(amount)').in('resident_id', ids).not('status', 'in', '(draft,void)').order('issued_on', { ascending: false })).data || [] : [], left = (r: (typeof rows)[0]) => Math.max(0, Number(r.amount) - (r.payments as { amount: number }[]).reduce((n, x) => n + Number(x.amount), 0)), due = rows.reduce((n, r) => n + left(r), 0), d = (x: string | null) => (x ? day(x + 'T12:00Z') : 'On receipt');
  return <><Top title="Billing" p={p} /><div className="ban"><div><span>Balance to pay</span><h2>{money(due)}</h2><a className="btn white small" href={tel(s.phone)}>Call about billing</a></div></div><section className="p"><div className="p-h"><h2>Invoices</h2><PrintButton /></div>{rows.length ? <div className="tw"><table className="t"><thead><tr><th>Invoice</th><th>Issued</th><th>Due</th><th>Amount</th><th>Left to pay</th><th>Status</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td>{r.number}<small>{r.description}</small>{r.notes && <small>{r.notes}</small>}</td><td>{d(r.issued_on)}</td><td>{d(r.due_on)}</td><td>{money(r.amount)}</td><td>{money(left(r))}</td><td><Tag s={r.status} /></td></tr>)}</tbody></table></div> : <Empty>You have no invoices.</Empty>}</section></>;
}
