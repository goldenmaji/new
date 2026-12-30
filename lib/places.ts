import type { Card } from './data';
import { place } from './format';
export type Place = { slug: string; name: string; region: string; pages: Card[] };
export const REGIONS = ['Towns and cities', 'Triangle counties', 'Eastern counties'];
const TRIANGLE = /^(Wake|Durham|Orange|Chatham|Johnston|Harnett) County$/;
/* One hub per town or county, built from the area pages. A page about two towns shows in both. */
export function places(areas: Card[]): Place[] {
  const m = new Map<string, Place>();
  for (const a of areas) for (const name of place(a.slug).split(' & ').filter(Boolean)) {
    const p = m.get(name) || { slug: name.toLowerCase().replace(/ /g, '-') + '-nc', name, region: !name.endsWith('County') ? REGIONS[0] : TRIANGLE.test(name) ? REGIONS[1] : REGIONS[2], pages: [] };
    p.pages.push(a); m.set(name, p);
  }
  return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
}
export const serviceName = (t: string) => t.split(/ in /)[0];
