'use client';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { Bell, ChevronDown, ChevronRight, CornerDownLeft, ExternalLink, LogOut, Menu, Moon, PanelLeftClose, PanelLeftOpen, Plus, Search, X } from 'lucide-react';
import { signOut } from '@/app/actions';
import { quickSearch, type Hit } from '@/app/search-action';
import type { Area, Link as L } from '@/lib/nav';
import { FastLink, Icon } from './dash-client';
type Props = { pinned: L[]; areas: Area[]; quick?: L[]; user: { name: string; role: string; profile: string }; home: string; unread: number; staff: boolean; children: React.ReactNode };
const store = { get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };

export function Frame({ pinned, areas, quick = [], user, home, unread, staff, children }: Props) {
  const path = usePathname(), [drawer, setDrawer] = useState(false), [rail, setRail] = useState(false), [open, setOpen] = useState<string[]>([]), [find, setFind] = useState(false), [menu, setMenu] = useState<'' | 'new' | 'me'>(''), bar = useRef<HTMLDivElement>(null), side = useRef<HTMLElement>(null);
  const at = (h: string) => path === h || (h !== home && path.startsWith(h + '/')), area = areas.find((a) => a.items.some((i) => at(i.href))), here = [...pinned, ...areas.flatMap((a) => a.items)].filter((i) => at(i.href)).sort((a, b) => b.href.length - a.href.length)[0];
  useEffect(() => { setRail(store.get('rail') === '1'); }, []);
  useEffect(() => { setDrawer(false); setMenu(''); setFind(false); if (area) setOpen([area.key]); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const n = side.current?.querySelector('.sx-n'), a = n?.querySelector<HTMLElement>('.on'); if (n && a) { const t = a.offsetTop - (n as HTMLElement).offsetTop; if (t < n.scrollTop || t > n.scrollTop + n.clientHeight - 50) n.scrollTop = t - n.clientHeight / 2; } }, [open]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (staff && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setFind((v) => !v); } else if (e.key === 'Escape') { setMenu(''); setDrawer(false); setFind(false); } }, away = (e: PointerEvent) => { if (!bar.current?.contains(e.target as Node)) setMenu(''); };
    addEventListener('keydown', key); addEventListener('pointerdown', away); return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', away); };
  }, [staff]);
  const toggleRail = () => { store.set('rail', rail ? '0' : '1'); setRail(!rail); };
  const item = (i: L) => <FastLink key={i.href} href={i.href} title={rail ? i.label : undefined} className={'nx' + (here?.href === i.href ? ' on' : '')} aria-current={here?.href === i.href ? 'page' : undefined}><Icon k={i.icon} /><span>{i.label}</span>{!!i.n && <b>{i.n}</b>}</FastLink>;
  return (<div className={'fr' + (rail ? ' rail' : '') + (drawer ? ' drawer-on' : '')}>
    <aside className="sx" ref={side} aria-label="Menu"><div className="sx-t"><a href="/" className="sx-l"><Image src="/brand/logo.webp" alt="Golden Care NC LLC website" width={834} height={307} priority sizes="150px" /><Image src="/brand/icon.png" alt="" width={256} height={256} sizes="40px" className="mini" /></a><button type="button" className="ib x" aria-label="Close menu" onClick={() => setDrawer(false)}><X size={20} /></button></div>
      <nav className="sx-n" aria-label="Dashboard"><div className="sx-p">{pinned.map(item)}</div>
        {areas.map((a) => { const on = open.includes(a.key), n = a.items.reduce((s, i) => s + (i.n || 0), 0); return <div key={a.key} className={'ax' + (on ? ' open' : '') + (area?.key === a.key ? ' cur' : '')}>
          <button type="button" className="ah" aria-expanded={on} title={rail ? a.title : undefined} onClick={() => { if (rail) { toggleRail(); setOpen([a.key]); } else setOpen(on ? open.filter((k) => k !== a.key) : [...open, a.key]); }}><Icon k={a.icon} /><span>{a.title}</span>{!!n && !on && <b>{n}</b>}<ChevronRight size={16} className="cv" /></button>
          {on && !rail && <div className="ai">{a.items.map(item)}</div>}</div>; })}</nav>
      <button type="button" className="nx rt" onClick={toggleRail}>{rail ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}<span>Make menu smaller</span></button></aside>
    {drawer && <div className="shade" onClick={() => setDrawer(false)} />}
    <div className="mx"><div className="bx" ref={bar}><button type="button" className="ib burger2" aria-label="Open menu" onClick={() => setDrawer(true)}><Menu size={21} /></button>
      <nav className="cr" aria-label="You are here"><FastLink href={home}>Home</FastLink>{area && here && area.title !== here.label && <><ChevronRight size={14} /><span>{area.title}</span></>}{here && here.href !== home && <><ChevronRight size={14} />{path === here.href ? <b>{here.label}</b> : <FastLink href={here.href}>{here.label}</FastLink>}</>}</nav>
      {staff && <button type="button" className="fx" onClick={() => setFind(true)}><Search size={17} /><span>Search or jump to</span><kbd>Ctrl K</kbd></button>}
      {quick.length > 0 && <div className="mw"><button type="button" className="btn small" aria-expanded={menu === 'new'} onClick={() => setMenu(menu === 'new' ? '' : 'new')}><Plus size={18} /><span>New</span></button>{menu === 'new' && <div className="mn">{quick.map((q) => <FastLink key={q.href} href={q.href + '/new'}><Icon k={q.icon} size={18} />{q.add!.replace(/^Add (.)/, (_, c) => c.toUpperCase())}</FastLink>)}</div>}</div>}
      <FastLink className="ib" href={home + '/messages'} aria-label={unread ? `${unread} unread messages` : 'Messages'}><Bell size={19} />{unread > 0 && <i>{unread > 9 ? '9+' : unread}</i>}</FastLink>
      <div className="mw"><button type="button" className="me" aria-expanded={menu === 'me'} onClick={() => setMenu(menu === 'me' ? '' : 'me')}><span className="av">{user.name[0].toUpperCase()}</span><span className="who">{user.name}<small>{user.role}</small></span><ChevronDown size={16} /></button>
        {menu === 'me' && <div className="mn"><FastLink href={user.profile}><Icon k="user" size={18} />My profile</FastLink><button type="button" onClick={() => { const on = document.querySelector('.dash')?.classList.toggle('dark'); store.set('theme', on ? 'dark' : 'light'); }}><Moon size={18} />Light or dark</button><a href="/" target="_blank"><ExternalLink size={18} />View website</a><form action={signOut}><button><LogOut size={18} />Sign out</button></form></div>}</div></div>
      <main>{children}</main></div>
    {find && <Palette pinned={pinned} areas={areas} close={() => setFind(false)} />}</div>);
}

