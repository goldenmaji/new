import type { Card } from './data';
import { places, REGIONS } from './places';
export type Group = { title: string; links: { href: string; label: string }[] };
const SETS: [string, string[]][] = [
  ['Living with us', ['group-home-services', '24-hour-supervision-support-services', 'assisted-living-services', 'respite-care-services', 'meal-services', 'housekeeping-services']],
  ['Daily support', ['personal-care-services', 'medication-management-services', 'health-monitoring-services', 'life-skills-training-services', 'behavioral-support-services']],
  ['Disability care', ['disability-care-services', 'developmental-disability-care', 'intellectual-disability-care', 'physical-disability-support-services', 'cerebral-palsy-care-services']],
  ['Memory and comfort', ['dementia-care-services', 'alzheimers-care-services', 'hospice-care-services']],
];
export function serviceGroups(services: Card[]): Group[] {
  const by = new Map(services.map((s) => [s.slug, s])), used = new Set(SETS.flatMap((x) => x[1]));
  return SETS.map(([title, slugs], i) => ({ title, links: [...slugs.map((s) => by.get(s)).filter((s): s is Card => !!s), ...(i === 1 ? services.filter((s) => !used.has(s.slug)) : [])].map((s) => ({ href: '/' + s.slug, label: s.title.replace(/ Services$/, '').replace(/^Meal$/, 'Meals').replace(/^Group Home$/, 'Group homes') })) })).filter((g) => g.links.length);
}
export function areaGroups(areas: Card[]): Group[] {
  const all = places(areas);
  return REGIONS.map((title) => ({ title, links: all.filter((p) => p.region === title).map((p) => ({ href: '/locations/' + p.slug, label: p.name })) })).filter((g) => g.links.length);
}
