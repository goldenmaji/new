'use server';
import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { SITE } from '@/lib/config';
import { fromNC } from '@/lib/format';
import { can, me, need, sb } from '@/lib/server';
import type { Role } from '@/lib/types';

export type State = { ok?: string; error?: string } | null;
const s = (f: FormData, k: string, max = 4000) => String(f.get(k) ?? '').trim().slice(0, max);
const bad = (e: { message: string } | null | undefined): State => (e ? { error: e.message } : null);

/* ---- Accounts ---- */
export async function signIn(_: State, f: FormData): Promise<State> {
  const { error } = await (await sb()).auth.signInWithPassword({ email: s(f, 'email', 200), password: String(f.get('password') || '') });
  if (error) return { error: /confirm/i.test(error.message) ? 'Please confirm your email first. Check your inbox for the link.' : 'That email and password do not match.' };
  const next = s(f, 'next', 200);
  const p = await me();
  redirect(/^\/(admin|portal)(\/|$)/.test(next) ? next : can(p, 'staff') ? '/admin' : '/portal');
}
export async function signUp(_: State, f: FormData): Promise<State> {
  const password = String(f.get('password') || '');
  if (password.length < 10) return { error: 'Please use at least 10 characters for your password.' };
  if (!s(f, 'full_name')) return { error: 'Please enter your name.' };
  const { data, error } = await (await sb()).auth.signUp({ email: s(f, 'email', 200), password, options: { data: { full_name: s(f, 'full_name', 120), phone: s(f, 'phone', 40) }, emailRedirectTo: SITE + '/auth/callback' } });
  if (error) return { error: error.message };
  if (data.session) redirect('/portal');
  return { ok: 'Almost done. Open the confirmation link we just emailed you, then sign in.' };
}
export async function forgot(_: State, f: FormData): Promise<State> {
  await (await sb()).auth.resetPasswordForEmail(s(f, 'email', 200), { redirectTo: SITE + '/auth/callback?next=/reset-password' });
  return { ok: 'If that email has an account, a reset link is on its way.' };
}
export async function newPassword(_: State, f: FormData): Promise<State> {
  await need();
  const password = String(f.get('password') || '');
  if (password.length < 10) return { error: 'Please use at least 10 characters.' };
  return bad((await (await sb()).auth.updateUser({ password })).error) || { ok: 'Your password has been changed.' };
}
export async function signOut() { await (await sb()).auth.signOut(); redirect('/login'); }

/* ---- Public enquiry form ---- */
export async function sendRequest(_: State, f: FormData): Promise<State> {
  const thanks = { ok: 'Thank you. We have your request and will contact you soon.' };
  if (s(f, 'company')) return thanks; // hidden field, only bots fill it
  if (!f.get('consent')) return { error: 'Please tick the box so we can contact you.' };
  const { error } = await (await sb()).rpc('submit_request', { p_name: s(f, 'name'), p_email: s(f, 'email'), p_phone: s(f, 'phone'), p_zip: s(f, 'zip'), p_service: s(f, 'service'), p_message: s(f, 'message', 3000) });
  if (error) return { error: error.code === 'P0001' ? error.message : 'Sorry, that did not send. Please call us instead.' };
  revalidatePath('/portal', 'layout');
  return thanks;
}

/* ---- Customer portal ---- */
export async function saveProfile(_: State, f: FormData): Promise<State> {
  const p = await need();
  const { error } = await (await sb()).from('profiles').update({ full_name: s(f, 'full_name', 120), phone: s(f, 'phone', 40), zip: s(f, 'zip', 12) }).eq('id', p.id);
  revalidatePath('/', 'layout');
  return bad(error) || { ok: 'Saved.' };
}
export async function bookVisit(_: State, f: FormData): Promise<State> {
  const p = await need();
  const starts_at = fromNC(s(f, 'starts_at'));
  if (!starts_at || +new Date(starts_at) < Date.now()) return { error: 'Please choose a date and time in the future.' };
  const staff = can(p, 'staff') && s(f, 'customer_id');
  const { error } = await (await sb()).from('visits').insert({ customer_id: staff || p.id, kind: s(f, 'kind', 40), starts_at, status: staff ? 'confirmed' : 'requested', note: s(f, 'note', 1000) });
  revalidatePath('/portal', 'layout'); revalidatePath('/admin', 'layout');
  return bad(error) || { ok: staff ? 'Visit booked.' : 'Request sent. We will confirm the time with you.' };
}
export async function cancelVisit(f: FormData) { await need(); await (await sb()).rpc('cancel_visit', { p_id: s(f, 'id') }); revalidatePath('/portal', 'layout'); }
export async function cancelRequest(f: FormData) { await need(); await (await sb()).rpc('cancel_request', { p_id: s(f, 'id') }); revalidatePath('/portal', 'layout'); }
export async function sendMessage(_: State, f: FormData): Promise<State> {
  const p = await need();
  const body = s(f, 'body');
  if (!body) return { error: 'Write a message first.' };
  const to = s(f, 'customer_id');
  const from_staff = !!to && can(p, 'staff');
  const { error } = await (await sb()).from('messages').insert({ customer_id: from_staff ? to : p.id, sender_id: p.id, from_staff, body });
  revalidatePath('/portal', 'layout'); revalidatePath('/admin', 'layout');
  return bad(error) || { ok: 'Sent.' };
}

