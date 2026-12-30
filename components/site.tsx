import Image from 'next/image';
import Link from 'next/link';
import { Mail, MapPin, Menu, Phone, Clock } from 'lucide-react';
import { byKind, getCards, getSettings, type Card } from '@/lib/data';
import { day, tel } from '@/lib/format';
import { RequestForm } from './request-form';

const links = [['/', 'Home'], ['/about-us', 'About'], ['/our-services', 'Services'], ['/areas-we-serve', 'Areas'], ['/blogs', 'Blog'], ['/contact-us', 'Contact']];
export async function Header() {
  const s = await getSettings();
  return (<>
    {s.announcement && <p className="note">{s.announcement}</p>}
    <header className="top">
      <Link href="/" className="logo" aria-label="Golden Care NC LLC home"><Image src="/brand/logo.webp" alt="Golden Care NC LLC" width={834} height={307} priority sizes="164px" /></Link>
      <nav className="nav" aria-label="Main">{links.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</nav>
      <div className="top-act">
        <Link className="btn soft signin" href="/login" prefetch={false}>Sign in</Link>
        <a className="btn" href={tel(s.phone)}><Phone size={18} />{s.phone.replace('+1 ', '')}</a>
        <details className="menu"><summary aria-label="Menu"><Menu /></summary><div>{links.map(([h, t]) => <a key={h} href={h}>{t}</a>)}<a href="/login">Sign in</a></div></details>
      </div>
    </header></>);
}
export async function Footer() {
  const [s, services] = [await getSettings(), await byKind('service')];
  return (<>
    <footer className="foot">
      <div className="g">
        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}><Image src="/brand/logo-white.webp" alt="Golden Care NC LLC" width={649} height={239} style={{ width: 170 }} /><p>Compassionate Care. Meaningful Lives. Brighter Futures.</p></div>
        <div><h2>Services</h2><ul>{services.slice(0, 7).map((x) => <li key={x.slug}><Link href={'/' + x.slug}>{x.title}</Link></li>)}<li><Link href="/our-services">All services</Link></li></ul></div>
        <div><h2>Company</h2><ul>{links.slice(1).map(([h, t]) => <li key={h}><Link href={h}>{t}</Link></li>)}<li><Link href="/careers">Careers</Link></li><li><Link href="/refer">Refer someone</Link></li><li><Link href="/login" prefetch={false}>Family sign in</Link></li></ul></div>
        <div><h2>Contact</h2><ContactLines s={s} /></div>
      </div>
      <div className="end"><span>© {new Date().getFullYear()} Golden Care NC LLC</span><span className="row"><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-conditions">Terms &amp; Conditions</Link></span></div>
    </footer>
    <div className="callbar"><a className="btn soft" href={tel(s.phone)}><Phone size={18} />Call</a><Link className="btn" href="/contact-us">Request care</Link></div></>);
}
export function ContactLines({ s }: { s: Awaited<ReturnType<typeof getSettings>> }) {
  return (<ul className="lines">
    <li><MapPin size={19} /><a href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.address)}>{s.address}</a></li>
    <li><Phone size={19} /><span>{[s.phone, s.phone2, s.phone3].filter(Boolean).map((p) => <a key={p} href={tel(p)} style={{ display: 'block' }}>{p}</a>)}</span></li>
    <li><Mail size={19} /><a href={'mailto:' + s.email}>{s.email}</a></li>
    {s.hours && <li><Clock size={19} /><span>{s.hours}</span></li>}
  </ul>);
}
export function CardGrid({ items, date }: { items: Card[]; date?: boolean }) {
  return <div className="cards">{items.map((p) => (
    <Link className="svc" key={p.slug} href={'/' + p.slug}>
      <span className="im">{p.image && <Image className="fill" src={p.image} alt="" fill sizes="(max-width:760px) 95vw, (max-width:1100px) 48vw, 430px" />}</span>
      {date && <time dateTime={p.published_at}>{day(p.published_at)}</time>}
      <h3>{p.title}</h3><p>{p.excerpt}</p>
    </Link>))}</div>;
}
export async function Ask({ title = 'Tell us who needs care' }: { title?: string }) {
  const s = await getSettings();
  const services = (await getCards()).filter((p) => p.kind === 'service').map((p) => p.title);
  return (<section className="s ask" id="request">
    <div className="stack" style={{ alignContent: 'start' }}><h2 className="big">{title}</h2><p>Share a few details and our team will call you to talk through needs, openings and next steps. The first conversation is free.</p><ContactLines s={s} /></div>
    <RequestForm services={services} />
  </section>);
}
