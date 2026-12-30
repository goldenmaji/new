import Link from 'next/link';
import { notFound } from 'next/navigation';
import { addNote, setRequestStatus } from '@/app/actions';
import { Empty, Tag, Top } from '@/components/dash';
import { Form } from '@/components/form';
import { nice, tel, when } from '@/lib/format';
import { need, sb } from '@/lib/server';
import type { Req } from '@/lib/types';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const p = await need('staff'), c = await sb(), { id } = await params;
  const { data } = await c.from('care_requests').select('*').eq('id', id).maybeSingle();
  if (!data) notFound();
  const r = data as Req;
  const { data: notes } = await c.from('request_notes').select('id,body,created_at,profiles(full_name,email)').eq('request_id', id).order('created_at', { ascending: false });
  return <><Top title={r.name} sub={'Received ' + when(r.created_at)} p={p} /><div className="cols"><section className="p"><div className="p-h"><h2>Request</h2><Tag s={r.status} /></div>
    <dl className="dl"><dt>Phone</dt><dd><a href={tel(r.phone)}>{r.phone}</a></dd><dt>Email</dt><dd><a href={'mailto:' + r.email}>{r.email}</a></dd><dt>Zip</dt><dd>{r.zip || 'Not given'}</dd><dt>Service</dt><dd>{r.service || 'Not sure yet'}</dd><dt>Message</dt><dd>{r.message || 'None'}</dd><dt>Account</dt><dd>{r.user_id ? <Link href={'/admin/customers/' + r.user_id}>Open customer</Link> : 'Sent without an account'}</dd></dl></section>
    <section className="p"><div className="p-h"><h2>Status</h2></div><Form action={setRequestStatus} button="Update status"><input type="hidden" name="id" value={r.id} /><label>Stage<select name="status" key={r.status} defaultValue={r.status}>{['new', 'contacted', 'assessment', 'accepted', 'closed', 'cancelled'].map((s) => <option key={s} value={s}>{nice(s)}</option>)}</select></label></Form></section></div>
    <section className="p"><div className="p-h"><h2>Staff notes</h2><span className="muted">Customers never see these</span></div><Form action={addNote} button="Add note" reset><input type="hidden" name="id" value={r.id} /><label>Note<textarea name="body" required maxLength={4000} /></label></Form>
      {notes?.length ? <div className="tw" style={{ marginTop: 18 }}><table className="t"><tbody>{notes.map((n) => { const a = n.profiles as unknown as { full_name: string; email: string } | null; return <tr key={n.id}><td style={{ whiteSpace: 'pre-wrap' }}>{n.body}<small>{a?.full_name || a?.email || 'Former staff'}, {when(n.created_at)}</small></td></tr>; })}</tbody></table></div> : <Empty>No notes yet.</Empty>}</section></>;
}
