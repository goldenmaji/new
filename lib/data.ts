import { createClient } from '@supabase/supabase-js';
import { cache } from 'react';
import { SB_KEY, SB_URL, TZ } from './config';
import { FAQ } from './faq';
import type { Page, Quote, Settings } from './types';

/* Visitor-level reads, cached for a minute so dashboard edits appear quickly. */
const db = createClient(SB_URL, SB_KEY, {
  auth: { persistSession: false },
  global: { fetch: (u, o) => fetch(u, { ...o, next: { revalidate: 60, tags: ['content'] } } as RequestInit) },
});
export type Card = Pick<Page, 'slug' | 'kind' | 'title' | 'excerpt' | 'image' | 'published_at' | 'updated_at'>;

export const getCards = cache(async (): Promise<Card[]> => {
  const { data, error } = await db.from('pages').select('slug,kind,title,excerpt,image,published_at,updated_at').eq('published', true).order('sort').order('published_at', { ascending: false });
  if (error) throw new Error(error.message);
  return data as Card[];
});
export const byKind = async (k: Page['kind']) => (await getCards()).filter((p) => p.kind === k);
export const getPage = cache(async (slug: string): Promise<Page | null> => {
  const { data, error } = await db.from('pages').select('*').eq('slug', slug).eq('published', true).maybeSingle();
  if (error) throw new Error(error.message);
  return data as Page | null;
});
export const getSettings = cache(async (): Promise<Settings> => {
  const { data, error } = await db.from('site_settings').select('*').single();
  if (error) throw new Error(error.message);
  return data as Settings;
});
export const getQuotes = cache(async (): Promise<Quote[]> => {
  const { data } = await db.from('testimonials').select('*').eq('published', true).order('created_at');
  return (data || []) as Quote[];
});

/* Managed in the dashboard. Until something is switched on there, the standard content below is used. */
export type Slide = { title: string; text: string; image: string | null; alt: string; button: string; link: string };
export const getSlides = cache(async (): Promise<Slide[]> => {
  const { data } = await db.from('hero_slides').select('title,text,image,alt,button,link').eq('published', true).order('sort').limit(8);
  return data?.length ? (data as Slide[]).map((x, i) => (x.image ? x : { ...x, image: SLIDES[i % SLIDES.length].image })) : SLIDES;
});
export const getFaqs = cache(async (): Promise<[string, string][]> => {
  const { data } = await db.from('faqs').select('question,answer').eq('published', true).order('sort').limit(30);
  return data?.length ? data.map((x) => [x.question, x.answer]) : FAQ;
});
export const getTeam = cache(async () => ((await db.from('team_profiles').select('id,name,role,bio,image').eq('published', true).order('sort')).data || []) as { id: string; name: string; role: string; bio: string; image: string | null }[]);
export const getJobs = cache(async () => {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: TZ });
  return (((await db.from('jobs').select('*').eq('published', true).order('created_at', { ascending: false })).data || []) as { id: string; title: string; kind: string; location: string; pay: string; summary: string; duties: string; needs: string; closes_on: string | null; created_at: string }[]).filter((j) => !j.closes_on || j.closes_on >= today);
});
const SLIDES: Slide[] = [
  { title: 'Group home services in North Carolina', text: 'A safe, structured home for people with intellectual and developmental disabilities, mental health support needs and daily living challenges.', image: '/media/golden-care-nc.webp', alt: 'Two women smiling and hugging in a bright activity room', button: 'Schedule a care assessment', link: '/contact-us' },
  { title: 'Someone is here, day and night', text: 'Residents have 24-hour supervision and steady help with the routines that make a day go well.', image: '/media/golden-care-nc3.webp', alt: 'A resident and a caregiver embracing in the living room', button: 'See 24-hour support', link: '/24-hour-supervision-support-services' },
  { title: 'Skills that build independence', text: 'Cooking, routines, money and communication, practiced one small step at a time.', image: '/media/assisted-living-in-wayne-county-nc.webp', alt: 'A young man and a caregiver planting flowers together', button: 'Explore life skills', link: '/life-skills-training-services' },
  { title: 'Company, laughter and community', text: 'Games, outings and shared meals help residents make friends and feel at home.', image: '/media/group-home-services-in-chapel-hill-nc.webp', alt: 'Residents and staff doing a puzzle around a table', button: 'About our home', link: '/about-us' },
  { title: 'A short break for family caregivers', text: 'Respite care gives you time to rest while your loved one stays somewhere safe.', image: '/media/respite-care-in-pitt-county-nc.webp', alt: 'A caregiver holding hands with an older woman on a sofa', button: 'Learn about respite', link: '/respite-care-services' },
];
