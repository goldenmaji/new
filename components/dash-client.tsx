'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, FileText, Inbox, LayoutGrid, MessageSquare, Moon, Quote, Settings, ShieldCheck, UserRound, Users } from 'lucide-react';
const icons = { grid: LayoutGrid, inbox: Inbox, users: Users, cal: CalendarDays, msg: MessageSquare, file: FileText, quote: Quote, shield: ShieldCheck, gear: Settings, user: UserRound };
export type Item = { href: string; label: string; icon: keyof typeof icons; n?: number };
export function SideNav({ items }: { items: Item[] }) {
  const path = usePathname();
  return <>{items.map((i) => { const I = icons[i.icon]; const on = path === i.href || (i.href.split('/').length > 2 && path.startsWith(i.href + '/'));
    return <Link key={i.href} href={i.href} className={'i' + (on ? ' on' : '')} aria-current={on ? 'page' : undefined}><I size={19} />{i.label}{!!i.n && <span className="n">{i.n}</span>}</Link>; })}</>;
}
export function ThemeButton() {
  return <button className="rb" type="button" aria-label="Switch light or dark" onClick={() => { const on = document.querySelector('.dash')?.classList.toggle('dark'); try { localStorage.setItem('theme', on ? 'dark' : 'light'); } catch { /* private mode */ } }}><Moon size={20} /></button>;
}
