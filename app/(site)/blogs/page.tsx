import type { Metadata } from 'next';
import { CardGrid } from '@/components/site';
import { byKind } from '@/lib/data';
export const metadata: Metadata = { title: 'Blog', description: 'Guides on group homes, disability care, assisted living and paying for care in North Carolina.', alternates: { canonical: '/blogs' } };
export default async function Page() { return <><div className="phead"><h1>Guides for families</h1><p>Plain answers about group homes, disability care and paying for care in North Carolina.</p></div><div style={{ marginTop: 18 }}><CardGrid items={await byKind('post')} date /></div></>; }
