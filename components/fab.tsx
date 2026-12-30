'use client';
import { useEffect, useState } from 'react';
import { MessageSquareText, Phone, X } from 'lucide-react';
/* Floating call and quote buttons. Closing them hides them until the visitor comes back in a new tab or visit. */
export function Fab({ tel, phone }: { tel: string; phone: string }) {
  const [on, set] = useState(false), [closed, close] = useState(true);
  useEffect(() => {
    let gone = false; try { gone = sessionStorage.getItem('fab') === 'closed'; } catch { /* private mode */ }
    close(gone); const f = () => set(scrollY > 160); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  if (closed) return null;
  return (<aside className={'fab' + (on ? ' on' : '')} aria-label="Contact us quickly" inert={!on}>
    <a className="fab-c" href={tel}><Phone size={20} /><span>Call now<b>{phone}</b></span></a>
    <a className="fab-q" href="/contact-us#request" onClick={(e) => { const r = document.getElementById('request'); if (r) { e.preventDefault(); r.scrollIntoView({ behavior: 'smooth' }); r.querySelector<HTMLInputElement>('input[name=name]')?.focus({ preventScroll: true }); } }}><MessageSquareText size={20} />Request a quote</a>
    <button type="button" aria-label="Close" onClick={() => { close(true); try { sessionStorage.setItem('fab', 'closed'); } catch { /* private mode */ } }}><X size={18} /></button>
  </aside>);
}
