import { clock } from '@/app/record-actions';
import { Empty, Tag, Top } from '@/components/dash';
import { Form } from '@/components/form';
import { when } from '@/lib/format';
import { need, sb } from '@/lib/server';
export default async function Page() {
  const p = await need('staff'), c = await sb();
  const { data: me } = await c.from('staff_members').select('id').eq('profile_id', p.id);
  const ids = (me || []).map((x) => x.id), now = new Date().toISOString();
  const [a, t] = ids.length ? await Promise.all([c.from('shifts').select('*,homes(name,address)').in('staff_id', ids).gte('ends_at', new Date(Date.now() - 7 * 864e5).toISOString()).neq('status', 'cancelled').order('starts_at').limit(60), c.from('tasks').select('id,title,due_on,status').in('staff_id', ids).neq('status', 'done').order('due_on').limit(30)]) : [{ data: [] }, { data: [] }];
  return <><Top title="My shifts" p={p} />{!ids.length ? <section className="p"><Empty>Your login is not linked to the staff directory yet. An admin can link it by opening your staff record and choosing your login account.</Empty></section> : <div className="cols"><section className="p"><div className="p-h"><h2>Shifts</h2></div>{a.data?.length ? <div className="tw"><table className="t"><thead><tr><th>Shift</th><th>Status</th><th>Clock</th></tr></thead><tbody>{a.data.map((s) => <tr key={s.id}><td>{s.homes?.name}<small>{when(s.starts_at)} to {when(s.ends_at)}</small></td><td><Tag s={s.status} /></td><td>{s.clock_in && <small>In {when(s.clock_in)}</small>}{s.clock_out && <small>Out {when(s.clock_out)}</small>}{(s.status === 'in progress' || (s.status === 'scheduled' && s.ends_at > now)) && <Form action={clock} button={s.clock_in ? 'Clock out' : 'Clock in'} btn="btn small"><input type="hidden" name="id" value={s.id} /></Form>}</td></tr>)}</tbody></table></div> : <Empty>You have no shifts coming up.</Empty>}</section>
    <section className="p"><div className="p-h"><h2>My tasks</h2></div>{t.data?.length ? <div className="alerts">{t.data.map((x) => <a key={x.id} href={'/admin/m/tasks/' + x.id}><span>{x.title}</span><Tag s={x.status} /></a>)}</div> : <Empty>No tasks for you.</Empty>}</section></div>}</>;
}
