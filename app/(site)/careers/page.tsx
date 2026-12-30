import type { Metadata } from 'next';
import { PageHead } from '@/components/page-head';
import { apply } from '@/app/record-actions';
import { Form } from '@/components/form';
import { getJobs } from '@/lib/data';
import { MODS } from '@/lib/modules';
export const metadata: Metadata = { title: 'Careers', description: 'Apply to work with Golden Care NC LLC as a caregiver or support professional in Garner, North Carolina.', alternates: { canonical: '/careers' } };
export default async function Page() {
  const jobs = await getJobs(), lines = (t: string) => t.split('\n').map((x) => x.replace(/^[-*•]\s*/, '').trim()).filter(Boolean);
  return <><PageHead title="Work with us" text="We are always glad to hear from kind, dependable people who want to support residents in North Carolina." image="/media/golden-care-nc5.webp" />
    {jobs.length > 0 && <section className="s"><div className="head"><h2>Open positions</h2></div><div className="jobs">{jobs.map((j) => <details className="box" key={j.id}><summary><span><b>{j.title}</b>{[j.kind, j.location, j.pay].filter(Boolean).join(', ')}</span><span className="btn soft small">Details</span></summary><div className="stack"><p>{j.summary}</p>{j.duties && <><h3>What you will do</h3><ul>{lines(j.duties).map((x) => <li key={x}>{x}</li>)}</ul></>}{j.needs && <><h3>What you need</h3><ul>{lines(j.needs).map((x) => <li key={x}>{x}</li>)}</ul></>}<a className="btn" href="#apply">Apply now</a></div></details>)}</div></section>}
    <section className="s ask" id="apply"><div className="stack" style={{ alignContent: 'start' }}><h2 className="big">Apply in two minutes</h2><p>Tell us a little about yourself. If there is a fit, we will call you to talk about openings, checks and training.</p></div>
      <Form action={apply} button="Send application" reset><div className="two"><label>Full name<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label><label>Phone<input name="phone" type="tel" required maxLength={40} autoComplete="tel" /></label></div><div className="two"><label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" /></label><label>Role<select name="position">{MODS.staff.fields.find((f) => f.k === 'position')!.o!.map((o) => <option key={o}>{o}</option>)}</select></label></div><label>About you<textarea name="about" maxLength={3000} /><small>Experience, certifications and when you can work. Do not include your Social Security number.</small></label><label className="hp" aria-hidden="true">Company<input name="company" tabIndex={-1} autoComplete="off" /></label><label className="chk"><input type="checkbox" name="consent" required /><span>I agree that Golden Care NC LLC may contact me about this application.</span></label></Form></section></>;
}