function Palette({ pinned, areas, close }: { pinned: L[]; areas: Area[]; close: () => void }) {
  const [q, setQ] = useState(''), [hits, setHits] = useState<Hit[]>([]), [i, setI] = useState(0), [busy, start] = useTransition(), r = useRouter(), box = useRef<HTMLDivElement>(null), turn = useRef(0);
  const all = useMemo(() => [...pinned.map((x) => ({ ...x, area: 'Everyday' })), ...areas.flatMap((a) => a.items.map((x) => ({ ...x, area: a.title })))], [pinned, areas]);
  useEffect(() => { const id = ++turn.current; if (q.trim().length < 2) { setHits([]); return; } const t = setTimeout(() => start(async () => { const h = await quickSearch(q).catch(() => []); if (id === turn.current) setHits(h); }), 220); return () => clearTimeout(t); }, [q]);
  const w = q.toLowerCase().split(/\s+/).filter(Boolean), m = (s: string) => w.every((x) => s.toLowerCase().includes(x));
  const pages = all.filter((x) => m(x.label + ' ' + x.area)).slice(0, w.length ? 7 : 8).map((x) => ({ href: x.href, title: x.label, sub: x.area, icon: x.icon })), adds = w.length ? all.filter((x) => x.add && m(x.add + ' new create')).slice(0, 5).map((x) => ({ href: x.href + '/new', title: x.add!, sub: x.area, icon: x.icon })) : [];
  const groups = [['Records', hits], ['Pages', pages], ['Actions', adds]].filter((g) => g[1].length) as [string, Hit[]][], flat = groups.flatMap((g) => g[1]), cur = Math.min(i, Math.max(0, flat.length - 1));
  const go = (h?: Hit) => { if (h) { close(); r.push(h.href); } };
  useEffect(() => { box.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }); }, [cur]);
  let n = -1;
  return (<div className="pl" onPointerDown={(e) => { if (e.target === e.currentTarget) close(); }}><div role="dialog" aria-modal="true" aria-label="Search" ref={box}>
    <div className="pl-i"><Search size={20} /><input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setI(0); }} placeholder="Find a person, page or action" role="combobox" aria-expanded="true" aria-controls="pl-l" aria-activedescendant={flat.length ? 'pl-' + cur : undefined} onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setI(Math.min(cur + 1, flat.length - 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); setI(Math.max(cur - 1, 0)); } else if (e.key === 'Enter') { e.preventDefault(); go(flat[cur]); } else if (e.key === 'Tab') e.preventDefault(); }} /><button type="button" className="ib" aria-label="Close" onClick={close}><X size={18} /></button></div>
    <div className="pl-l" id="pl-l" role="listbox">{groups.map(([t, l]) => <div key={t}><p>{t}</p>{l.map((h) => { n++; const k = n; return <button type="button" key={h.href + h.title} id={'pl-' + k} role="option" aria-selected={k === cur} tabIndex={-1} onPointerMove={() => setI(k)} onClick={() => go(h)}><Icon k={h.icon} /><span>{h.title}<small>{h.sub}</small></span>{k === cur && <CornerDownLeft size={16} />}</button>; })}</div>)}{!flat.length && <p className="none">{busy ? 'Searching' : 'Nothing found. Try a name, phone number or page.'}</p>}</div></div></div>);
}
/* Row height for tables, remembered on this device */
export function Density() {
  const [c, set] = useState(false);
  useEffect(() => { const v = store.get('compact') === '1'; set(v); document.querySelector('.dash')?.classList.toggle('compact', v); }, []);
  return <button type="button" className="btn soft small" aria-pressed={c} onClick={() => { set(!c); store.set('compact', c ? '0' : '1'); document.querySelector('.dash')?.classList.toggle('compact', !c); }}>{c ? 'Roomy rows' : 'Compact rows'}</button>;
}
