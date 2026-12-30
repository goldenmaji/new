import { todayNC } from '@/lib/records';
import { sb } from '@/lib/server';
export async function Notices({ who }: { who: string[] }) {
  const t = todayNC(), { data } = await (await sb()).from('announcements').select('id,title,body').in('audience', who).lte('starts_on', t).or(`ends_on.is.null,ends_on.gte.${t}`).order('starts_on', { ascending: false }).limit(3);
  return data?.length ? <div className="notices">{data.map((n) => <div key={n.id}><b>{n.title}</b><p>{n.body}</p></div>)}</div> : null;
}
