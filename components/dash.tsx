import { FastLink as Link } from '@/components/dash-client';
import { Search } from 'lucide-react';
import { day, nice } from '@/lib/format';
import type { Area, Link as NavLink } from '@/lib/nav';
import type { Profile } from '@/lib/types';
import { Frame } from './frame';

export function Shell({ p, unread, pinned, areas = [], quick, children }: { p: Profile; unread: number; pinned: NavLink[]; areas?: Area[]; quick?: NavLink[]; children: React.ReactNode }) {
  const staff = p.role !== 'customer';
  return (<div className="dash" suppressHydrationWarning>
    <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.theme==='dark')document.currentScript.parentElement.classList.add('dark')}catch(e){}" }} />
    <Frame pinned={pinned} areas={areas} quick={quick} unread={unread} staff={staff} home={staff ? '/admin' : '/portal'} user={{ name: p.full_name || p.email.split('@')[0], role: nice(p.role), profile: staff ? '/admin/settings#profile' : '/portal/profile' }}>{children}</Frame></div>);
}
export function Top({ title, sub, search, children, lead }: { title: string; sub?: React.ReactNode; p?: Profile; alerts?: number; search?: { action: string; q?: string; label: string }; children?: React.ReactNode; lead?: React.ReactNode }) {
  return (<header className="dt">{lead}<div className="dt-t"><h1>{title}</h1><p>{sub || day(new Date())}</p></div>
    {search && <form className="search" action={search.action}><Search size={18} /><input name="q" defaultValue={search.q} placeholder={search.label} aria-label={search.label} /></form>}{children}</header>);
}
export const initials = (s: string) => s.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('');
const tone: Record<string, string> = { declined: 'x', new: 'w', requested: 'w', assessment: 'w', closed: 'x', cancelled: 'x', completed: 'x', missed: 'r', open: 'w', draft: 'x', void: 'x', waitlist: 'w', discharged: 'x', 'on leave': 'w', 'on hold': 'w', 'to do': 'w', doing: 'w', 'part paid': 'w', sent: 'w', 'not selected': 'x', left: 'x', stopped: 'x', replaced: 'x', denied: 'r', ended: 'x', inactive: 'x', retired: 'x', 'in repair': 'w', 'under review': 'w', 'out of use': 'x', 'looking into it': 'w' };
export const Tag = ({ s }: { s: string }) => <span className={'tag ' + (tone[s] || '')}>{nice(s)}</span>;
export const Empty = ({ children }: { children: React.ReactNode }) => <div className="empty">{children}</div>;
export function Kpi({ icon, c = '', tag, label, value, href, trend }: { icon: React.ReactNode; c?: string; tag?: string; label: string; value: React.ReactNode; href: string; trend?: number }) {
  return <Link className="kpi" href={href}><span className={'ico ' + c}>{icon}</span><span className="l">{label}</span><b>{value}</b>{trend !== undefined ? <small>{trend === 0 ? 'Same as the period before' : `${Math.abs(trend)} ${trend > 0 ? 'more' : 'fewer'} than the period before`}</small> : tag && <small>{tag}</small>}</Link>;
}
/* One series, so no legend: the panel title names it. Hover shows exact values. */
export function Bars({ data }: { data: { label: string; full: string; n: number }[] }) {
  const W = 760, H = 250, L = 30, B = 26, top = Math.max(4, Math.ceil(Math.max(...data.map((d) => d.n)) / 4) * 4), w = (W - L) / data.length, y = (n: number) => 10 + (H - B - 10) * (1 - n / top), every = Math.ceil(data.length / 8);
  return (<svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={'Care requests over time. ' + (data.filter((d) => d.n).map((d) => `${d.full}: ${d.n}`).join(', ') || 'None yet')}>
    {[0, 1, 2, 3, 4].map((i) => <g key={i}><line x1={L} x2={W} y1={y((top / 4) * i)} y2={y((top / 4) * i)} /><text x={L - 9} y={y((top / 4) * i) + 4} textAnchor="end">{(top / 4) * i}</text></g>)}
    {data.map((d, i) => { const bw = Math.min(26, w - 3), x = L + i * w + (w - bw) / 2, h = y(0) - y(d.n), r = Math.min(4, h); return (<g key={i}>
      <rect className="hit" x={L + i * w} y={0} width={w} height={H - B}><title>{`${d.full}: ${d.n} ${d.n === 1 ? 'request' : 'requests'}`}</title></rect>
      {d.n > 0 && <path className="bar" pointerEvents="none" d={`M${x},${y(0)}v${-(h - r)}q0,${-r} ${r},${-r}h${bw - 2 * r}q${r},0 ${r},${r}v${h - r}z`} />}
      {i % every === 0 && <text x={L + i * w + w / 2} y={H - 6} textAnchor="middle">{d.label}</text>}</g>); })}
  </svg>);
}
export function Meter({ label, n, of, v = Number(n) }: { label: string; n: React.ReactNode; of: number; v?: number }) {
  return <div className="meter"><div><span>{label}</span><b>{n}</b></div><div className="tr"><i style={{ width: `${of ? (v / of) * 100 : 0}%` }} /></div></div>;
}
