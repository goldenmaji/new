import { saveSettings } from '@/app/actions';
import { Top } from '@/components/dash';
import { Form } from '@/components/form';
import { ProfileForms } from '@/components/profile-form';
import { can, need, sb } from '@/lib/server';
import type { Settings } from '@/lib/types';
export default async function Page() {
  const [p, { data }] = await Promise.all([need('staff'), (await sb()).from('site_settings').select('*').single()]); const s = data as Settings;
  return <><Top title="Settings" p={p} />{can(p, 'admin') && <section className="p" style={{ marginBottom: 20 }}><div className="p-h"><h2>Business details on the website</h2></div><Form action={saveSettings} button="Save business details">
    <div className="two"><label>Main phone<input name="phone" required defaultValue={s.phone} /></label><label>Email<input name="email" type="email" required defaultValue={s.email} /></label></div><div className="two"><label>Second phone<input name="phone2" defaultValue={s.phone2} /></label><label>Third phone<input name="phone3" defaultValue={s.phone3} /></label></div><label>Address<input name="address" required defaultValue={s.address} /></label><label>Hours<input name="hours" defaultValue={s.hours} /></label><label>Notice at the top of every page<input name="announcement" maxLength={300} defaultValue={s.announcement} /><small>Leave empty for no notice</small></label></Form></section>}<ProfileForms p={p} /></>;
}
