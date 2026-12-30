import Link from 'next/link';
import { Plus, ShieldCheck } from 'lucide-react';
import { sendRequest } from '@/app/actions';
import { Form } from './form';
/* Short request form for the homepage hero. It lands in Care requests like the longer one. */
export function QuickForm({ services }: { services: string[] }) {
  return (<div className="qf"><h2>Get a free consultation</h2><p>No obligation. We reply during office hours.</p>
    <Form action={sendRequest} button="Request my free call" reset>
      <div className="two"><label>What do you need?<select name="service" defaultValue=""><option value="">Not sure yet</option>{services.map((s) => <option key={s}>{s}</option>)}</select></label><label>Zip code<input name="zip" maxLength={10} inputMode="numeric" autoComplete="postal-code" /></label></div>
      <div className="two"><label>Name<input name="name" required minLength={2} maxLength={120} autoComplete="name" /></label><label>Phone<input name="phone" type="tel" required maxLength={40} autoComplete="tel" /></label></div>
      <label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
      <details><summary><Plus size={17} />More details (optional)</summary><textarea name="message" maxLength={3000} aria-label="More details" placeholder="Please leave out medical details" /></details>
      <label className="hp" aria-hidden="true">Company<input name="company" tabIndex={-1} autoComplete="off" /></label><input type="hidden" name="consent" value="on" />
      <p className="fine"><ShieldCheck size={17} /><span>By sending this, you agree that we may contact you about your request. See our <Link href="/privacy-policy">Privacy Policy</Link>.</span></p>
    </Form></div>);
}
