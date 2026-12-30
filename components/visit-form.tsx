import { bookVisit } from '@/app/actions';
import { Form } from './form';
export function VisitForm() {
  return <Form action={bookVisit} button="Request this time" reset>
    <label>Type<select name="kind">{['Care assessment', 'Home tour', 'Phone call', 'Family meeting'].map((k) => <option key={k}>{k}</option>)}</select></label>
    <label>Date and time<input type="datetime-local" name="starts_at" required /><small>North Carolina time</small></label>
    <label>Note<textarea name="note" maxLength={1000} /><small>Please leave out medical details.</small></label></Form>;
}
