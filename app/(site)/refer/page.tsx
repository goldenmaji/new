import type { Metadata } from 'next';
import { refer } from '@/app/record-actions';
import { Form } from '@/components/form';
import { ContactLines } from '@/components/site';
import { byKind, getSettings } from '@/lib/data';
export const metadata: Metadata = { title: 'Refer Someone', description: 'Care managers, hospitals and community partners can refer a person to Golden Care NC LLC in North Carolina.', alternates: { canonical: '/refer' } };
export default async function Page() {
  const [s, services] = await Promise.all([getSettings(), byKind('service')]);
  return <><div className="phead"><h1>Refer someone for care</h1><p>For care managers, hospital teams, guardians and community partners.</p></div>
    <section className="s ask" style={{ marginTop: 18 }}><div className="stack" style={{ alignContent: 'start' }}><h2 className="big">Send your details first</h2><p>To protect privacy, please leave out the person’s name and health details. We will call you to take those safely.</p><ContactLines s={s} /></div>
      <Form action={refer} button="Send referral" reset><div className="two"><label>Your name<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label><label>Organization<input name="organization" maxLength={120} autoComplete="organization" /></label></div><div className="two"><label>Phone<input name="phone" type="tel" required maxLength={40} autoComplete="tel" /></label><label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" /></label></div><label>Service needed<select name="service"><option value="">Not sure yet</option>{services.map((x) => <option key={x.slug}>{x.title}</option>)}</select></label><label>Timing and general needs<textarea name="message" maxLength={3000} /><small>No names or medical details, please.</small></label><label className="hp" aria-hidden="true">Company<input name="company" tabIndex={-1} autoComplete="off" /></label><label className="chk"><input type="checkbox" name="consent" required /><span>I agree that Golden Care NC LLC may contact me about this referral.</span></label></Form></section></>;
}
