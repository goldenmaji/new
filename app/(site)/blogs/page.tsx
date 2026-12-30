import type { Metadata } from 'next';
import { PageHead } from '@/components/page-head';
import { CardGrid } from '@/components/site';
import { byKind } from '@/lib/data';
export const metadata: Metadata = { title: 'Blog', description: 'Guides on group homes, disability care, assisted living and paying for care in North Carolina.', alternates: { canonical: '/blogs' } };
export default async function Page() { return <><PageHead title="Guides for families" text="Plain answers about group homes, disability care and paying for care in North Carolina." image="/media/what-are-personal-care-services.webp" /><div style={{ marginTop: 40 }}><CardGrid items={await byKind('post')} date /></div></>; }
