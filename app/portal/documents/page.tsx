import { Empty, Top } from '@/components/dash';
import { day } from '@/lib/format';
import { need, sb } from '@/lib/server';
export default async function Page() {
  const c = await sb(), [p, mine] = await Promise.all([need(), c.rpc('my_residents')]), ids = ((mine.data || []) as { id: string }[]).map((r) => r.id);
  const rows = ids.length ? (await c.from('resident_documents').select('id,title,kind,file,created_at').in('resident_id', ids).eq('share', true).order('created_at', { ascending: false })).data || [] : [];
  return <><Top title="Documents" p={p} /><section className="p"><div className="p-h"><h2>Shared with you</h2></div>{rows.length ? <div className="tw"><table className="t"><thead><tr><th>Document</th><th>Type</th><th>Added</th><th /></tr></thead><tbody>{rows.map((r) => <tr key={r.id}><td>{r.title}</td><td>{r.kind}</td><td>{day(r.created_at)}</td><td>{r.file && <a className="btn soft small" style={{ color: 'var(--green)' }} href={'/file?p=' + encodeURIComponent(r.file)} target="_blank">Open</a>}</td></tr>)}</tbody></table></div> : <Empty>No documents have been shared yet.</Empty>}</section></>;
}
