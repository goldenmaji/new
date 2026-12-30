import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Check, HeartHandshake, House, Pill, Users } from 'lucide-react';
import { Finder } from '@/components/finder';
import { Hero } from '@/components/hero';
import { QuickForm } from '@/components/quick-form';
import { Ask, CardGrid } from '@/components/site';
import { byKind, getFaqs, getQuotes, getSettings, getSlides } from '@/lib/data';
import { GEO, MAP_LINK } from '@/lib/office';
import { places } from '@/lib/places';
import { place, tel } from '@/lib/format';
import { NAME, SITE } from '@/lib/config';
export const metadata: Metadata = { title: { absolute: 'Group Home Services in North Carolina | Golden Care NC' }, description: 'Golden Care NC LLC provides group home services in North Carolina for people with disabilities and mental health support needs, with 24-hour supervision.', alternates: { canonical: '/' } };
const facts = [[House, '', '24-hour supervision', 'Someone is here day and night, every day.'], [Users, 'g', 'IDD and mental health', 'Support for developmental and mental health needs.'], [Pill, 'd', 'Medication support', 'Reminders, records and refill coordination.'], [HeartHandshake, 'm', 'Personal support plans', 'Built around goals, habits and preferences.']] as const;
export default async function Home() {
  const [s, services, areas, posts, quotes, slides, FAQ] = await Promise.all([getSettings(), byKind('service'), byKind('location'), byKind('post'), getQuotes(), getSlides(), getFaqs()]);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'LocalBusiness', '@id': SITE + '/#business', name: NAME, url: SITE, logo: SITE + '/brand/icon.png', image: SITE + '/media/group-home-services-in-north-carolina.webp', telephone: s.phone, email: s.email, address: { '@type': 'PostalAddress', streetAddress: '837 Oakwater Drive', addressLocality: 'Garner', addressRegion: 'NC', postalCode: '27529', addressCountry: 'US' }, areaServed: 'North Carolina', geo: { '@type': 'GeoCoordinates', latitude: GEO.lat, longitude: GEO.lng }, hasMap: MAP_LINK },
    { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <Hero slides={slides} phone={s.phone.replace('+1 ', '')} tel={tel(s.phone)}><QuickForm services={services.map((x) => x.title)} /></Hero>
    <Finder services={services.map(({ slug, title }) => ({ slug, title }))} areas={areas.map((a) => ({ slug: a.slug, place: place(a.slug) })).filter((a) => a.place && !a.place.includes('&'))} />
    <div className="facts">{facts.map(([I, c, t, d]) => <div className="fact" key={t}><span className={'ico ' + c}><I size={22} /></span><h2>{t}</h2><p>{d}</p></div>)}</div>

    <section className="s about">
      <div className="pic"><Image className="fill" src="/media/golden-care-nc3.webp" alt="A resident and a caregiver embracing in the living room" fill sizes="(max-width:760px) 95vw, 640px" /></div>
      <div className="box stack"><h2 className="big">A home first, with care built around it</h2>
        <p>Golden Care NC LLC offers a safe residential setting for people who need daily supervision and personal support. Our home promotes independence, dignity, respect and inclusion, and helps residents build confidence and everyday skills.</p>
        <p>Every resident has an individual plan based on their strengths, preferences, health needs and personal goals.</p>
        <ul className="ticks">{['Individualized support plans', '24-hour supervision', 'Safe residential setting', 'Life skills development', 'Community participation', 'Open talks with guardians'].map((x) => <li key={x}><Check size={20} />{x}</li>)}</ul>
        <Link className="btn soft" href="/about-us">More about us</Link></div>
    </section>

    <section className="s"><div className="head"><h2>Care for every part of the day</h2><p>From morning routines to overnight supervision, services are shaped to each resident. These are the ones families ask about most.</p></div>
      <CardGrid items={services.slice(1, 7)} /><p style={{ marginTop: 24 }}><Link className="btn" href="/our-services">See all {services.length} services</Link></p></section>

    <section className="s"><div className="head"><h2>How moving in works</h2><p>We guide individuals, guardians, families and referral partners through each step.</p></div>
      <ol className="steps">{[['Talk to our team', 'Call or message us about support needs and ask anything about the home.'], ['Care assessment', 'We learn about daily living needs, preferences and long-term goals, then write a support plan.'], ['Admission paperwork', 'We help with documents, care planning and getting ready to move.'], ['Welcome home', 'Residents settle in with 24-hour supervision, meals, activities and steady encouragement.']].map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></section>

    {quotes.length > 0 && <section className="s"><div className="head"><h2>What families say</h2></div><div className="quotes">{quotes.map((q) => <figure key={q.id}><blockquote>{q.quote}</blockquote><figcaption><b>{q.name}</b>{q.relation}</figcaption></figure>)}</div></section>}

    <section className="s"><div className="head"><h2>Where we serve</h2><Link className="btn soft" href="/locations">All locations</Link></div>
      <div className="areas">{places(areas).map((a) => <Link key={a.slug} href={'/locations/' + a.slug}>{a.name}</Link>)}</div></section>

    <section className="s faq" id="questions"><div><h2 className="big">Questions families ask</h2><p className="muted" style={{ margin: "16px 0 22px" }}>If yours is not here, call us. We are glad to talk it through.</p><Link className="btn soft" href="/contact-us">Ask a question</Link></div><div>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    <section className="s"><div className="head"><h2>Guides for families</h2><Link className="btn soft" href="/blogs">Read the blog</Link></div><CardGrid items={posts.slice(0, 3)} date /></section>
    <Ask />
  </>);
}
