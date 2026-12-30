'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Phone, Play } from 'lucide-react';
import type { Slide } from '@/lib/data';
/* Moves to the left. A copy of the first slide sits at the end so the loop never runs backwards. */
export function Hero({ slides, phone, tel, children }: { slides: Slide[]; phone: string; tel: string; children?: React.ReactNode }) {
  const n = slides.length, many = n > 1, [i, set] = useState(0), [jump, setJump] = useState(false), [play, setPlay] = useState(true), hold = useRef(false), x0 = useRef<[number, number] | null>(null), busy = useRef(false);
  const go = useCallback((to: number) => { if (busy.current || !many) return; busy.current = true; setTimeout(() => { busy.current = false; }, 750); if (to < 0) { setJump(true); set(n); requestAnimationFrame(() => requestAnimationFrame(() => { setJump(false); set(n - 1); })); } else { setJump(false); set(to); } }, [n, many]);
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) setPlay(false); }, []);
  useEffect(() => { if (!play || !many) return; const t = setInterval(() => { if (!hold.current && !document.hidden) set((v) => { if (v >= n) return v; setJump(false); return v + 1; }); }, 6000); return () => clearInterval(t); }, [play, many, n, i]);
  useEffect(() => { if (i !== n || !many) return; const t = setTimeout(() => { setJump(true); set(0); }, 760); return () => clearTimeout(t); }, [i, n, many]);
  const cur = i % n, all = many ? [...slides, slides[0]] : slides;
  return (<section className="hs full" aria-roledescription="carousel" aria-label="Golden Care highlights" onPointerEnter={(e) => { if (e.pointerType === 'mouse') hold.current = true; }} onPointerLeave={() => { hold.current = false; }} onFocus={() => { hold.current = true; }} onBlur={() => { hold.current = false; }}
    onTouchStart={(e) => { x0.current = [e.touches[0].clientX, e.touches[0].clientY]; }} onTouchEnd={(e) => { if (!x0.current) return; const dx = e.changedTouches[0].clientX - x0.current[0], dy = e.changedTouches[0].clientY - x0.current[1]; x0.current = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? cur + 1 : cur - 1); }}>
    <div className="hs-w"><div className="hs-t" style={{ transform: `translate3d(${-i * 100}%,0,0)`, transition: jump ? 'none' : undefined }}>
      {all.map((s, k) => { const T = k === 0 ? 'h1' : 'h2'; return (<div key={k} className={'hs-s' + (k === i || (i === n && k === 0) ? ' on' : '')} role="group" aria-roledescription="slide" aria-label={`${(k % n) + 1} of ${n}`} inert={k !== i}>
        {s.image && <div className="hs-b" aria-hidden="true"><Image src={s.image} alt="" fill sizes="20vw" loading="eager" /></div>}
        {s.image && <div className="hs-i"><Image src={s.image} alt={k === n ? '' : s.alt} fill priority={k === 0} loading={k === 0 ? undefined : 'eager'} fetchPriority={k === 0 ? 'high' : 'low'} sizes="100vw" /></div>}
        <div className="hs-c"><div><T>{s.title}</T><p>{s.text}</p><div className="row"><Link className="btn white" href={s.link}>{s.button}<ArrowRight size={18} className="go" /></Link><a className="btn line" href={tel}><Phone size={17} />{phone}</a></div></div></div></div>); })}
    </div>
    {many && <><button type="button" className="hs-a l" aria-label="Previous slide" onClick={() => go(cur - 1)}><ArrowLeft /></button><button type="button" className="hs-a r" aria-label="Next slide" onClick={() => go(cur + 1)}><ArrowRight /></button>
      <div className="hs-d">{slides.map((s, k) => <button key={k} type="button" aria-label={`Slide ${k + 1}: ${s.title}`} aria-current={k === cur} className={k === cur ? 'on' : ''} onClick={() => go(k)} />)}<button type="button" className="pp" aria-label={play ? 'Pause slides' : 'Play slides'} onClick={() => setPlay(!play)}>{play ? <Pause size={14} /> : <Play size={14} />}</button></div></>}</div>
    {children && <div className="hs-f"><div>{children}</div></div>}
  </section>);
}
