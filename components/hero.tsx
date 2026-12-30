'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Phone, Play } from 'lucide-react';
import type { Slide } from '@/lib/data';
/* The words, buttons and form stay still; only the photos move to the left. A copy of the first photo sits at the end so the loop never runs backwards. */
export function Hero({ slides: given, phone, tel, children }: { slides: Slide[]; phone: string; tel: string; children?: React.ReactNode }) {
  const lead = given[0], slides = given.filter((x) => x.image), n = slides.length, many = n > 1, [i, set] = useState(0), [jump, setJump] = useState(false), [play, setPlay] = useState(true), hold = useRef(false), x0 = useRef<[number, number] | null>(null), busy = useRef(false);
  const go = useCallback((to: number) => { if (busy.current || !many) return; busy.current = true; setTimeout(() => { busy.current = false; }, 750); if (to < 0) { setJump(true); set(n); requestAnimationFrame(() => requestAnimationFrame(() => { setJump(false); set(n - 1); })); } else { setJump(false); set(to); } }, [n, many]);
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) setPlay(false); }, []);
  useEffect(() => { if (!play || !many) return; const t = setInterval(() => { if (!hold.current && !document.hidden) set((v) => { if (v >= n) return v; setJump(false); return v + 1; }); }, 6000); return () => clearInterval(t); }, [play, many, n, i]);
  useEffect(() => { if (i !== n || !many) return; const t = setTimeout(() => { setJump(true); set(0); }, 760); return () => clearTimeout(t); }, [i, n, many]);
  const cur = n ? i % n : 0, all = many ? [...slides, slides[0]] : slides;
  const track = (kids: React.ReactNode) => <div className="hs-t" style={{ transform: `translate3d(${-i * 100}%,0,0)`, transition: jump ? 'none' : undefined }}>{kids}</div>;
  return (<section className="hs full" aria-roledescription="carousel" aria-label="Golden Care highlights" onPointerEnter={(e) => { if (e.pointerType === 'mouse') hold.current = true; }} onPointerLeave={() => { hold.current = false; }} onFocus={() => { hold.current = true; }} onBlur={() => { hold.current = false; }}
    onTouchStart={(e) => { x0.current = [e.touches[0].clientX, e.touches[0].clientY]; }} onTouchEnd={(e) => { if (!x0.current) return; const dx = e.changedTouches[0].clientX - x0.current[0], dy = e.changedTouches[0].clientY - x0.current[1]; x0.current = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? cur + 1 : cur - 1); }}>
    <div className="hs-w hs-s">
      {n > 0 && <div className="hs-b" aria-hidden="true">{track(all.map((s, k) => <div key={k}><Image src={s.image!} alt="" fill sizes="20vw" loading="eager" /></div>))}</div>}
      {n > 0 && <div className="hs-i">{track(all.map((s, k) => <div key={k} role="group" aria-roledescription="slide" aria-label={`${(k % n) + 1} of ${n}`} aria-hidden={k !== i}><Image src={s.image!} alt={k === n ? '' : s.alt} fill priority={k === 0} loading={k === 0 ? undefined : 'eager'} fetchPriority={k === 0 ? 'high' : 'low'} sizes="(max-width: 760px) 100vw, 62vw" /></div>))}</div>}
      {lead && <div className="hs-c"><div><h1>{lead.title}</h1><p>{lead.text}</p><div className="row"><Link className="btn white" href={lead.link}>{lead.button}<ArrowRight size={18} className="go" /></Link><a className="btn line" href={tel}><Phone size={17} />{phone}</a></div></div></div>}
    {many && <><button type="button" className="hs-a l" aria-label="Previous photo" onClick={() => go(cur - 1)}><ArrowLeft /></button><button type="button" className="hs-a r" aria-label="Next photo" onClick={() => go(cur + 1)}><ArrowRight /></button>
      <div className="hs-d">{slides.map((s, k) => <button key={k} type="button" aria-label={`Photo ${k + 1}: ${s.alt || s.title}`} aria-current={k === cur} className={k === cur ? 'on' : ''} onClick={() => go(k)} />)}<button type="button" className="pp" aria-label={play ? 'Pause photos' : 'Play photos'} onClick={() => setPlay(!play)}>{play ? <Pause size={14} /> : <Play size={14} />}</button></div></>}</div>
    {children && <div className="hs-f"><div>{children}</div></div>}
  </section>);
}
