'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, Phone, X } from 'lucide-react';
import { AccountLink } from './account';
import type { Group } from '@/lib/menu';
export type MenuItem = { label: string; href: string; groups?: Group[]; feature?: { title: string; text: string; href: string; button: string; image: string } };
export function Mega({ items, phone, tel }: { items: MenuItem[]; phone: string; tel: string }) {
  const [open, set] = useState<number | null>(null), [drawer, setDrawer] = useState(false), t = useRef<ReturnType<typeof setTimeout>>(undefined), path = usePathname(), nav = useRef<HTMLElement>(null);
  const later = (v: number | null, ms: number) => { clearTimeout(t.current); t.current = setTimeout(() => set(v), ms); };
  useEffect(() => { set(null); setDrawer(false); }, [path]);
  useEffect(() => { document.body.style.overflow = drawer ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [drawer]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { set(null); setDrawer(false); } }, away = (e: PointerEvent) => { if (!nav.current?.contains(e.target as Node)) set(null); };
    addEventListener('keydown', key); addEventListener('pointerdown', away); return () => { removeEventListener('keydown', key); removeEventListener('pointerdown', away); clearTimeout(t.current); };
  }, []);
  const here = (i: MenuItem) => path === i.href || !!i.groups?.some((g) => g.links.some((l) => l.href === path));
  return (<>
    <nav className="mnav" aria-label="Main" ref={nav} onPointerLeave={(e) => e.pointerType === 'mouse' && later(null, 280)}>
      {items.map((i, n) => (<div key={i.label} onPointerEnter={(e) => e.pointerType === 'mouse' && later(i.groups ? n : null, open === null ? 200 : 60)}>
        {i.groups ? <button type="button" className={here(i) ? 'on' : ''} aria-expanded={open === n} aria-controls={'mega' + n} onClick={() => { clearTimeout(t.current); set(open === n ? null : n); }}>{i.label}<ChevronDown size={16} /></button> : <Link href={i.href} className={here(i) ? 'on' : ''}>{i.label}</Link>}
        {i.groups && <div id={'mega' + n} className={'mega' + (open === n ? ' open' : '')} inert={open !== n}><div className="mega-in">
          <div className="mega-cols">{i.groups.map((g) => <div key={g.title}><p>{g.title}</p><ul>{g.links.map((l) => <li key={l.href + l.label}><Link href={l.href} onClick={() => set(null)}>{l.label}</Link></li>)}</ul></div>)}</div>
          {i.feature && <Link href={i.feature.href} className="mega-f" onClick={() => set(null)}><Image src={i.feature.image} alt="" fill sizes="320px" /><span><b>{i.feature.title}</b>{i.feature.text}<em>{i.feature.button} <ArrowRight size={17} /></em></span></Link>}
        </div></div>}</div>))}
    </nav>
    <button type="button" className="burger" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}><Menu /></button>
    <div className={'drawer' + (drawer ? ' open' : '')} inert={!drawer} role="dialog" aria-label="Menu"><div className="drawer-top"><Image src="/brand/logo.webp" alt="Golden Care NC LLC" width={834} height={307} style={{ width: 140, height: 'auto' }} /><button type="button" className="burger" style={{ display: 'grid' }} aria-label="Close menu" onClick={() => setDrawer(false)}><X /></button></div>
      {items.map((i) => i.groups ? <details key={i.label}><summary>{i.label}<ChevronDown size={18} /></summary>{i.groups.map((g) => <div key={g.title}><p>{g.title}</p>{g.links.map((l) => <Link key={l.href + l.label} href={l.href} onClick={() => setDrawer(false)}>{l.label}</Link>)}</div>)}<Link className="all" href={i.href} onClick={() => setDrawer(false)}>View all</Link></details> : <Link key={i.label} className="top-l" href={i.href}>{i.label}</Link>)}
      <AccountLink className="top-l" /><a className="btn" href={tel}><Phone size={18} />{phone}</a></div>
    {drawer && <div className="shade" onClick={() => setDrawer(false)} />}</>);
}
