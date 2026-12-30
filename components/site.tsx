import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Clock, Mail, MapPin, Navigation, Phone, UserRound } from 'lucide-react';
import { byKind, getCards, getSettings, type Card } from '@/lib/data';
import { day, tel } from '@/lib/format';
import { areaGroups, serviceGroups } from '@/lib/menu';
import { directions, MAP_LINK, SOCIAL } from '@/lib/office';
import { places } from '@/lib/places';
import { StreetView } from './office';
import { Fab } from './fab';
import { Mega, type MenuItem } from './mega';
import { RequestForm } from './request-form';

const links = [['/about-us', 'About'], ['/our-services', 'Services'], ['/locations', 'Locations'], ['/blogs', 'Blog'], ['/contact-us', 'Contact']];
export async function Header() {
  const [s, services, areas, posts] = await Promise.all([getSettings(), byKind('service'), byKind('location'), byKind('post')]);
  const items: MenuItem[] = [
    { label: 'Home', href: '/' },
    { label: 'Services', href: '/our-services', groups: serviceGroups(services), feature: { title: 'Not sure what fits?', text: 'Tell us about the person and we will help you choose.', href: '/contact-us', button: 'Ask our team', image: '/media/golden-care-nc4.webp' } },
    { label: 'Locations', href: '/locations', groups: areaGroups(areas), feature: { title: 'Current openings', text: 'See group home openings in Raleigh and Garner.', href: '/current-group-home-openings-in-raleigh-garner-nc', button: 'Check openings', image: '/media/current-group-home-openings-in-raleigh-garner-nc.webp' } },
    { label: 'Resources', href: '/blogs', groups: [{ title: 'Guides for families', links: posts.slice(0, 6).map((p) => ({ href: '/' + p.slug, label: p.title })) }, { title: 'Get involved', links: [{ href: '/careers', label: 'Careers' }, { href: '/refer', label: 'Refer someone' }, { href: '/#questions', label: 'Common questions' }, { href: '/blogs', label: 'All guides' }] }], feature: { title: 'Family account', text: 'Follow requests, visits and messages in one place.', href: '/signup', button: 'Create account', image: '/media/golden-care-nc3.webp' } },
    { label: 'About', href: '/about-us' }, { label: 'Contact', href: '/contact-us' }];
  return (<>
    {s.announcement && <p className="note">{s.announcement}</p>}
    <div className="tb"><div><a href={MAP_LINK} target="_blank" rel="noreferrer"><MapPin size={15} />{s.address}</a><a href={'mailto:' + s.email}><Mail size={15} />{s.email}</a><span /><Link href="/careers">Careers</Link><Link href="/refer">Refer someone</Link></div></div>
    <header className="hd"><div className="hd-in">
      <Link href="/" className="logo" aria-label="Golden Care NC LLC home"><Image src="/brand/logo.webp" alt="Golden Care NC LLC" width={834} height={307} priority sizes="170px" /></Link>
      <Mega items={items} phone={s.phone} tel={tel(s.phone)} />
      <div className="hd-act"><Link className="in" href="/login" prefetch={false}><UserRound size={18} />Sign in</Link><a className="btn" href={tel(s.phone)}><Phone size={18} />{s.phone.replace('+1 ', '')}</a></div>
    </div></header></>);
}
export async function Footer() {
  const [s, services, areas] = await Promise.all([getSettings(), byKind('service'), byKind('location')]);
  const Col = ({ title, items, all }: { title: string; items: [string, string][]; all?: [string, string] }) => <nav aria-label={title}><h2>{title}</h2><ul>{items.map(([h, t]) => <li key={h}><Link href={h} prefetch={false}>{t}</Link></li>)}{all && <li><Link className="all" href={all[0]}>{all[1]}<ArrowRight size={16} /></Link></li>}</ul></nav>;
  return (<>
    <footer className="ft"><div className="ft-in">
      <section className="ft-v" aria-label="Our office"><div><h2>Come and see us in Garner</h2><p>Meet the team, ask questions and talk through the next steps.</p><ContactLines s={s} />
        <div className="row"><a className="btn gold" href={directions()} target="_blank" rel="noreferrer"><Navigation size={18} />Get directions</a><a className="btn line" href={tel(s.phone)}><Phone size={18} />Call us</a></div></div><StreetView /></section>
      <div className="ft-g">
        <div className="ft-b"><Link href="/"><Image src="/brand/logo-white.webp" alt="Golden Care NC LLC home" width={649} height={239} sizes="190px" /></Link><p>Compassionate Care. Meaningful Lives. Brighter Futures.</p><Link className="btn white" href="/contact-us">Request care</Link></div>
        <Col title="Services" items={services.slice(0, 6).map((x) => ['/' + x.slug, x.title.replace(/ Services$/, '').replace(/^Group Home$/, 'Group homes')])} all={['/our-services', 'All services']} />
        <Col title="Locations" items={places(areas).filter((x) => x.region === 'Towns and cities').slice(0, 7).map((x) => ['/locations/' + x.slug, x.name])} all={['/locations', 'All locations']} />
        <Col title="Company" items={[['/about-us', 'About us'], ['/blogs', 'Guides and blog'], ['/careers', 'Careers'], ['/refer', 'Refer someone'], ['/contact-us', 'Contact']]} />
        <Col title="Families" items={[['/login', 'Sign in'], ['/signup', 'Create an account'], ['/#questions', 'Common questions'], ['/current-group-home-openings-in-raleigh-garner-nc', 'Current openings'], ['/does-medicaid-pay-for-group-homes-in-north-carolina', 'Medicaid and payment']]} />
      </div>
      <div className="ft-e"><span>© {new Date().getFullYear()} Golden Care NC LLC</span>{SOCIAL.length > 0 && <span className="row">{SOCIAL.map(([t, u]) => <a key={t} href={u} target="_blank" rel="noreferrer">{t}</a>)}</span>}<span className="row"><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-conditions">Terms &amp; Conditions</Link></span></div>
    </div></footer>
    <Fab tel={tel(s.phone)} phone={s.phone.replace('+1 ', '')} />
    <div className="callbar"><a className="btn soft" href={tel(s.phone)}><Phone size={18} />Call</a><Link className="btn" href="/contact-us">Request care</Link></div></>);
}
export function ContactLines({ s }: { s: Awaited<ReturnType<typeof getSettings>> }) {
  return (<ul className="lines">
    <li><MapPin size={19} /><a href={MAP_LINK} target="_blank" rel="noreferrer">{s.address}</a></li>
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
