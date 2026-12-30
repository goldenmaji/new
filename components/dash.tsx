import Image from 'next/image';
import { FastLink as Link } from '@/components/dash-client';
import { Bell, LogOut, Search } from 'lucide-react';
import { signOut } from '@/app/actions';
import { NAME } from '@/lib/config';
import { day, nice } from '@/lib/format';
import type { Profile } from '@/lib/types';
import { Side, SideNav, ThemeButton, type Item } from './dash-client';

export function Shell({ items, promo, children }: { items: Item[]; promo: React.ReactNode; children: React.ReactNode }) {
  return (<div className="dash" suppressHydrationWarning>
    <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.theme==='dark')document.currentScript.parentElement.classList.add('dark')}catch(e){}" }} />
    <Side><Link href="/" className="logo"><Image src="/brand/logo.webp" alt={NAME + ' website'} width={834} height={307} priority /></Link><SideNav items={items} />
      <form action={signOut}><button className="i"><LogOut size={19} />Sign out</button></form><div className="promo">{promo}</div></Side>
    <main>{children}</main></div>);
}
export function Top({ title, sub, p, alerts = 0, search }: { title: string; sub?: string; p: Profile; alerts?: number; search?: { action: string; q?: string; label: string } }) {
  const base = p.role === 'customer' ? '/portal' : '/admin';
  const name = p.full_name || p.email.split('@')[0];
  return (<header className="dt"><div><h1>{title}</h1><p>{sub || day(new Date())}</p></div>
    {search && <form className="search" action={search.action}><Search size={18} /><input name="q" defaultValue={search.q} placeholder={search.label} aria-label={search.label} /></form>}
    <ThemeButton /><Link className="rb" href={base + '/messages'} aria-label={alerts ? `${alerts} unread messages` : 'Messages'}><Bell size={20} />{alerts > 0 && <i />}</Link>
    <Link className="pill" href={base === '/admin' ? '/admin/settings#profile' : '/portal/profile'}><span className="av">{name[0].toUpperCase()}</span><span>{name}<small>{nice(p.role)}</small></span></Link></header>);
}
const tone: Record<string, string> = { declined: 'x', new: 'w', requested: 'w', assessment: 'w', closed: 'x', cancelled: 'x', completed: 'x', missed: 'r', open: 'w', draft: 'x', void: 'x', waitlist: 'w', discharged: 'x', 'on leave': 'w', 'on hold': 'w', 'to do': 'w', doing: 'w', 'part paid': 'w', sent: 'w', 'not selected': 'x', left: 'x', stopped: 'x', replaced: 'x', denied: 'r', ended: 'x', inactive: 'x', retired: 'x', 'in repair': 'w', 'under review': 'w', 'out of use': 'x', 'looking into it': 'w' };
export const Tag = ({ s }: { s: string }) => <span className={'tag ' + (tone[s] || '')}>{nice(s)}</span>;
export const Empty = ({ children }: { children: React.ReactNode }) => <div className="empty">{children}</div>;
export function Kpi({ icon, c = '', tag, label, value, href }: { icon: React.ReactNode; c?: string; tag?: string; label: string; value: React.ReactNode; href: string }) {
  return <Link className="kpi" href={href}><div className="row"><span className={'ico ' + c}>{icon}</span>{tag && <span className="tag">{tag}</span>}</div><span className="l">{label}</span><b>{value}</b></Link>;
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
