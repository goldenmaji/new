import { review } from '@/app/record-actions';
import { Top } from '@/components/dash';
import { Form } from '@/components/form';
import { need } from '@/lib/server';
export default async function Page() {
  const p = await need();
  return <><Top title="Leave a review" p={p} /><section className="p" style={{ maxWidth: 720 }}><p className="muted" style={{ marginBottom: 18 }}>Tell other families what it is like to work with us, good or bad. Our team reads every review before it goes online.</p><Form action={review} button="Send review" reset><label>Your relationship<input name="relation" maxLength={120} placeholder="Such as sister or guardian" /></label><label>Your review<textarea name="quote" required minLength={20} maxLength={1500} style={{ minHeight: 170 }} /><small>Please leave out names and health details.</small></label><label className="chk"><input type="checkbox" name="ok" required /><span>You may show this on the website with my name: {p.full_name || 'Family member'}.</span></label></Form></section></>;
}
