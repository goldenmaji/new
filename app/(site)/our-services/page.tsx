import type { Metadata } from 'next';
import { Ask, CardGrid } from '@/components/site';
import { byKind } from '@/lib/data';
export const metadata: Metadata = { title: 'Our Services', description: 'Group home, personal care, medication support, dementia, disability, respite and hospice care services from Golden Care NC LLC in North Carolina.', alternates: { canonical: '/our-services' } };
export default async function Page() {
  return <><div className="phead"><h1>Our services</h1><p>Personal, respectful support for daily living, health, disability and memory care, planned around each person.</p></div><div style={{ marginTop: 18 }}><CardGrid items={await byKind('service')} /></div><Ask /></>;
}
