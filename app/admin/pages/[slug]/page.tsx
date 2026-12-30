import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deletePage, savePage } from '@/app/actions';
import { Top } from '@/components/dash';
import { Editor } from '@/components/editor';
import { Form, Sure } from '@/components/form';
import { cleanHtml } from '@/lib/clean';
import { need, sb } from '@/lib/server';
import type { Page as P } from '@/lib/types';
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const me = await need('admin'), { slug } = await params, isNew = slug === 'new';
  const { data } = isNew ? { data: { kind: 'post', published: false, title: '', html: '' } as P } : await (await sb()).from('pages').select('*').eq('slug', slug).maybeSingle();
  if (!data) notFound();
  const r = data as P;
  return <><Top title={isNew ? 'Add a page' : 'Edit page'} sub={isNew ? undefined : r.title} p={me} /><section className="p">
    {!isNew && <div className="p-h"><Link href="/admin/pages">Back to all pages</Link>{r.published && <a className="btn soft small" href={'/' + r.slug} target="_blank">View page</a>}</div>}
    <Form action={savePage} button={isNew ? 'Create page' : 'Save changes'}>
      <input type="hidden" name="new" value={isNew ? '1' : ''} />
      <div className="two"><label>Title<input name="title" required maxLength={200} defaultValue={r.title} /></label><label>Type<select name="kind" defaultValue={r.kind}><option value="post">Blog post</option><option value="service">Service</option><option value="location">Area page</option><option value="page">Page</option></select></label></div>
      <label>Web address<input name="slug" defaultValue={r.slug} readOnly={!isNew} placeholder="Leave empty to use the title" /></label>
      <label>Short description<textarea name="excerpt" maxLength={400} defaultValue={r.excerpt} style={{ minHeight: 74 }} /></label>
      <div className="two"><label>Google title<input name="meta_title" maxLength={200} defaultValue={r.meta_title} /></label><label>Google description<input name="meta_description" maxLength={400} defaultValue={r.meta_description} /></label></div>
      <div className="two"><label>Current photo<input name="image" defaultValue={r.image || ''} /></label><label>Upload a new photo<input type="file" name="file" accept="image/jpeg,image/png,image/webp" /></label></div>
      <Editor html={cleanHtml(r.html || '')} />
      <label className="chk"><input type="checkbox" name="published" defaultChecked={r.published} /><span>Show on the website</span></label>
    </Form></section>
    {!isNew && <section className="p mt"><div className="p-h" style={{ margin: 0 }}><span className="muted">Deleting cannot be undone. You can hide the page instead.</span><form action={deletePage}><input type="hidden" name="slug" value={r.slug} /><Sure ask={`Delete "${r.title}" for good?`} className="btn danger small">Delete page</Sure></form></div></section>}</>;
}
