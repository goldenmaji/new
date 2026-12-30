import type { Metadata } from 'next';
import { apply } from '@/app/record-actions';
import { Form } from '@/components/form';
import { MODS } from '@/lib/modules';
export const metadata: Metadata = { title: 'Careers', description: 'Apply to work with Golden Care NC LLC as a caregiver or support professional in Garner, North Carolina.', alternates: { canonical: '/careers' } };
export default function Page() {
  return <><div className="phead"><h1>Work with us</h1><p>We are always glad to hear from kind, dependable people who want to support residents in North Carolina.</p></div>
    <section className="s ask" style={{ marginTop: 18 }}><div className="stack" style={{ alignContent: 'start' }}><h2 className="big">Apply in two minutes</h2><p>Tell us a little about yourself. If there is a fit, we will call you to talk about openings, checks and training.</p></div>
      <Form action={apply} button="Send application" reset><div className="two"><label>Full name<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label><label>Phone<input name="phone" type="tel" required maxLength={40} autoComplete="tel" /></label></div><div className="two"><label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" /></label><label>Role<select name="position">{MODS.staff.fields.find((f) => f.k === 'position')!.o!.map((o) => <option key={o}>{o}</option>)}</select></label></div><label>About you<textarea name="about" maxLength={3000} /><small>Experience, certifications and when you can work. Do not include your Social Security number.</small></label><label className="hp" aria-hidden="true">Company<input name="company" tabIndex={-1} autoComplete="off" /></label><label className="chk"><input type="checkbox" name="consent" required /><span>I agree that Golden Care NC LLC may contact me about this application.</span></label></Form></section></>;
}
