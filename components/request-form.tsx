import { sendRequest } from '@/app/actions';
import { Form } from './form';
export function RequestForm({ services, d = {} }: { services: string[]; d?: { name?: string; email?: string; phone?: string; zip?: string } }) {
  return (
    <Form action={sendRequest} button="Send request" reset>
      <div className="two">
        <label>Full name<input name="name" required minLength={2} maxLength={120} autoComplete="name" defaultValue={d.name} /></label>
        <label>Phone<input name="phone" type="tel" required maxLength={40} autoComplete="tel" defaultValue={d.phone} /></label>
      </div>
      <div className="two">
        <label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" defaultValue={d.email} /></label>
        <label>Zip code<input name="zip" maxLength={10} inputMode="numeric" autoComplete="postal-code" defaultValue={d.zip} /></label>
      </div>
      <label>Service<select name="service" defaultValue=""><option value="">Not sure yet</option>{services.map((s) => <option key={s}>{s}</option>)}</select></label>
      <label>How can we help?<textarea name="message" maxLength={3000} /><small>Please leave out medical details. We will ask about those by phone.</small></label>
      <label className="hp" aria-hidden="true">Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
      <label className="chk"><input type="checkbox" name="consent" required /><span>I agree that Golden Care NC LLC may contact me about this request.</span></label>
    </Form>
  );
}
