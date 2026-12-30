import { bookVisit } from '@/app/actions';
import { Form } from './form';
export function VisitForm({ customers }: { customers?: { id: string; full_name: string; email: string }[] }) {
  return <Form action={bookVisit} button={customers ? 'Book visit' : 'Request this time'} reset>
    {customers && <label>Customer<select name="customer_id" required defaultValue=""><option value="" disabled>Choose</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.full_name || c.email}</option>)}</select></label>}
    <label>Type<select name="kind">{['Care assessment', 'Home tour', 'Phone call', 'Family meeting'].map((k) => <option key={k}>{k}</option>)}</select></label>
    <label>Date and time<input type="datetime-local" name="starts_at" required /><small>North Carolina time</small></label>
    <label>Note<textarea name="note" maxLength={1000} /><small>Please leave out medical details.</small></label></Form>;
}
