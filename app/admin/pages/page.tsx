import { FastLink as Link } from '@/components/dash-client';
import { bulkContent } from '@/app/record-actions';
import { Bulk } from '@/components/bulk';
import { Empty, Top } from '@/components/dash';
import { day, nice } from '@/lib/format';
import { need, sb } from '@/lib/server';
import type { Page as P } from '@/lib/types';
const K = ['page', 'service', 'location', 'post'];
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; kind?: string }> }) {
  const { q = '', kind = '' } = await searchParams, t = q.replace(/[^\p{L}\p{N}\- ]/gu, '').trim();
  let x = (await sb()).from('pages').select('slug,kind,title,published,updated_at').order('kind').order('sort').order('title').limit(500);
  if (K.includes(kind)) x = x.eq('kind', kind);
  if (t) x = x.ilike('title', `%${t}%`);
  const [p, got] = await Promise.all([need('admin'), x]);
  const rows = (got.data || []) as P[];
  return <><Top title="Pages and blog" p={p} search={{ action: '/admin/pages', q, label: 'Search pages' }} /><section className="p"><div className="p-h"><div className="seg"><Link href="/admin/pages" className={kind ? '' : 'on'}>All</Link>{K.map((k) => <Link key={k} href={'/admin/pages?kind=' + k} className={k === kind ? 'on' : ''}>{nice(k)}s</Link>)}</div><Link className="btn small" href="/admin/pages/new">Add page</Link></div>
    {rows.length ? <Bulk mod="pages" action={bulkContent} statuses={['Live', 'Hidden']} canDelete warn="Links from Google to these pages will stop working."><div className="tw"><table className="t"><thead><tr><th className="ck"><input type="checkbox" data-all="" aria-label="Select all" /></th><th>Title</th><th>Type</th><th>Updated</th><th>Status</th></tr></thead><tbody>{rows.map((r) => <tr key={r.slug}><td className="ck"><input type="checkbox" name="ids" value={r.slug} aria-label={'Select ' + r.title} /></td><td><Link href={'/admin/pages/' + r.slug}>{r.title}</Link><small>/{r.slug}</small></td><td>{nice(r.kind)}</td><td>{day(r.updated_at)}</td><td><span className={'tag' + (r.published ? '' : ' x')}>{r.published ? 'Live' : 'Hidden'}</span></td></tr>)}</tbody></table></div></Bulk> : <Empty>No pages match.</Empty>}</section></>;
}
