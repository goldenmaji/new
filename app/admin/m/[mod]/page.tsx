import { FastLink as Link, Icon } from '@/components/dash-client';
import { Density } from '@/components/frame';
import { Download, Plus, Search, X } from 'lucide-react';
import { notFound } from 'next/navigation';
import { bulk } from '@/app/record-actions';
import { Bulk } from '@/components/bulk';
import { Empty, Top } from '@/components/dash';
import { Locked } from '@/components/locked';
import { RecordTable } from '@/components/record-table';
import { nice } from '@/lib/format';
import { bulkStatuses, MODS, statusOf } from '@/lib/modules';
import { find, modFor, phiOn, refMaps, SIZE, type Query } from '@/lib/records';
import { can, need } from '@/lib/server';
export default async function Page({ params, searchParams }: { params: Promise<{ mod: string }>; searchParams: Promise<Query & { done?: string }> }) {
  const raw = MODS[(await params).mod], s = await searchParams;
  if (!raw) notFound();
  const [p, found, maps, open] = await Promise.all([need('staff'), find(raw, s), refMaps(raw.fields.filter((f) => f.list || f.k === s.by?.split(':')[0])), phiOn()]);
  const m = modFor(raw.key, p), on = !raw.phi || open, { rows, count, page, sort, asc, error } = found;
  if (!m) notFound();
  const write = can(p, m.write) && on, base = `/admin/m/${m.key}`, url = (o: Record<string, string | undefined>) => { const q = new URLSearchParams(); for (const [k, v] of Object.entries({ q: s.q, status: s.status, by: s.by, sort: s.sort, dir: s.dir, ...o })) if (v) q.set(k, v); return base + (q.size ? '?' + q : ''); };
  const sts = statusOf(m)?.o, by = s.by?.split(':'), bf = by && m.fields.find((f) => f.k === by[0] && f.t === 'ref'), pages = Math.max(1, Math.ceil(count / SIZE));
  const first = count ? (page - 1) * SIZE + 1 : 0, last = Math.min(count, page * SIZE), addable = write && m.key !== 'customers';
  return <><Top title={m.title} sub={m.help || `Everything about ${m.title.toLowerCase()} in one place.`} p={p}>{addable && <Link className="btn" href={base + '/new' + (bf ? `?${by![0]}=${by![1]}` : '')}><Plus size={18} />Add {m.one}</Link>}</Top>
    {m.phi && !on && <Locked boss={can(p, 'super_admin')} />}
    {s.done && <p className="msg ok" style={{ marginBottom: 16 }}>{s.done === 'deleted' ? 'Deleted.' : 'Added.'}</p>}
    <section className="p list">{sts && <nav className="tabs" aria-label="Filter by status"><Link href={url({ status: undefined, page: undefined })} className={s.status ? '' : 'on'}>All</Link>{sts.map((x) => <Link key={x} href={url({ status: x })} className={x === s.status ? 'on' : ''}>{nice(x)}</Link>)}</nav>}
      <div className="tool"><form className="search" action={base}><Search size={18} />{s.status && <input type="hidden" name="status" value={s.status} />}{s.by && <input type="hidden" name="by" value={s.by} />}<input name="q" defaultValue={s.q} placeholder={'Search ' + m.title.toLowerCase()} aria-label={'Search ' + m.title.toLowerCase()} /></form>
        {(s.q || bf) && <span className="row">{bf && <Link className="chip" href={url({ by: undefined })}>{bf.label}: {maps[bf.ref!]?.get(by![1]) || 'selected'} <X size={14} /></Link>}{s.q && <Link className="chip" href={url({ q: undefined })}>“{s.q}” <X size={14} /></Link>}</span>}
        <span className="grow" /><Density /><a className="btn soft small" href={url({}).replace(base, base + '/export')}><Download size={16} />Export</a></div>
      {error ? <Empty>This section could not load. Please refresh the page.</Empty> : rows.length ? <Bulk mod={m.key} action={bulk} statuses={write ? bulkStatuses(m) : []} canDelete={can(p, m.key === 'customers' ? 'super_admin' : 'admin')} exportUrl={base + '/export'}><RecordTable m={m} rows={rows} maps={maps} link={(k) => url({ sort: k, dir: sort === k && asc ? 'desc' : 'asc' })} sort={sort} asc={asc} /></Bulk>
        : <Empty><span className="ico"><Icon k={m.key} size={22} /></span><h2>{s.q || s.status || s.by ? 'Nothing matches' : `No ${m.title.toLowerCase()} yet`}</h2><p>{s.q || s.status || s.by ? 'Try another search or filter.' : m.key === 'customers' ? 'People who create an account on the website show here.' : `Add the first ${m.one} to get started.`}</p>{addable && !s.q && !s.status && <Link className="btn small" href={base + '/new'}>Add {m.one}</Link>}</Empty>}
      {count > 0 && <div className="pager"><span className="muted">{first} to {last} of {count}</span>{pages > 1 && <div className="row">{page > 1 && <Link className="btn soft small" href={url({ page: String(page - 1) })}>Previous</Link>}{page < pages && <Link className="btn soft small" href={url({ page: String(page + 1) })}>Next</Link>}</div>}</div>}
    </section></>;
}
