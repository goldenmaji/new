import { FastLink as Link, Icon } from '@/components/dash-client';
import { modules } from '@/lib/modules';
import { find, phiOn, refMaps } from '@/lib/records';
import { can, need } from '@/lib/server';
import { RecordTable } from './record-table';
/* Everything linked to this record. It loads after the form, so the form never waits for it. */
export async function Related({ mod, id }: { mod: string; id: string }) {
  const p = await need('staff'), on = await phiOn();
  const kids = await Promise.all(modules.filter((k) => can(p, k.read)).flatMap((k) => k.fields.filter((f) => f.t === 'ref' && f.ref === mod).map((f) => ({ k, f }))).map(async ({ k, f }) => { const [r, maps] = await Promise.all([find(k, { by: `${f.k}:${id}` }, { limit: 5 }), refMaps(k.fields.filter((x) => x.list && x.k !== f.k))]); return { k, f, ...r, maps }; }));
  const full = kids.filter((x) => x.count), none = kids.filter((x) => !x.count && can(p, x.k.write) && (!x.k.phi || on));
  return <>{none.length > 0 && <section className="p mt"><div className="p-h"><h2>Add to this record</h2></div><div className="adds">{none.map(({ k, f }) => <Link key={k.key + f.k} href={`/admin/m/${k.key}/new?${f.k}=${id}`}><Icon k={k.key} size={18} />{k.one[0].toUpperCase() + k.one.slice(1)}</Link>)}</div></section>}
    {full.map(({ k, f, rows, count, maps }) => <section className="p mt" key={k.key + f.k}><div className="p-h"><h2>{k.title} <span className="cnt">{count}</span></h2><div className="row">{count > 5 && <Link className="btn soft small" href={`/admin/m/${k.key}?by=${f.k}:${id}`}>View all</Link>}{can(p, k.write) && (!k.phi || on) && <Link className="btn soft small" href={`/admin/m/${k.key}/new?${f.k}=${id}`}>Add {k.one}</Link>}</div></div><RecordTable m={k} rows={rows} maps={maps} pick={false} hide={f.k} /></section>)}</>;
}
