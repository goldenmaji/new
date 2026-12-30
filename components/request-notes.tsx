import { addNote } from '@/app/actions';
import { when } from '@/lib/format';
import { sb } from '@/lib/server';
import { Form } from './form';
export async function RequestNotes({ id }: { id: string }) {
  const { data: notes } = await (await sb()).from('request_notes').select('id,body,created_at,profiles(full_name,email)').eq('request_id', id).order('created_at', { ascending: false });
  return <section className="p mt"><div className="p-h"><h2>Staff notes</h2><span className="muted">Customers never see these</span></div><Form action={addNote} button="Add note" reset><input type="hidden" name="id" value={id} /><label>Note<textarea name="body" required maxLength={4000} /></label></Form>
    {!!notes?.length && <div className="tw" style={{ marginTop: 18 }}><table className="t"><tbody>{notes.map((n) => { const a = n.profiles as unknown as { full_name: string; email: string } | null; return <tr key={n.id}><td style={{ whiteSpace: 'pre-wrap' }}>{n.body}<small>{a?.full_name || a?.email || 'Former staff'}, {when(n.created_at)}</small></td></tr>; })}</tbody></table></div>}</section>;
}
