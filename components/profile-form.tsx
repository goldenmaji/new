import { newPassword, saveProfile } from '@/app/actions';
import type { Profile } from '@/lib/types';
import { Form } from './form';
export function ProfileForms({ p }: { p: Profile }) {
  return <div className="cols eq" id="profile"><div className="p"><div className="p-h"><h2>Your details</h2></div><Form action={saveProfile} button="Save details"><label>Email<input value={p.email} readOnly /></label><label>Full name<input name="full_name" defaultValue={p.full_name} maxLength={120} autoComplete="name" /></label><label>Phone<input name="phone" type="tel" defaultValue={p.phone} maxLength={40} autoComplete="tel" /></label><label>Zip code<input name="zip" defaultValue={p.zip} maxLength={12} /></label></Form></div>
    <div className="p"><div className="p-h"><h2>Password</h2></div><Form action={newPassword} button="Change password" reset><label>New password<input name="password" type="password" minLength={10} required autoComplete="new-password" /><small>At least 10 characters</small></label></Form></div></div>;
}
