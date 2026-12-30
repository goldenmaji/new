import Link from 'next/link';
import { notFound } from 'next/navigation';
import { bulk } from '@/app/record-actions';
import { Bulk } from '@/components/bulk';
import { Empty, Top } from '@/components/dash';
import { Locked } from '@/components/locked';
import { RecordTable } from '@/components/record-table';
import { nice } from '@/lib/format';
import { bulkStatuses, statusOf } from '@/lib/modules';
import { find, modFor, phiOn, refMaps, SIZE, type Query } from '@/lib/records';
import { can, need } from '@/lib/server';
export default async function Page({ params, searchParams }: { params: Promise<{ mod: string }>; searchParams: Promise<Query & { done?: string }> }) {
  const p = await need('staff'), m = modFor((await params).mod, p), s = await searchParams;
  if (!m) notFound();
  const [{ rows, count, page, sort, asc, error }, maps, on] = await Promise.all([find(m, s), refMaps(m.fields.filter((f) => f.list || f.k === s.by?.split(':')[0])), m.phi ? phiOn() : true]);
  const write = can(p, m.write) && on, base = `/admin/m/${m.key}`, url = (o: Record<string, string | undefined>) => { const q = new URLSearchParams(); for (const [k, v] of Object.entries({ q: s.q, status: s.status, by: s.by, sort: s.sort, dir: s.dir, ...o })) if (v) q.set(k, v); return base + (q.size ? '?' + q : ''); };
  const sts = statusOf(m)?.o, by = s.by?.split(':'), bf = by && m.fields.find((f) => f.k === by[0] && f.t === 'ref'), pages = Math.max(1, Math.ceil(count / SIZE));
  return <><Top title={m.title} sub={`${count} ${count === 1 ? 'record' : 'records'}`} p={p} search={{ action: base, q: s.q, label: 'Search ' + m.title.toLowerCase() }} />
    {m.phi && !on && <Locked boss={can(p, 'super_admin')} />}
    {s.done && <p className="msg ok" style={{ marginBottom: 16 }}>{s.done === 'deleted' ? 'Deleted.' : 'Added.'}</p>}
    <section className="p"><div className="p-h">{sts ? <div className="seg"><Link href={url({ status: undefined, page: undefined })} className={s.status ? '' : 'on'}>All</Link>{sts.map((x) => <Link key={x} href={url({ status: x })} className={x === s.status ? 'on' : ''}>{nice(x)}</Link>)}</div> : <span />}
      <div className="row"><a className="btn soft small" href={url({}).replace(base, base + '/export')}>Export CSV</a>{write && m.key !== 'customers' && <Link className="btn small" href={base + '/new' + (bf ? `?${by![0]}=${by![1]}` : '')}>Add {m.one}</Link>}</div></div>
      {m.help && <p className="muted" style={{ marginBottom: 16, maxWidth: '80ch' }}>{m.help}</p>}
      {bf && <p style={{ marginBottom: 16 }}><span className="tag">{bf.label}: {maps[bf.ref!]?.get(by![1]) || 'selected'}</span> <Link href={url({ by: undefined })}>Show all</Link></p>}
      {error ? <Empty>This section could not load. Please refresh the page.</Empty> : rows.length ? <Bulk mod={m.key} action={bulk} statuses={write ? bulkStatuses(m) : []} canDelete={can(p, m.key === 'customers' ? 'super_admin' : 'admin')} exportUrl={base + '/export'}><RecordTable m={m} rows={rows} maps={maps} link={(k) => url({ sort: k, dir: sort === k && asc ? 'desc' : 'asc' })} sort={sort} asc={asc} /></Bulk>
        : <Empty>{s.q || s.status || s.by ? 'Nothing matches. Try another search or filter.' : `No ${m.title.toLowerCase()} yet.`}{write && m.key !== 'customers' && !s.q && <Link className="btn small" href={base + '/new'}>Add {m.one}</Link>}</Empty>}
      {pages > 1 && <div className="pager"><span className="muted">Page {page} of {pages}</span><div className="row">{page > 1 && <Link className="btn soft small" href={url({ page: String(page - 1) })}>Previous</Link>}{page < pages && <Link className="btn soft small" href={url({ page: String(page + 1) })}>Next</Link>}</div></div>}
    </section></>;
}
