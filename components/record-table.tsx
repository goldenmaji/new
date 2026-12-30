import { FastLink as Link } from '@/components/dash-client';
import { PEOPLE } from '@/lib/nav';
import { initials, Tag } from './dash';
import { REFS, type Mod } from '@/lib/modules';
import { nameOf, show, todayNC, type Row } from '@/lib/records';
const soon = () => new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
export function RecordTable({ m, rows, maps, link, sort, asc, pick = true, hide }: { m: Mod; rows: Row[]; maps: Record<string, Map<string, string>>; link?: (k: string) => string; sort?: string; asc?: boolean; pick?: boolean; hide?: string }) {
  const cols = m.fields.filter((f) => f.list && f.k !== hide && !m.name.includes(f.k)), t = todayNC(), s = soon();
  const H = ({ k, l }: { k: string; l: string }) => link ? <Link href={link(k)} aria-label={'Sort by ' + l}>{l}{sort === k ? (asc ? ' ↑' : ' ↓') : ''}</Link> : <>{l}</>;
  return (<div className={'tw' + (pick ? ' tall' : '')}><table className="t"><thead><tr>{pick && <th className="ck"><input type="checkbox" data-all="" aria-label="Select all on this page" /></th>}<th><H k={m.name[0]} l={m.one[0].toUpperCase() + m.one.slice(1)} /></th>{cols.map((f) => <th key={f.k}><H k={f.k} l={f.label} /></th>)}</tr></thead>
    <tbody>{rows.map((r) => <tr key={r.id}>{pick && <td className="ck"><input type="checkbox" name="ids" value={r.id} aria-label={'Select ' + nameOf(m, r)} /></td>}
      <td><span className="nm">{PEOPLE.includes(m.key) && <span className="av s" aria-hidden="true">{initials(nameOf(m, r))}</span>}<span><Link className="go1" href={`/admin/m/${m.key}/${r.id}`}>{nameOf(m, r)}</Link>{m.key === 'customers' && <small>{String(r.email)}</small>}</span></span></td>
      {cols.map((f) => { const v = r[f.k], text = show(f, v, maps), late = m.expiry?.includes(f.k) && v ? (String(v) < t ? 'late' : String(v) <= s ? 'near' : '') : '';
        return <td key={f.k}>{f.t === 'image' ? (v ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={String(v)} alt="" style={{ height: 40, width: 60, objectFit: 'cover', borderRadius: 8 }} /> : '') : f.k === 'status' ? <Tag s={String(v)} /> : f.t === 'file' ? (v ? <a href={'/file?p=' + encodeURIComponent(String(v))} target="_blank">Open</a> : '') : f.t === 'area' ? <span className="clip">{text.slice(0, 80)}</span> : late ? <span className={'tag ' + (late === 'late' ? 'r' : 'w')}>{text}</span> : text || <span className="nil">Not set</span>}</td>; })}</tr>)}</tbody></table></div>);
}
export const refName = (k: string) => Object.keys(REFS).includes(k);
