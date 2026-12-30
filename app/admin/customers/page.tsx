import Link from 'next/link';
import { Empty, Top } from '@/components/dash';
import { day } from '@/lib/format';
import { need, sb } from '@/lib/server';
import type { Profile } from '@/lib/types';
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const p = await need('staff'), { q = '' } = await searchParams, t = q.replace(/[^\p{L}\p{N}@.+\- ]/gu, '').trim();
  let x = (await sb()).from('profiles').select('*').eq('role', 'customer').order('created_at', { ascending: false }).limit(300);
  if (t) x = x.or(['full_name', 'email', 'phone'].map((k) => `${k}.ilike."%${t}%"`).join(','));
  const rows = ((await x).data || []) as Profile[];
  return <><Top title="Customers" p={p} search={{ action: '/admin/customers', q, label: 'Search customers' }} /><section className="p"><div className="p-h"><h2>Family accounts</h2></div>{rows.length ? <div className="tw"><table className="t"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Joined</th></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td><Link href={'/admin/customers/' + r.id}>{r.full_name || r.email}</Link></td><td>{r.email}</td><td>{r.phone || 'Not given'}</td><td>{day(r.created_at)}</td></tr>)}</tbody></table></div> : <Empty>{t ? 'No customer matches that search.' : 'People who create an account on the website will show here.'}</Empty>}</section></>;
}
