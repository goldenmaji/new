import type { MetadataRoute } from 'next';
import { SITE } from '@/lib/config';
import { getCards } from '@/lib/data';
export const revalidate = 60;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [...['', '/our-services', '/areas-we-serve', '/blogs', '/contact-us', '/careers', '/refer'].map((u) => ({ url: SITE + u })), ...(await getCards()).map((p) => ({ url: `${SITE}/${p.slug}`, lastModified: p.updated_at }))];
}
