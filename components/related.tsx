import { FastLink as Link } from '@/components/dash-client';
import { modules } from '@/lib/modules';
import { find, phiOn, refMaps } from '@/lib/records';
import { can, need } from '@/lib/server';
import { RecordTable } from './record-table';
/* Everything linked to this record. It loads after the form, so the form never waits for it. */
export async function Related({ mod, id }: { mod: string; id: string }) {
  const p = await need('staff'), on = await phiOn();
  const kids = await Promise.all(modules.filter((k) => can(p, k.read)).flatMap((k) => k.fields.filter((f) => f.t === 'ref' && f.ref === mod).map((f) => ({ k, f }))).map(async ({ k, f }) => { const [r, maps] = await Promise.all([find(k, { by: `${f.k}:${id}` }, { limit: 5 }), refMaps(k.fields.filter((x) => x.list && x.k !== f.k))]); return { k, f, ...r, maps }; }));
  return <>{kids.map(({ k, f, rows, count, maps }) => <section className="p mt" key={k.key + f.k}><div className="p-h"><h2>{k.title}{count ? ` (${count})` : ''}</h2><div className="row">{count > 5 && <Link className="btn soft small" href={`/admin/m/${k.key}?by=${f.k}:${id}`}>View all</Link>}{can(p, k.write) && (!k.phi || on) && <Link className="btn soft small" href={`/admin/m/${k.key}/new?${f.k}=${id}`}>Add {k.one}</Link>}</div></div>{rows.length ? <RecordTable m={k} rows={rows} maps={maps} pick={false} hide={f.k} /> : <p className="muted">None yet.</p>}</section>)}</>;
}
