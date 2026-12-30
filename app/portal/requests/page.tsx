import { cancelRequest } from '@/app/actions';
import { Empty, Tag, Top } from '@/components/dash';
import { Sure } from '@/components/form';
import { RequestForm } from '@/components/request-form';
import { byKind } from '@/lib/data';
import { day } from '@/lib/format';
import { need, sb, uid } from '@/lib/server';
import type { Req } from '@/lib/types';
export default async function Page() {
  const id = await uid(), [p, { data }, services] = await Promise.all([need(), (await sb()).from('care_requests').select('*').eq('user_id', id).order('created_at', { ascending: false }), byKind('service')]);
  const rows = (data || []) as Req[];
  return <><Top title="Care requests" p={p} /><div className="cols"><section className="p"><div className="p-h"><h2>Your requests</h2></div>{rows.length ? <div className="tw"><table className="t"><thead><tr><th>Service</th><th>Sent</th><th>Status</th><th /></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td>{r.service || 'General enquiry'}<small>{r.message.slice(0, 90)}</small></td><td>{day(r.created_at)}</td><td><Tag s={r.status} /></td><td>{['new', 'contacted'].includes(r.status) && <form action={cancelRequest}><input type="hidden" name="id" value={r.id} /><Sure ask="Cancel this request?" className="btn danger small">Cancel</Sure></form>}</td></tr>)}</tbody></table></div> : <Empty>You have no requests yet. Use the form to send your first one.</Empty>}</section>
    <section className="p"><div className="p-h"><h2>New request</h2></div><RequestForm services={services.map((s) => s.title)} d={{ name: p.full_name, email: p.email, phone: p.phone, zip: p.zip }} /></section></div></>;
}
