'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutDashboard, LogOut, MessageSquare, UserRound } from 'lucide-react';
import { signOut } from '@/app/actions';
type Who = { name: string; role: string };
const nice: Record<string, string> = { customer: 'Customer', staff: 'Staff', admin: 'Admin', super_admin: 'Super admin' };
/* One check per page visit, shared by the header, phone menu and footer. Visitors without a sign-in cookie never trigger it. */
let ask: Promise<Who | null> | null = null, at = 0;
const load = () => { if (!ask || Date.now() - at > 4000) { at = Date.now(); ask = fetch('/api/me', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null); } return ask; };
function useWho() {
  const [w, set] = useState<Who | null | 'wait'>(null);
  useEffect(() => {
    let live = true;
    const check = () => { if (!/(^|; )sb-[^=]*-auth-token(\.0)?=./.test(document.cookie)) { ask = null; set(null); return; } set((v) => v || 'wait'); load().then((x) => { if (live) set(x); }); };
    const back = () => { if (document.visibilityState === 'visible') check(); }, page = (e: PageTransitionEvent) => { if (e.persisted) check(); };
    check(); document.addEventListener('visibilitychange', back); addEventListener('pageshow', page);
    return () => { live = false; document.removeEventListener('visibilitychange', back); removeEventListener('pageshow', page); };
  }, []);
  return w;
}
const base = (w: Who) => (w.role === 'customer' ? '/portal' : '/admin');
export function Account() {
  const w = useWho(), [open, set] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') set(false); }, a = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) set(false); }; addEventListener('keydown', k); addEventListener('pointerdown', a); return () => { removeEventListener('keydown', k); removeEventListener('pointerdown', a); }; }, [open]);
  if (!w) return <Link className="in" href="/login" prefetch={false}><UserRound size={18} />Sign in</Link>;
  if (w === 'wait') return <span className="in who-b" aria-hidden="true"><i><UserRound size={18} /></i><b>Account</b></span>;
  return (<div className="who-w" ref={box}><button type="button" className="in who-b" aria-expanded={open} aria-label={`Account menu for ${w.name}`} onClick={() => set(!open)}><i><UserRound size={18} /></i><b>{w.name.split(' ')[0]}<span> {w.name.split(' ').slice(1).join(' ')}</span></b><ChevronDown size={16} /></button>
    {open && <div className="who-m"><p><b>{w.name}</b>{nice[w.role]}</p><Link href={base(w)} prefetch={false}><LayoutDashboard size={18} />My dashboard</Link><Link href={base(w) + '/messages'} prefetch={false}><MessageSquare size={18} />Messages</Link><Link href={w.role === 'customer' ? '/portal/profile' : '/admin/settings#profile'} prefetch={false}><UserRound size={18} />My profile</Link><form action={signOut}><button><LogOut size={18} />Sign out</button></form></div>}</div>);
}
/* Plain link for the phone menu and footer */
export function AccountLink({ className }: { className?: string }) {
  const w = useWho();
  return w && w !== 'wait' ? <Link className={className} href={base(w)} prefetch={false}>My dashboard</Link> : <Link className={className} href="/login" prefetch={false}>Sign in</Link>;
}
