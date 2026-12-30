import { deleteQuote, saveQuote } from '@/app/actions';
import { Top } from '@/components/dash';
import { Form, Sure } from '@/components/form';
import { need, sb } from '@/lib/server';
import type { Quote } from '@/lib/types';
const Fields = ({ q }: { q?: Quote }) => <><input type="hidden" name="id" value={q?.id || ''} /><div className="two"><label>Name<input name="name" required maxLength={120} defaultValue={q?.name} /></label><label>Relationship<input name="relation" maxLength={120} defaultValue={q?.relation} /></label></div><label>Quote<textarea name="quote" required maxLength={1500} defaultValue={q?.quote} /></label><label className="chk"><input type="checkbox" name="published" defaultChecked={q?.published} /><span>Show on the website. This is a real quote and the person agreed to it.</span></label></>;
export default async function Page() {
  const p = await need('admin'); const { data } = await (await sb()).from('testimonials').select('*').order('created_at');
  return <><Top title="Testimonials" p={p} /><div className="cols eq">{((data || []) as Quote[]).map((q) => <section className="p" key={q.id}><div className="p-h"><h2>{q.name}</h2><form action={deleteQuote} className="row"><span className={'tag' + (q.published ? '' : ' x')}>{q.published ? 'Live' : 'Hidden'}</span><input type="hidden" name="id" value={q.id} /><Sure ask="Delete this testimonial?" className="btn danger small">Delete</Sure></form></div><Form action={saveQuote} button="Save"><Fields q={q} /></Form></section>)}<section className="p"><div className="p-h"><h2>Add a testimonial</h2></div><Form action={saveQuote} button="Add" reset><Fields /></Form></section></div></>;
}
