import { cancelVisit } from '@/app/actions';
import { Empty, Tag, Top } from '@/components/dash';
import { Sure } from '@/components/form';
import { VisitForm } from '@/components/visit-form';
import { when } from '@/lib/format';
import { need, sb, uid } from '@/lib/server';
import type { Visit } from '@/lib/types';
export default async function Page() {
  const id = await uid(), [p, { data }] = await Promise.all([need(), (await sb()).from('visits').select('*').eq('customer_id', id).order('starts_at', { ascending: false })]);
  const rows = (data || []) as Visit[], now = new Date().toISOString();
  return <><Top title="Visits" p={p} /><div className="cols"><section className="p"><div className="p-h"><h2>Your visits</h2></div>{rows.length ? <div className="tw"><table className="t"><thead><tr><th>Type</th><th>When</th><th>Status</th><th /></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td>{r.kind}<small>{r.note}</small></td><td>{when(r.starts_at)}</td><td><Tag s={r.status} /></td><td>{['requested', 'confirmed'].includes(r.status) && +new Date(r.starts_at) > +new Date(now) && <form action={cancelVisit}><input type="hidden" name="id" value={r.id} /><Sure ask="Cancel this visit?" className="btn danger small">Cancel</Sure></form>}</td></tr>)}</tbody></table></div> : <Empty>No visits yet. Choose a time and we will confirm it.</Empty>}</section><section className="p"><div className="p-h"><h2>Request a visit</h2></div><VisitForm /></section></div></>;
}
