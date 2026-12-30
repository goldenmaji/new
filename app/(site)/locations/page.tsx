import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { Office } from '@/components/office';
import { PageHead } from '@/components/page-head';
import { Ask } from '@/components/site';
import { byKind } from '@/lib/data';
import { places, REGIONS, serviceName } from '@/lib/places';
export const metadata: Metadata = { title: 'Our Locations in North Carolina', description: 'Visit Golden Care NC LLC in Garner, or find care near you in Raleigh, Cary, Durham, Chapel Hill and counties across North Carolina.', alternates: { canonical: '/locations' } };
export default async function Page() {
  const all = places(await byKind('location'));
  return <><PageHead title="Our locations" text="Our office is in Garner. Choose your town or county to see the care available there." image="/media/group-home-services-in-harnett-county-nc.webp" />
    <Office />
    {REGIONS.map((r) => <section className="s" key={r}><div className="head"><h2>{r}</h2></div><div className="locs">{all.filter((p) => p.region === r).map((p) => <Link className="loc" key={p.slug} href={'/locations/' + p.slug}><span className="ico"><MapPin size={21} /></span><h3>{p.name}</h3><p>{p.pages.map((x) => serviceName(x.title)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 4).join(', ')}</p><span className="more">See care here<ArrowRight size={17} /></span></Link>)}</div></section>)}
    <Ask /></>;
}
