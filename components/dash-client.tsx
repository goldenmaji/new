'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Activity, BadgeCheck, BedDouble, CalendarClock, CalendarDays, Car, ChartColumn, ClipboardList, Clock, FileText, Flame, FolderOpen, GalleryHorizontal, HeartPulse, CircleQuestionMark, BriefcaseBusiness, Plane, PartyPopper, Megaphone, DoorOpen, Route, Star, HandCoins, Handshake, House, IdCard, Inbox, LayoutGrid, ListTodo, Lock, Menu, MessageSquare, Moon, Package, Pill, Quote, Receipt, Settings, ShieldCheck, Stethoscope, ThumbsDown, Trash2, TriangleAlert, UserPlus, UserRound, Users, Wallet, Wrench, NotebookPen } from 'lucide-react';
const icons = { grid: LayoutGrid, inbox: Inbox, users: Users, cal: CalendarDays, msg: MessageSquare, file: FileText, quote: Quote, shield: ShieldCheck, gear: Settings, user: UserRound, chart: ChartColumn, clock: Clock, week: CalendarClock, lock: Lock, log: Activity,
  residents: UserRound, 'care-plans': ClipboardList, 'daily-notes': NotebookPen, medications: Pill, 'med-record': BadgeCheck, 'med-disposals': Trash2, incidents: TriangleAlert, appointments: Stethoscope, 'resident-files': FolderOpen, homes: House, beds: BedDouble, staff: Users, credentials: IdCard, shifts: CalendarDays, applicants: UserPlus, tasks: ListTodo, drills: Flame, maintenance: Wrench, supplies: Package, vehicles: Car, complaints: ThumbsDown, partners: Handshake, documents: FileText, invoices: Receipt, payments: HandCoins, authorizations: BadgeCheck, expenses: Wallet, requests: Inbox, visits: CalendarDays, customers: Users, vitals: HeartPulse, jobs: BriefcaseBusiness, 'time-off': Plane, activities: PartyPopper, announcements: Megaphone, visitors: DoorOpen, mileage: Route, slides: GalleryHorizontal, faqs: CircleQuestionMark, 'team-profiles': UserRound, star: Star };
export type Item = { href: string; label: string; icon: keyof typeof icons; n?: number; group?: string };
/* Loads a page as soon as the pointer or a finger reaches its link, instead of all forty at once */
export function FastLink({ href, ...rest }: React.ComponentProps<typeof Link>) {
  const [on, set] = useState(false);
  return <Link href={href} prefetch={on ? true : false} onPointerEnter={() => set(true)} onTouchStart={() => set(true)} onFocus={() => set(true)} {...rest} />;
}
export function SideNav({ items }: { items: Item[] }) {
  const path = usePathname();
  return <>{items.map((i, x) => { const I = icons[i.icon] || FileText; const on = path === i.href || (i.href.split('/').length > 2 && path.startsWith(i.href + '/'));
    return <span key={i.href} style={{ display: 'contents' }}>{i.group && items[x - 1]?.group !== i.group && <p className="gh">{i.group}</p>}<FastLink href={i.href} className={'i' + (on ? ' on' : '')} aria-current={on ? 'page' : undefined}><I size={19} />{i.label}{!!i.n && <span className="n">{i.n}</span>}</FastLink></span>; })}</>;
}
export function ThemeButton() {
  return <button className="rb" type="button" aria-label="Switch light or dark" onClick={() => { const on = document.querySelector('.dash')?.classList.toggle('dark'); try { localStorage.setItem('theme', on ? 'dark' : 'light'); } catch { /* private mode */ } }}><Moon size={20} /></button>;
}
export const PrintButton = () => <button type="button" className="btn soft small" onClick={() => window.print()}>Print</button>;

/* A full menu on phones, a fixed sidebar on wide screens */
export function Side({ children }: { children: React.ReactNode }) {
  const [open, set] = useState(false), path = usePathname(), ref = useRef<HTMLElement>(null);
  useEffect(() => { set(false); const n = ref.current, a = n?.querySelector<HTMLElement>('.on'); if (n && a && (a.offsetTop < n.scrollTop || a.offsetTop > n.scrollTop + n.clientHeight - 60)) n.scrollTop = a.offsetTop - n.clientHeight / 2; }, [path]);
  return <nav ref={ref} className={'sb' + (open ? ' open' : '')} aria-label="Dashboard"><button type="button" className="mb" aria-expanded={open} onClick={() => set(!open)}><Menu size={20} />{open ? 'Close' : 'Menu'}</button>{children}</nav>;
}
