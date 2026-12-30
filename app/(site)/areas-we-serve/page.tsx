import type { Metadata } from 'next';
import { PageHead } from '@/components/page-head';
import Link from 'next/link';
import { Ask } from '@/components/site';
import { byKind } from '@/lib/data';
import { place } from '@/lib/format';
export const metadata: Metadata = { title: 'Areas We Serve in North Carolina', description: 'Find Golden Care NC LLC services near you, from Raleigh, Garner, Cary and Durham to Johnston, Pitt, Wayne, Wilson, Craven and Lenoir counties.', alternates: { canonical: '/areas-we-serve' } };
export default async function Page() {
  const m = new Map<string, { slug: string; title: string }[]>();
  for (const a of await byKind('location')) { const k = place(a.slug) || 'More'; m.set(k, [...(m.get(k) || []), a]); }
  const groups = [...m].sort((a, b) => a[0].localeCompare(b[0]));
  return <><PageHead title="Areas we serve" text="Choose your town or county to see the care available there." image="/media/group-home-services-in-harnett-county-nc.webp" />
    <div className="cards" style={{ marginTop: 40 }}>{groups.map(([k, v]) => <div className="box area" id={k.toLowerCase().replace(/[^a-z]+/g, '-')} key={k}><h2>{k}</h2><ul>{v.map((a) => <li key={a.slug}><Link href={'/' + a.slug}>{a.title.split(/ in /)[0]}</Link></li>)}</ul></div>)}</div><Ask /></>;
}
