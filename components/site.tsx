import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { byKind, getCards, getSettings, type Card } from '@/lib/data';
import { day, tel } from '@/lib/format';
import { areaGroups, serviceGroups } from '@/lib/menu';
import { Fab } from './fab';
import { Mega, type MenuItem } from './mega';
import { RequestForm } from './request-form';

const links = [['/about-us', 'About'], ['/our-services', 'Services'], ['/areas-we-serve', 'Areas'], ['/blogs', 'Blog'], ['/contact-us', 'Contact']];
export async function Header() {
  const [s, services, areas, posts] = await Promise.all([getSettings(), byKind('service'), byKind('location'), byKind('post')]);
  const items: MenuItem[] = [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/our-services', groups: serviceGroups(services), feature: { title: 'Not sure what fits?', text: 'Tell us about the person and we will help you choose.', href: '/contact-us', button: 'Ask our team', image: '/media/golden-care-nc4.webp' } },
    { label: 'Areas', href: '/areas-we-serve', groups: areaGroups(areas), feature: { title: 'Current openings', text: 'See group home openings in Raleigh and Garner.', href: '/current-group-home-openings-in-raleigh-garner-nc', button: 'Check openings', image: '/media/current-group-home-openings-in-raleigh-garner-nc.webp' } },
    { label: 'Resources', href: '/blogs', groups: [{ title: 'Guides for families', links: posts.slice(0, 6).map((p) => ({ href: '/' + p.slug, label: p.title })) }, { title: 'Get involved', links: [{ href: '/careers', label: 'Careers' }, { href: '/refer', label: 'Refer someone' }, { href: '/#questions', label: 'Common questions' }, { href: '/blogs', label: 'All guides' }] }], feature: { title: 'Family account', text: 'Follow requests, visits and messages in one place.', href: '/signup', button: 'Create account', image: '/media/golden-care-nc3.webp' } },
    { label: 'About', href: '/about-us' }, { label: 'Contact', href: '/contact-us' }];
  return (<>
    {s.announcement && <p className="note">{s.announcement}</p>}
    <div className="tb"><div><a href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.address)}><MapPin size={15} />{s.address}</a><a href={'mailto:' + s.email}><Mail size={15} />{s.email}</a><span /><Link href="/careers">Careers</Link><Link href="/refer">Refer someone</Link></div></div>
    <header className="hd"><div className="hd-in">
      <Link href="/" className="logo" aria-label="Golden Care NC LLC home"><Image src="/brand/logo.webp" alt="Golden Care NC LLC" width={834} height={307} priority sizes="170px" /></Link>
      <Mega items={items} phone={s.phone} tel={tel(s.phone)} />
      <div className="hd-act"><Link className="in" href="/login" prefetch={false}><UserRound size={18} />Sign in</Link><a className="btn" href={tel(s.phone)}><Phone size={18} />{s.phone.replace('+1 ', '')}</a></div>
    </div></header></>);
}
export async function Footer() {
  const [s, services] = [await getSettings(), await byKind('service')];
  return (<>
    <footer className="foot"><div className="foot-in">
      <div className="g">
        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}><Image src="/brand/logo-white.webp" alt="Golden Care NC LLC" width={649} height={239} style={{ width: 170 }} /><p>Compassionate Care. Meaningful Lives. Brighter Futures.</p></div>
        <div><h2>Services</h2><ul>{services.slice(0, 7).map((x) => <li key={x.slug}><Link href={'/' + x.slug}>{x.title}</Link></li>)}<li><Link href="/our-services">All services</Link></li></ul></div>
        <div><h2>Company</h2><ul>{links.map(([h, t]) => <li key={h}><Link href={h}>{t}</Link></li>)}<li><Link href="/careers">Careers</Link></li><li><Link href="/refer">Refer someone</Link></li><li><Link href="/login" prefetch={false}>Family sign in</Link></li></ul></div>
        <div><h2>Contact</h2><ContactLines s={s} /></div>
      </div>
      <div className="end"><span>© {new Date().getFullYear()} Golden Care NC LLC</span><span className="row"><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-conditions">Terms &amp; Conditions</Link></span></div>
    </div></footer>
    <Fab tel={tel(s.phone)} phone={s.phone.replace('+1 ', '')} />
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
      <h3>{p.title}</h3><p>{p.excerpt}</p><span className="more">{date ? 'Read guide' : 'Learn more'}<ArrowRight size={17} /></span>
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
