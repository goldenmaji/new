'use client';
import { useEffect, useState } from 'react';
import { Phone } from 'lucide-react';
/* Appears after a little scrolling, so it never covers the first screen */
export function Fab({ tel, phone }: { tel: string; phone: string }) {
  const [on, set] = useState(false);
  useEffect(() => { const f = () => set(scrollY > 160); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return <a className={'fab' + (on ? ' on' : '')} href={tel}><Phone size={21} />Call now<b>{phone}</b></a>;
}
