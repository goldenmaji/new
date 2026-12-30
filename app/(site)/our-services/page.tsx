import type { Metadata } from 'next';
import { PageHead } from '@/components/page-head';
import { Ask, CardGrid } from '@/components/site';
import { byKind } from '@/lib/data';
import { serviceGroups } from '@/lib/menu';
export const metadata: Metadata = { title: 'Our Services', description: 'Group home, personal care, medication support, dementia, disability, respite and hospice care services from Golden Care NC LLC in North Carolina.', alternates: { canonical: '/our-services' } };
export default async function Page() {
  const all = await byKind('service'), by = new Map(all.map((x) => [x.slug, x])), groups = serviceGroups(all);
  return <><PageHead title="Our services" text="Personal, respectful support for daily living, health, disability and memory care, planned around each person." image="/media/group-home-services-in-north-carolina.webp" />{groups.map((g) => <section className="s" key={g.title} style={{ marginTop: 56 }}><div className="head"><h2>{g.title}</h2></div><CardGrid items={g.links.map((l) => by.get(l.href.slice(1))!)} /></section>)}<Ask /></>;
}
