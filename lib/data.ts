import { createClient } from '@supabase/supabase-js';
import { cache } from 'react';
import { SB_KEY, SB_URL } from './config';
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
