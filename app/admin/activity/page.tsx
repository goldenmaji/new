import { FastLink as Link } from '@/components/dash-client';
import { Empty, Top } from '@/components/dash';
import { nice, when } from '@/lib/format';
import { modules } from '@/lib/modules';
import { need, sb } from '@/lib/server';
export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const n = Math.max(1, Math.min(2000, Number((await searchParams).page) || 1));
  const [p, { data }] = await Promise.all([need('admin'), (await sb()).from('audit_log').select('*,profiles(full_name,email)').order('id', { ascending: false }).range((n - 1) * 50, n * 50)]);
  const rows = (data || []).slice(0, 50), word: Record<string, string> = { insert: 'Added', update: 'Changed', delete: 'Deleted' };
  return <><Top title="Activity log" sub="Who added, changed or deleted records" p={p} /><section className="p">{rows.length ? <div className="tw"><table className="t"><thead><tr><th>When</th><th>Who</th><th>What</th><th>Details changed</th></tr></thead><tbody>{rows.map((r) => { const m = modules.find((x) => x.table === r.table_name), who = r.profiles as { full_name: string; email: string } | null; return <tr key={r.id}><td>{when(r.at)}</td><td>{who?.full_name || who?.email || 'Website visitor or system'}</td><td>{word[r.action]} {m && r.action !== 'delete' ? <Link href={`/admin/m/${m.key}/${r.row_id}`}>{m.one}</Link> : m?.one || nice(r.table_name).toLowerCase()}</td><td>{(r.fields as string[]).map((k) => m?.fields.find((f) => f.k === k)?.label || nice(k)).join(', ')}</td></tr>; })}</tbody></table></div> : <Empty>Changes will be listed here.</Empty>}
    <div className="pager"><span className="muted">Page {n}</span><div className="row">{n > 1 && <Link className="btn soft small" href={'?page=' + (n - 1)}>Newer</Link>}{(data?.length || 0) > 50 && <Link className="btn soft small" href={'?page=' + (n + 1)}>Older</Link>}</div></div></section></>;
}
