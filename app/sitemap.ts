import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/config';
import { byKind, getCards } from '@/lib/data';
import { places } from '@/lib/places';
export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [...['', '/our-services', '/locations', '/blogs', '/contact-us', '/careers', '/refer'].map((u) => ({ url: SITE + u })), ...places(await byKind('location')).map((p) => ({ url: `${SITE}/locations/${p.slug}` })), ...(await getCards()).map((p) => ({ url: `${SITE}/${p.slug}`, lastModified: p.updated_at }))];
}
