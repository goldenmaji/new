import { setPhi } from '@/app/record-actions';
import { Top } from '@/components/dash';
import { Form } from '@/components/form';
import { when } from '@/lib/format';
import { need, sb } from '@/lib/server';
export default async function Page() {
  const p = await need('super_admin'); const { data: d } = await (await sb()).from('compliance').select('*,profiles(email)').single(); const on = !!d?.phi_enabled;
  return <><Top title="Resident privacy" p={p} /><section className="p" style={{ maxWidth: 860 }}><div className="p-h"><h2>{on ? 'Resident records are on' : 'Resident records are locked'}</h2><span className={'tag' + (on ? '' : ' r')}>{on ? 'On' : 'Locked'}</span></div>
    <p style={{ marginBottom: 16 }}>Resident, medication, incident and billing records are protected health information. The database refuses to save them until these steps are done.</p>
    {on ? <><p className="muted" style={{ marginBottom: 16 }}>Confirmed by {(d.profiles as { email: string } | null)?.email} on {d.confirmed_at && when(d.confirmed_at)}.</p><Form action={setPhi} button="Lock resident records" btn="btn danger" confirm="Lock resident records? Staff will be able to read but not save them."><input type="hidden" name="on" value="0" /></Form></>
      : <Form action={setPhi} button="Turn on resident records"><input type="hidden" name="on" value="1" /><label className="chk"><input type="checkbox" name="baa" required /><span>We signed a Business Associate Agreement with Supabase.</span></label><label className="chk"><input type="checkbox" name="addon" required /><span>The Supabase HIPAA add-on is active and this project is set to High Compliance.</span></label><label className="chk"><input type="checkbox" name="host" required /><span>The company that hosts this website has also signed a Business Associate Agreement.</span></label></Form>}
    <p style={{ marginTop: 18 }}><a href="https://supabase.com/docs/guides/platform/hipaa-projects" target="_blank" rel="noreferrer">Supabase HIPAA steps</a></p></section></>;
}
