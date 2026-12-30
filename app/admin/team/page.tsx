import { setRole } from '@/app/actions';
import { Tag, Top } from '@/components/dash';
import { Form } from '@/components/form';
import { need, sb } from '@/lib/server';
import type { Profile } from '@/lib/types';
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const p = await need('super_admin'), c = await sb(), q = ((await searchParams).q || '').trim().toLowerCase();
  const { data } = await c.from('profiles').select('*').neq('role', 'customer').order('created_at');
  const found = q ? ((await c.from('profiles').select('*').eq('email', q).eq('role', 'customer')).data || []) : [];
  const Row = (r: Profile) => <tr key={r.id}><td>{r.full_name || r.email}<small>{r.email}</small></td><td><Tag s={r.role} /></td><td>{r.id === p.id ? <span className="muted">This is you</span> : <Form action={setRole} button="Save" btn="btn soft small" confirm={`Change access for ${r.email}?`}><input type="hidden" name="id" value={r.id} /><select name="role" key={r.role} defaultValue={r.role} aria-label={'Role for ' + r.email}><option value="customer">Customer (no staff access)</option><option value="staff">Staff</option><option value="admin">Admin</option><option value="super_admin">Super admin</option></select></Form>}</td></tr>;
  return <><Top title="Team access" p={p} /><section className="p" style={{ marginBottom: 20 }}><div className="p-h"><h2>Give someone access</h2></div><p className="muted" style={{ marginBottom: 14 }}>Ask them to create an account on the website first. Then find them here by email.</p><form className="row" action="/admin/team"><input className="inp" style={{ maxWidth: 340 }} name="q" type="email" required defaultValue={q} placeholder="name@example.com" aria-label="Email" /><button className="btn">Find</button></form>
    {q && (found.length ? <div className="tw" style={{ marginTop: 16 }}><table className="t"><tbody>{(found as Profile[]).map(Row)}</tbody></table></div> : <p className="msg er" style={{ marginTop: 14 }}>No customer account uses that email.</p>)}</section>
    <section className="p"><div className="p-h"><h2>Current team</h2></div><div className="tw"><table className="t"><thead><tr><th>Person</th><th>Role</th><th>Change</th></tr></thead><tbody>{((data || []) as Profile[]).map(Row)}</tbody></table></div><dl className="dl" style={{ marginTop: 24 }}><dt>Staff</dt><dd>Requests, customers, visits and messages</dd><dt>Admin</dt><dd>Everything staff can do, plus the website and settings</dd><dt>Super admin</dt><dd>Everything, plus team access</dd></dl></section></>;
}