/* ---- Staff ---- */
export async function setRequestStatus(_: State, f: FormData): Promise<State> {
  await need('staff');
  const { error } = await (await sb()).from('care_requests').update({ status: s(f, 'status'), updated_at: new Date().toISOString() }).eq('id', s(f, 'id'));
  revalidatePath('/admin', 'layout');
  return bad(error) || { ok: 'Status updated.' };
}
export async function addNote(_: State, f: FormData): Promise<State> {
  const p = await need('staff');
  const body = s(f, 'body');
  if (!body) return { error: 'Write a note first.' };
  const { error } = await (await sb()).from('request_notes').insert({ request_id: s(f, 'id'), author_id: p.id, body });
  revalidatePath('/admin', 'layout');
  return bad(error) || { ok: 'Note added.' };
}
export async function setVisitStatus(f: FormData) {
  await need('staff');
  await (await sb()).from('visits').update({ status: s(f, 'status') }).eq('id', s(f, 'id'));
  revalidatePath('/admin', 'layout');
}

/* ---- Website content (admin) ---- */
export async function savePage(_: State, f: FormData): Promise<State> {
  await need('admin');
  const c = await sb();
  const isNew = s(f, 'new') === '1';
  const slug = (s(f, 'slug', 120) || s(f, 'title', 120)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (!slug || !s(f, 'title')) return { error: 'Please add a title.' };
  if (/^(admin|portal|login|signup|auth|blogs|our-services|contact-us|areas-we-serve|forgot-password|reset-password|media|brand)$/.test(slug)) return { error: 'That address is used by the site. Choose another.' };
  let image = s(f, 'image', 400) || null;
  if (image && !/^(\/|https:\/\/obscyprtnbvlzmafedjt\.supabase\.co\/)/.test(image)) return { error: 'Please upload the photo instead of linking to another site.' };
  const file = f.get('file');
  if (file instanceof File && file.size) {
    const ext = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[file.type];
    if (!ext || file.size > 5e6) return { error: 'Photos must be JPG, PNG or WebP and under 5 MB.' };
    const path = `${slug}-${Date.now()}.${ext}`;
    const up = await c.storage.from('media').upload(path, file, { contentType: file.type });
    if (up.error) return { error: up.error.message };
    image = c.storage.from('media').getPublicUrl(path).data.publicUrl;
  }
  const row = { kind: s(f, 'kind'), title: s(f, 'title', 200), meta_title: s(f, 'meta_title', 200), meta_description: s(f, 'meta_description', 400), excerpt: s(f, 'excerpt', 400), html: s(f, 'html', 200000), image, published: f.get('published') === 'on', updated_at: new Date().toISOString() };
  const { error } = isNew ? await c.from('pages').insert({ slug, ...row }) : await c.from('pages').update(row).eq('slug', slug);
  if (error) return { error: error.code === '23505' ? 'A page with that address already exists.' : error.message };
  updateTag('content'); revalidatePath('/', 'layout');
  if (isNew) redirect('/admin/pages/' + slug);
  return { ok: 'Saved. The website is updated.' };
}
export async function deletePage(f: FormData) {
  await need('admin');
  await (await sb()).from('pages').delete().eq('slug', s(f, 'slug'));
  updateTag('content'); revalidatePath('/', 'layout'); redirect('/admin/pages');
}
export async function saveQuote(_: State, f: FormData): Promise<State> {
  await need('admin');
  const c = await sb(), id = s(f, 'id');
  const row = { name: s(f, 'name', 120), relation: s(f, 'relation', 120), quote: s(f, 'quote', 1500), published: f.get('published') === 'on' };
  if (!row.name || !row.quote) return { error: 'A name and a quote are needed.' };
  const { error } = id ? await c.from('testimonials').update(row).eq('id', id) : await c.from('testimonials').insert(row);
  updateTag('content'); revalidatePath('/', 'layout');
  return bad(error) || { ok: 'Saved.' };
}
export async function deleteQuote(f: FormData) { await need('admin'); await (await sb()).from('testimonials').delete().eq('id', s(f, 'id')); updateTag('content'); revalidatePath('/', 'layout'); }
export async function saveSettings(_: State, f: FormData): Promise<State> {
  await need('admin');
  const row = Object.fromEntries(['phone', 'phone2', 'phone3', 'email', 'address', 'hours', 'announcement'].map((k) => [k, s(f, k, 300)]));
  if (!row.phone || !row.email || !row.address) return { error: 'Main phone, email and address are needed.' };
  const { error } = await (await sb()).from('site_settings').update(row).eq('id', true);
  updateTag('content'); revalidatePath('/', 'layout');
  return bad(error) || { ok: 'Saved. The website is updated.' };
}

/* ---- Super admin ---- */
export async function setRole(_: State, f: FormData): Promise<State> {
  await need('super_admin');
  const { error } = await (await sb()).rpc('set_role', { p_user: s(f, 'id'), p_role: s(f, 'role') as Role });
  revalidatePath('/admin', 'layout');
  return bad(error) || { ok: 'Role updated.' };
}
