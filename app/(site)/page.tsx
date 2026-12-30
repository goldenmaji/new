import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Check, HeartHandshake, House, Pill, Users } from 'lucide-react';
import { Ask, CardGrid } from '@/components/site';
import { byKind, getQuotes, getSettings } from '@/lib/data';
import { place, tel } from '@/lib/format';
import { FAQ } from '@/lib/faq';
import { NAME, SITE } from '@/lib/config';
export const metadata: Metadata = { title: { absolute: 'Group Home Services in North Carolina | Golden Care NC' }, description: 'Golden Care NC LLC provides group home services in North Carolina for people with disabilities and mental health support needs, with 24-hour supervision.', alternates: { canonical: '/' } };
const facts = [[House, '', '24-hour supervision', 'Someone is here day and night, every day.'], [Users, 'g', 'IDD and mental health', 'Support for developmental and mental health needs.'], [Pill, 'd', 'Medication support', 'Reminders, records and refill coordination.'], [HeartHandshake, 'm', 'Personal support plans', 'Built around goals, habits and preferences.']] as const;
export default async function Home() {
  const [s, services, areas, posts, quotes] = await Promise.all([getSettings(), byKind('service'), byKind('location'), byKind('post'), getQuotes()]);
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'LocalBusiness', '@id': SITE + '/#business', name: NAME, url: SITE, logo: SITE + '/brand/icon.png', image: SITE + '/media/group-home-services-in-north-carolina.webp', telephone: s.phone, email: s.email, address: { '@type': 'PostalAddress', streetAddress: '837 Oakwater Drive', addressLocality: 'Garner', addressRegion: 'NC', postalCode: '27529', addressCountry: 'US' }, areaServed: 'North Carolina' },
    { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <section className="hero">
      <div className="hero-t">
        <h1>Group home services in North Carolina</h1>
        <p>A safe, structured home for people with intellectual and developmental disabilities, mental health support needs and daily living challenges.</p>
        <div className="row"><Link className="btn white" href="#request">Schedule a care assessment</Link><a className="btn line" href={tel(s.phone)}>Call {s.phone.replace('+1 ', '')}</a></div>
      </div>
      <div className="hero-i"><Image src="/media/golden-care-nc.webp" alt="Two women smiling and hugging in a bright activity room" fill priority sizes="(max-width:760px) 95vw, 620px" /></div>
    </section>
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

    <section className="s"><div className="head"><h2>Where we serve</h2><Link className="btn soft" href="/areas-we-serve">All areas and services</Link></div>
      <div className="areas">{areas.filter((a) => a.slug.startsWith('group-home-services-in')).map((a) => <Link key={a.slug} href={'/' + a.slug}>{place(a.slug)}</Link>)}</div></section>

    <section className="s faq"><div><h2 className="big">Questions families ask</h2></div><div>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
    <section className="s"><div className="head"><h2>Guides for families</h2><Link className="btn soft" href="/blogs">Read the blog</Link></div><CardGrid items={posts.slice(0, 3)} date /></section>
    <Ask />
  </>);
}
