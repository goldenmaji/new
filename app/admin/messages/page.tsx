import { FastLink as Link } from '@/components/dash-client';
import { Chat } from '@/components/chat';
import { bulkContent } from '@/app/record-actions';
import { Bulk } from '@/components/bulk';
import { Empty, Top } from '@/components/dash';
import { after } from 'next/server';
import { can, need, sb } from '@/lib/server';
import type { Msg, Profile } from '@/lib/types';
export default async function Page({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const c = await sb(), want = (await searchParams).c;
  const [p, { data }] = await Promise.all([need('staff'), c.from('messages').select('*,profiles!messages_customer_id_fkey(id,full_name,email)').order('created_at', { ascending: false }).limit(400)]);
  const seen = new Map<string, { who: Pick<Profile, 'full_name' | 'email'>; last: Msg; n: number }>();
  for (const m of (data || []) as (Msg & { profiles: Profile })[]) { const s = seen.get(m.customer_id); const u = !m.from_staff && !m.read_at ? 1 : 0; if (s) s.n += u; else seen.set(m.customer_id, { who: m.profiles, last: m, n: u }); }
  const id = want && /^[0-9a-f-]{36}$/.test(want) ? want : [...seen.keys()][0];
  const [who, thread] = id ? await Promise.all([c.from('profiles').select('*').eq('id', id).maybeSingle(), c.from('messages').select('*').eq('customer_id', id).order('created_at', { ascending: false }).limit(200)]) : [null, null];
  if (id) after(async () => { await c.rpc('mark_read', { p_customer: id }); });
  const u = who?.data as Profile | null;
  return <><Top title="Messages" p={p} /><div className="cols"><section className="p">{u ? <><div className="p-h"><h2>{u.full_name || u.email}</h2><Link className="btn soft small" href={'/admin/m/customers/' + u.id}>Customer details</Link></div><Chat key={u.id} msgs={((thread?.data || []) as Msg[]).reverse()} staff customer={u.id} /></> : <Empty>No conversations yet. Open a customer to send the first message.<Link className="btn small" href="/admin/m/customers">Customers</Link></Empty>}</section>
    <section className="p"><div className="p-h"><h2>Conversations</h2></div><Bulk mod="messages" action={bulkContent} canDelete={can(p, 'admin')} warn="Whole conversations are removed for the family too."><div className="people">{[...seen].map(([k, s]) => <div key={k} className="row" style={{ flexWrap: 'nowrap', gap: 4 }}>{can(p, 'admin') && <input type="checkbox" name="ids" value={k} aria-label={'Select ' + (s.who.full_name || s.who.email)} style={{ width: 19, height: 19, flex: 'none', accentColor: '#046622' }} />}<Link href={'/admin/messages?c=' + k} className={k === id ? 'on' : ''} style={{ flex: 1, minWidth: 0 }}><span className="av" style={{ flex: 'none', textAlign: 'center' }}>{(s.who.full_name || s.who.email)[0].toUpperCase()}</span><span>{s.who.full_name || s.who.email}<small>{s.last.body}</small></span>{s.n > 0 && k !== id && <b className="tag w">{s.n}</b>}</Link></div>)}</div></Bulk></section></div></>;
}
