import Link from 'next/link';
import { notFound } from 'next/navigation';
import { bulk } from '@/app/record-actions';
import { RequestNotes } from '@/components/request-notes';
import { Top } from '@/components/dash';
import { Form } from '@/components/form';
import { Locked } from '@/components/locked';
import { RecordForm } from '@/components/record-form';
import { RecordTable } from '@/components/record-table';
import { day } from '@/lib/format';
import { modules } from '@/lib/modules';
import { find, modFor, nameOf, options, phiOn, refMaps, type Row } from '@/lib/records';
import { can, need, sb } from '@/lib/server';
export default async function Page({ params, searchParams }: { params: Promise<{ mod: string; id: string }>; searchParams: Promise<Record<string, string>> }) {
  const p = await need('staff'), { mod, id } = await params, m = modFor(mod, p), qs = await searchParams, isNew = id === 'new';
  if (!m || (isNew && m.key === 'customers') || (!isNew && !/^[0-9a-f-]{36}$/.test(id))) notFound();
  const on = m.phi ? await phiOn() : true, write = can(p, m.write) && on;
  let row: Row | undefined;
  if (!isNew) { let x = (await sb()).from(m.table).select('*').eq('id', id); if (m.key === 'customers') x = x.eq('role', 'customer'); row = (await x.maybeSingle()).data as Row; if (!row) notFound(); }
  const refs = [...new Set(m.fields.filter((f) => f.t === 'ref').map((f) => f.ref!))], opts = Object.fromEntries(await Promise.all(refs.map(async (r) => [r, await options(r)] as const)));
  const kids = isNew ? [] : await Promise.all(modules.filter((k) => can(p, k.read)).flatMap((k) => k.fields.filter((f) => f.t === 'ref' && f.ref === m.key).map((f) => ({ k, f }))).map(async ({ k, f }) => ({ k, f, ...(await find(k, { by: `${f.k}:${id}` }, { limit: 5 })), maps: await refMaps(k.fields.filter((x) => x.list && x.k !== f.k)) })));
  const preset = Object.fromEntries(m.fields.filter((f) => qs[f.k]).map((f) => [f.k, qs[f.k]]));
  return <><Top title={row ? nameOf(m, row) : `Add ${m.one}`} sub={row ? `${m.title}, added ${day(String(row.created_at))}` : m.title} p={p} />
    {m.phi && !on && <Locked boss={can(p, 'super_admin')} />}{qs.added && <p className="msg ok" style={{ marginBottom: 16 }}>Added. You can add another.</p>}
    <section className="p"><div className="p-h"><Link href={'/admin/m/' + m.key}>Back to {m.title.toLowerCase()}</Link><div className="row">{m.key === 'customers' && <Link className="btn small" href={'/admin/messages?c=' + id}>Send message</Link>}
      {!isNew && can(p, m.key === 'customers' ? 'super_admin' : 'admin') && <Form action={bulk} button="Delete" btn="btn danger small" className="row" confirm={`Delete this ${m.one} for good? This cannot be undone.`}><input type="hidden" name="_mod" value={m.key} /><input type="hidden" name="_do" value="delete" /><input type="hidden" name="_back" value="1" /><input type="hidden" name="ids" value={id} /></Form>}</div></div>
      {m.help && <p className="muted" style={{ marginBottom: 18, maxWidth: '80ch' }}>{m.help}</p>}{m.key === 'customers' && <p style={{ marginBottom: 18 }}>Email: <a href={'mailto:' + row!.email}>{String(row!.email)}</a></p>}
      <RecordForm key={String(row?.updated_at || 'new')} m={m} row={row} opts={opts} preset={preset} readOnly={!write} /></section>
    {m.key === 'requests' && !isNew && <RequestNotes id={id} />}
    {kids.map(({ k, f, rows, count, maps }) => <section className="p mt" key={k.key + f.k}><div className="p-h"><h2>{k.title}{count ? ` (${count})` : ''}</h2><div className="row">{count > 5 && <Link className="btn soft small" href={`/admin/m/${k.key}?by=${f.k}:${id}`}>View all</Link>}{can(p, k.write) && (!k.phi || on) && <Link className="btn soft small" href={`/admin/m/${k.key}/new?${f.k}=${id}`}>Add {k.one}</Link>}</div></div>{rows.length ? <RecordTable m={k} rows={rows} maps={maps} pick={false} hide={f.k} /> : <p className="muted">None yet.</p>}</section>)}</>;
}
