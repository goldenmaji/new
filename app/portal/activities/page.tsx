import { Empty, Top } from '@/components/dash';
import { when } from '@/lib/format';
import { need, sb } from '@/lib/server';
export default async function Page() {
  const [p, { data }] = await Promise.all([need(), (await sb()).from('activities').select('id,title,kind,starts_at,details').eq('share', true).gte('starts_at', new Date(Date.now() - 36e5).toISOString()).order('starts_at').limit(60)]);
  return <><Top title="Activities" sub="What is planned at the home" p={p} /><section className="p">{data?.length ? <div className="tw"><table className="t"><thead><tr><th>Activity</th><th>When</th><th>Type</th></tr></thead><tbody>{data.map((a) => <tr key={a.id}><td>{a.title}<small>{a.details}</small></td><td>{when(a.starts_at)}</td><td>{a.kind}</td></tr>)}</tbody></table></div> : <Empty>Planned activities will show here once your loved one has a room with us.</Empty>}</section></>;
}
