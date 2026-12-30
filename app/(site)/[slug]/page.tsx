import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Phone } from 'lucide-react';
import { Ask, CardGrid } from '@/components/site';
import { cleanHtml } from '@/lib/clean';
import { NAME, SITE } from '@/lib/config';
import { byKind, getCards, getPage, getSettings } from '@/lib/data';
import { day, place, tel } from '@/lib/format';
type P = { params: Promise<{ slug: string }> };
export const generateStaticParams = async () => (await getCards()).map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await getPage((await params).slug);
  if (!p) return {};
  return { title: p.meta_title || p.title, description: p.meta_description || p.excerpt, alternates: { canonical: '/' + p.slug }, openGraph: { title: p.title, description: p.meta_description, url: '/' + p.slug, type: p.kind === 'post' ? 'article' : 'website', ...(p.image && { images: [p.image] }) } };
}
const up = { service: ['/our-services', 'Services'], location: ['/areas-we-serve', 'Areas we serve'], post: ['/blogs', 'Blog'], page: ['/', 'Home'] } as const;
export default async function ContentPage({ params }: P) {
  const p = await getPage((await params).slug);
  if (!p) notFound();
  const [s, services, areas, posts] = await Promise.all([getSettings(), byKind('service'), byKind('location'), byKind('post')]);
  const [h, t] = up[p.kind];
  const here = place(p.slug);
  const stem = p.slug.replace(/-services$/, '').replace(/s-care$/, '-care');
  const near = p.kind === 'location' ? areas.filter((a) => a.slug !== p.slug && place(a.slug) === here) : areas.filter((a) => a.slug.startsWith(stem + '-') );
  const legal = p.slug === 'privacy-policy' || p.slug === 'terms-conditions';
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t, item: SITE + h }, { '@type': 'ListItem', position: 2, name: p.title, item: SITE + '/' + p.slug }] },
    p.kind === 'post' ? { '@type': 'BlogPosting', headline: p.title, datePublished: p.published_at, dateModified: p.updated_at, image: p.image ? new URL(p.image, SITE).href : undefined, author: { '@type': 'Organization', name: NAME }, publisher: { '@type': 'Organization', name: NAME } }
      : p.kind === 'page' ? { '@type': 'WebPage', name: p.title } : { '@type': 'Service', name: p.title, description: p.meta_description, provider: { '@id': SITE + '/#business', '@type': 'LocalBusiness', name: NAME }, areaServed: here ? here + ', NC' : 'North Carolina' }] };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <div className={'phead' + (p.image && !legal ? ' pic' : '')}>
      <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
        <nav className="crumb" aria-label="Breadcrumb"><Link href={h}>{t}</Link></nav>
        <h1>{p.title}</h1>
        {!legal && p.excerpt && <p>{p.excerpt}</p>}
        {p.kind === 'post' ? <time dateTime={p.published_at}>{day(p.published_at)}</time> : !legal && <Link className="btn white" href="#request">Schedule a care assessment</Link>}
      </div>
      {p.image && !legal && <div className="hero-i"><Image src={p.image} alt={p.title} fill priority sizes="(max-width:760px) 95vw, 560px" /></div>}
    </div>
    <div className="read">
      <article className="prose" dangerouslySetInnerHTML={{ __html: cleanHtml(p.html) }} />
      <aside className="side">
        <div className="box"><h2>Talk to our care team</h2><p className="muted">{s.hours}</p><a className="btn" href={tel(s.phone)}><Phone size={18} />{s.phone}</a><Link className="btn soft" href={legal ? '/contact-us' : '#request'}>Request a call</Link></div>
        {near.length > 0 && <div className="box"><h2>{here ? 'More care in ' + here : 'Where we offer this'}</h2><ul>{near.slice(0, 9).map((a) => <li key={a.slug}><Link href={'/' + a.slug}>{here ? a.title.split(' in ')[0] : place(a.slug) || a.title}</Link></li>)}</ul></div>}
        <div className="box"><h2>Services</h2><ul>{services.filter((x) => x.slug !== p.slug).slice(0, 8).map((x) => <li key={x.slug}><Link href={'/' + x.slug}>{x.title}</Link></li>)}</ul></div>
      </aside>
    </div>
    {p.kind === 'post' && <section className="s"><div className="head"><h2>Keep reading</h2></div><CardGrid items={posts.filter((x) => x.slug !== p.slug).slice(0, 3)} date /></section>}
    {!legal && <Ask />}
  </>);
}
