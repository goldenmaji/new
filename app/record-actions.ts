'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { fromNC } from '@/lib/format';
import { bulkStatuses, MODS, PUBLIC, type Mod } from '@/lib/modules';
import { errorText } from '@/lib/records';
import { can, need, sb } from '@/lib/server';
import type { State } from './actions';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const TYPES: Record<string, string> = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'application/msword': 'doc', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx' };
const str = (f: FormData, k: string, n = 8000) => String(f.get(k) ?? '').trim().slice(0, n);
async function mod(f: FormData, del = false): Promise<Mod> {
  const p = await need('staff'), m = MODS[str(f, '_mod')];
  if (!m || !can(p, m.write) || (del && !can(p, 'admin'))) throw new Error('Not allowed');
  return m;
}
export async function saveRecord(_: State, fd: FormData): Promise<State> {
  const m = await mod(fd), c = await sb(), id = str(fd, '_id');
  if (id && !UUID.test(id)) return { error: 'Record not found.' };
  if (!id && m.key === 'customers') return { error: 'Customers create their own account.' };
  const row: Record<string, unknown> = {}; const uploads: { k: string; path: string; file: File; bucket: string }[] = [];
  for (const f of m.fields) {
    const v = str(fd, f.k);
    if (f.t === 'bool') { row[f.k] = fd.get(f.k) === 'on'; continue; }
    if (f.t === 'file' || f.t === 'image') {
      const file = fd.get(f.k);
      if (file instanceof File && file.size) {
        const ext = TYPES[file.type];
        if (f.t === 'image' && (!['jpg', 'png', 'webp'].includes(ext) || file.size > 5e6)) return { error: 'Photos must be JPG, PNG or WebP and under 5 MB.' };
        if (!ext || file.size > 10485760) return { error: 'Files must be PDF, Word or a photo, and under 10 MB.' };
        const path = f.t === 'image' ? `${m.key}-${crypto.randomUUID()}.${ext}` : `${m.phi ? 'phi' : 'office'}/${m.key}/${crypto.randomUUID()}.${ext}`;
        const bucket = f.t === 'image' ? 'media' : 'files';
        uploads.push({ k: f.k, path, file, bucket }); row[f.k] = f.t === 'image' ? c.storage.from('media').getPublicUrl(path).data.publicUrl : path;
      }
      continue;
    }
    if (f.req && !v) return { error: `Please fill in: ${f.label}.` };
    if (f.t === 'select') { if (v && !f.o!.includes(v)) { return { error: `Please choose a valid ${f.label.toLowerCase()}.` }; } row[f.k] = v; continue; }
    if (f.t === 'ref') { if (v && !UUID.test(v)) return { error: 'Please choose from the list.' }; row[f.k] = v || null; continue; }
    if (f.t === 'number' || f.t === 'money') { if (v && !Number.isFinite(Number(v))) return { error: `${f.label} must be a number.` }; if (v) row[f.k] = Number(v); else if (f.def === undefined) row[f.k] = null; else row[f.k] = Number(f.def); continue; }
    if (f.t === 'date') { if (v && !/^\d{4}-\d\d-\d\d$/.test(v)) return { error: `${f.label} is not a valid date.` }; row[f.k] = v || null; continue; }
    if (f.t === 'datetime') { const d = v ? fromNC(v) : null; if (v && !d) return { error: `${f.label} is not a valid time.` }; row[f.k] = d; continue; }
    row[f.k] = v;
  }
  if (m.key === 'slides' && !/^\/([^/\\]|$)/.test(String(row.link || ''))) return { error: 'The button link must be a page on this site, starting with /.' };
  if (m.key === 'care-plans' && !row.review_on && row.starts_on) { const d = new Date(row.starts_on + 'T12:00Z'); d.setUTCFullYear(d.getUTCFullYear() + 1); row.review_on = d.toISOString().slice(0, 10); }
  if (m.key === 'med-record' && ['refused', 'missed', 'held'].includes(String(row.result))) row.given_at = null;
  for (const u of uploads) { const { error } = await c.storage.from(u.bucket).upload(u.path, u.file, { contentType: u.file.type }); if (error) return { error: 'The file did not upload. Resident files need resident records to be turned on.' }; }
  const { data, error } = id ? await c.from(m.table).update(row).eq('id', id).select('id') : await c.from(m.table).insert(row).select('id');
  if (error || !data?.length) { for (const u of uploads) if (u.bucket === 'files') await c.storage.from('files').remove([u.path]); return { error: error ? errorText(error) : 'You do not have permission for this, or resident records are still locked.' }; }
  revalidatePath('/admin', 'layout'); revalidatePath('/portal', 'layout');
  if (PUBLIC.includes(m.table)) { updateTag('content'); revalidatePath('/', 'layout'); }
  if (!id) redirect(str(fd, '_again') ? `/admin/m/${m.key}/new?added=1` : `/admin/m/${m.key}?done=added`);
  return { ok: 'Saved.' };
}
export async function bulk(_: State, fd: FormData): Promise<State> {
  const what = str(fd, '_do'), m = await mod(fd, what === 'delete'), c = await sb(), ids = [...new Set(fd.getAll('ids').map(String))].filter((x) => UUID.test(x)).slice(0, 200);
  if (!ids.length) return { error: 'Select at least one row first.' };
  let n = 0;
  if (what === 'delete') {
    if (m.key === 'customers') { const { data, error } = await c.rpc('delete_customers', { p_ids: ids }); if (error) return { error: errorText(error) }; n = data || 0; }
    else {
      const file = m.fields.find((f) => f.t === 'file')?.k;
      const { data, error } = await c.from(m.table).delete().in('id', ids).select(file ? 'id,' + file : 'id');
      if (error) return { error: errorText(error) };
      const rows = (data || []) as unknown as Record<string, string>[]; n = rows.length;
      const paths = file ? rows.map((r) => r[file]).filter(Boolean) : [];
      if (paths.length) await c.storage.from('files').remove(paths);
    }
  } else if (what === 'status') {
    const s = str(fd, '_status');
    if (!bulkStatuses(m).includes(s)) return { error: 'Choose a status first.' };
    const { data, error } = await c.from(m.table).update({ status: s }).in('id', ids).select('id');
    if (error) return { error: errorText(error) };
    n = data?.length || 0;
  } else return { error: 'Choose an action.' };
  revalidatePath('/admin', 'layout'); revalidatePath('/portal', 'layout');
  if (PUBLIC.includes(m.table)) { updateTag('content'); revalidatePath('/', 'layout'); }
  if (fd.get('_back')) redirect(`/admin/m/${m.key}?done=deleted`);
  return n ? { ok: `${n} ${n === 1 ? 'record' : 'records'} ${what === 'delete' ? 'deleted' : 'updated'}.` } : { error: 'Nothing changed. You may not have permission, or resident records are locked.' };
}
/* Website pages, testimonials and messages use the same bulk bar */
export async function bulkContent(_: State, fd: FormData): Promise<State> {
  await need('admin');
  const t = ({ pages: ['pages', 'slug'], testimonials: ['testimonials', 'id'], messages: ['messages', 'customer_id'] } as Record<string, [string, string]>)[str(fd, '_mod')], ids = fd.getAll('ids').map(String).slice(0, 200), what = str(fd, '_do'), c = await sb();
  if (!t) return { error: 'Not allowed.' }; if (!ids.length) return { error: 'Select at least one row first.' };
  const pub = str(fd, '_status');
  if (what === 'status' && (t[0] === 'messages' || !['Live', 'Hidden'].includes(pub))) return { error: 'Choose a status first.' };
  const { data, error } = what === 'delete' ? await c.from(t[0]).delete().in(t[1], ids).select(t[1]) : await c.from(t[0]).update({ published: pub === 'Live' }).in(t[1], ids).select(t[1]);
  if (error) return { error: errorText(error) };
  updateTag('content'); revalidatePath('/', 'layout');
  return { ok: `${data?.length || 0} ${what === 'delete' ? 'deleted' : 'updated'}.` };
}
export async function clock(_: State, fd: FormData): Promise<State> {
  await need('staff'); const { error } = await (await sb()).rpc('clock', { p_shift: str(fd, 'id') });
  revalidatePath('/admin', 'layout'); return error ? { error: errorText(error) } : { ok: 'Time saved.' };
}
export async function setPhi(_: State, fd: FormData): Promise<State> {
  await need('super_admin'); const on = str(fd, 'on') === '1';
  if (on && !['baa', 'addon', 'host'].every((k) => fd.get(k) === 'on')) return { error: 'Please confirm all three points first.' };
  const { error } = await (await sb()).rpc('set_phi', { p_on: on });
  revalidatePath('/admin', 'layout'); return error ? { error: errorText(error) } : { ok: on ? 'Resident records are on.' : 'Resident records are locked.' };
}
export async function apply(_: State, fd: FormData): Promise<State> {
  const thanks = { ok: 'Thank you. We have your application and will be in touch.' };
  if (str(fd, 'company')) return thanks; if (!fd.get('consent')) return { error: 'Please tick the box so we can contact you.' };
  const { error } = await (await sb()).rpc('submit_application', { p_name: str(fd, 'name'), p_email: str(fd, 'email'), p_phone: str(fd, 'phone'), p_position: str(fd, 'position'), p_about: str(fd, 'about', 3000) });
  return error ? { error: error.code === 'P0001' ? error.message : 'Sorry, that did not send. Please call us instead.' } : thanks;
}
export async function refer(_: State, fd: FormData): Promise<State> {
  const thanks = { ok: 'Thank you. We have your referral and will call you soon.' };
  if (str(fd, 'company')) return thanks; if (!fd.get('consent')) return { error: 'Please tick the box so we can contact you.' };
  const { error } = await (await sb()).rpc('submit_referral', { p_name: str(fd, 'name'), p_email: str(fd, 'email'), p_phone: str(fd, 'phone'), p_organization: str(fd, 'organization'), p_service: str(fd, 'service'), p_message: str(fd, 'message', 3000) });
  return error ? { error: error.code === 'P0001' ? error.message : 'Sorry, that did not send. Please call us instead.' } : thanks;
}
export async function review(_: State, fd: FormData): Promise<State> {
  await need(); if (!fd.get('ok')) return { error: 'Please tick the box so we may share it.' };
  const { error } = await (await sb()).rpc('submit_review', { p_relation: str(fd, 'relation', 120), p_quote: str(fd, 'quote', 1500) });
  revalidatePath('/admin', 'layout'); return error ? { error: errorText(error) } : { ok: 'Thank you. Our team will read your review before it goes on the website.' };
}
export async function timeOff(_: State, fd: FormData): Promise<State> {
  await need('staff'); const { error } = await (await sb()).rpc('request_time_off', { p_kind: str(fd, 'kind'), p_from: str(fd, 'from') || null, p_to: str(fd, 'to') || null, p_reason: str(fd, 'reason', 500) });
  revalidatePath('/admin', 'layout'); return error ? { error: errorText(error) } : { ok: 'Request sent.' };
}
