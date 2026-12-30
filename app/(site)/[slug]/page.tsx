import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Phone } from 'lucide-react';
import { PageHead } from '@/components/page-head';
import { Ask, CardGrid } from '@/components/site';
import { cleanHtml, splitArticle } from '@/lib/clean';
import { NAME, SITE } from '@/lib/config';
import { byKind, getCards, getPage, getSettings, getTeam } from '@/lib/data';
import { places } from '@/lib/places';
import { day, place, tel } from '@/lib/format';
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getCards()).map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await getPage((await params).slug);
  if (!p) return {};
  return { title: p.meta_title || p.title, description: p.meta_description || p.excerpt, alternates: { canonical: '/' + p.slug }, openGraph: { title: p.title, description: p.meta_description, url: '/' + p.slug, type: p.kind === 'post' ? 'article' : 'website', ...(p.image && { images: [p.image] }) } };
}
const up = { service: ['/our-services', 'Services'], location: ['/locations', 'Locations'], post: ['/blogs', 'Blog'], page: ['/', 'Home'] } as const;
export default async function ContentPage({ params }: P) {
  const p = await getPage((await params).slug);
  if (!p) notFound();
  const [s, services, areas, posts] = await Promise.all([getSettings(), byKind('service'), byKind('location'), byKind('post')]);
  const [h, t] = up[p.kind];
  const here = place(p.slug);
  const hub = p.kind === 'location' ? places(areas).find((x) => x.pages.some((y) => y.slug === p.slug)) : undefined;
  const stem = p.slug.replace(/-services$/, '').replace(/s-care$/, '-care');
  const near = p.kind === 'location' ? areas.filter((a) => a.slug !== p.slug && place(a.slug) === here) : areas.filter((a) => a.slug.startsWith(stem + '-') );
  const legal = p.slug === 'privacy-policy' || p.slug === 'terms-conditions';
  const parts = splitArticle(cleanHtml(p.html)), toc = parts.filter((x) => x.title).slice(0, 12), team = p.slug === 'about-us' ? await getTeam() : [];
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t, item: SITE + h }, { '@type': 'ListItem', position: 2, name: p.title, item: SITE + '/' + p.slug }] },
    p.kind === 'post' ? { '@type': 'BlogPosting', headline: p.title, datePublished: p.published_at, dateModified: p.updated_at, image: p.image ? new URL(p.image, SITE).href : undefined, author: { '@type': 'Organization', name: NAME }, publisher: { '@type': 'Organization', name: NAME } }
      : p.kind === 'page' ? { '@type': 'WebPage', name: p.title } : { '@type': 'Service', name: p.title, description: p.meta_description, provider: { '@id': SITE + '/#business', '@type': 'LocalBusiness', name: NAME }, areaServed: here ? here + ', NC' : 'North Carolina' }] };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <PageHead title={p.title} text={legal ? undefined : p.excerpt} crumbs={h === '/' ? [] : hub ? [[h, t], ['/locations/' + hub.slug, hub.name]] : [[h, t]]} image={legal ? null : p.image}>
      {p.kind === 'post' ? <p className="when"><time dateTime={p.published_at}>{day(p.published_at)}</time>, {Math.max(1, Math.round(p.html.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 220))} minute read</p> : !legal && <div className="row" style={{ justifyContent: 'center' }}><Link className="btn white" href="#request">Schedule a care assessment<ArrowRight size={18} className="go" /></Link><a className="btn line" href={tel(s.phone)}><Phone size={17} />{s.phone.replace('+1 ', '')}</a></div>}
    </PageHead>
    <div className="read">
      <article className="art">{parts.map((x, i) => <section key={i} id={x.id} className={'prose' + (i === 0 ? ' lead' : '')}>{x.title && <h2>{x.title}</h2>}{x.qa ? <div className="qa">{x.qa.map((q) => <details key={q.q}><summary>{q.q}</summary><div dangerouslySetInnerHTML={{ __html: q.a }} /></details>)}</div> : <div dangerouslySetInnerHTML={{ __html: x.html }} />}</section>)}
        {p.slug === 'about-us' && team.length > 0 && <section className="prose"><h2>Meet the team</h2><div className="team">{team.map((m) => <figure key={m.id}>{m.image && <Image src={m.image} alt={m.name} width={320} height={320} />}<figcaption><b>{m.name}</b>{m.role}{m.bio && <span>{m.bio}</span>}</figcaption></figure>)}</div></section>}
      </article>
      <aside className="side">
        {toc.length > 2 && <nav className="box toc" aria-label="On this page"><h2>On this page</h2><ul>{toc.map((x) => <li key={x.id}><a href={'#' + x.id}>{x.title}</a></li>)}</ul></nav>}
        <div className="box call"><h2>Talk to our care team</h2><p>{s.hours}</p><a className="btn white" href={tel(s.phone)}><Phone size={18} />{s.phone}</a><Link className="btn line" href={legal ? '/contact-us' : '#request'}>Request a call</Link></div>
      </aside>
    </div>
    {near.length > 0 && <section className="s"><div className="head"><h2>{here ? 'More care in ' + here : 'Where we offer this'}</h2><Link className="btn soft" href="/locations">All locations</Link></div><div className="areas">{near.slice(0, 14).map((a) => <Link key={a.slug} href={'/' + a.slug}>{here ? a.title.split(' in ')[0] : place(a.slug) || a.title}</Link>)}</div></section>}
    {(p.kind === 'service' || p.kind === 'location') && <section className="s"><div className="head"><h2>Other ways we can help</h2><Link className="btn soft" href="/our-services">All services</Link></div><CardGrid items={services.filter((x) => x.slug !== p.slug).slice(1, 4)} /></section>}
    {p.kind === 'post' && <section className="s"><div className="head"><h2>Keep reading</h2></div><CardGrid items={posts.filter((x) => x.slug !== p.slug).slice(0, 3)} date /></section>}
    {!legal && <Ask />}
  </>);
}
