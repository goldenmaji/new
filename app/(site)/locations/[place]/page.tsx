import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Navigation, Phone } from 'lucide-react';
import { PageHead } from '@/components/page-head';
import { Ask, CardGrid } from '@/components/site';
import { NAME, SITE } from '@/lib/config';
import { byKind, getSettings } from '@/lib/data';
import { tel } from '@/lib/format';
import { directions, mapOf } from '@/lib/office';
import { places, serviceName } from '@/lib/places';
type P = { params: Promise<{ place: string }> };
const get = async (slug: string) => { const all = places(await byKind('location')); return { all, p: all.find((x) => x.slug === slug) }; };
const and = (a: string[]) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0] || '');
const names = (t: { title: string }[]) => [...new Set(t.map((x) => serviceName(x.title)))].filter((x) => !/openings/i.test(x)).map((x) => x.toLowerCase().replace(/i\/dd/g, 'I/DD'));
export const generateStaticParams = async () => places(await byKind('location')).map((p) => ({ place: p.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { p } = await get((await params).place); if (!p) return {};
  return { title: `Care Services in ${p.name}, NC`, description: `Golden Care NC LLC in ${p.name}, NC: ${and(names(p.pages))}. Call to talk about needs, openings and next steps.`.slice(0, 200), alternates: { canonical: '/locations/' + p.slug } };
}
export default async function Page({ params }: P) {
  const { all, p } = await get((await params).place); if (!p) notFound();
  const [s, services] = await Promise.all([getSettings(), byKind('service')]), here = `${p.name}, NC`, near = all.filter((x) => x.region === p.region && x.slug !== p.slug).slice(0, 12), home = p.name === 'Garner';
  const covered = p.pages.map((x) => x.slug), rest = services.filter((x) => !covered.some((c) => c.startsWith(x.slug.replace(/-services$/, '')))).slice(0, 8);
  const ld = { '@context': 'https://schema.org', '@graph': [{ '@type': 'BreadcrumbList', itemListElement: [['Our locations', '/locations'], [p.name, '/locations/' + p.slug]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) }, { '@type': 'Service', name: `Care services in ${here}`, areaServed: here, provider: { '@type': 'LocalBusiness', '@id': SITE + '/#business', name: NAME } }] };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <PageHead title={`Care services in ${here}`} text={`We offer ${and(names(p.pages))} for people in ${p.name}.`} crumbs={[['/locations', 'Locations']]} image={p.pages[0].image}><div className="row" style={{ justifyContent: 'center' }}><Link className="btn white" href="#request">Request care in {p.name}<ArrowRight size={18} className="go" /></Link><a className="btn line" href={tel(s.phone)}><Phone size={17} />{s.phone.replace('+1 ', '')}</a></div></PageHead>
    <section className="s"><div className="head"><h2>Care you can get in {p.name}</h2></div><CardGrid items={p.pages} /></section>
    <section className="s about"><div className="pic"><iframe className="sv" title={`Map of ${here}`} src={mapOf(home ? s.address : here)} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" /></div><div className="box stack"><h2 className="big">{home ? 'Our office is here in Garner' : `Coming from ${p.name}?`}</h2><p>{home ? 'Come and meet the team, ask questions and talk through the next steps.' : `Our office is in Garner. We can also start by phone, so you do not need to travel from ${p.name} for the first conversation.`}</p><p><b>{s.address}</b><br />{s.hours}</p><div className="row"><a className="btn" href={directions(home ? undefined : here)} target="_blank" rel="noreferrer"><Navigation size={18} />Get directions</a><a className="btn soft" href={tel(s.phone)}>Call first</a></div></div></section>
    <section className="s"><div className="head"><h2>Ask us about other support</h2><p>Tell us what is needed in {p.name} and we will let you know what we can offer.</p></div><div className="areas">{rest.map((x) => <Link key={x.slug} href={'/' + x.slug}>{x.title.replace(/ Services$/, '')}</Link>)}</div></section>
    {near.length > 0 && <section className="s"><div className="head"><h2>Other {p.region.toLowerCase()}</h2><Link className="btn soft" href="/locations">All locations</Link></div><div className="areas">{near.map((x) => <Link key={x.slug} href={'/locations/' + x.slug}>{x.name}</Link>)}</div></section>}
    <Ask title={`Ask about care in ${p.name}`} /></>;
}
