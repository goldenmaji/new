import type { Card } from './data';
import { place } from './format';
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
  const pick = (f: (p: string) => boolean) => { const seen = new Map<string, string>(); for (const a of areas) { const p = place(a.slug); if (p && f(p) && !seen.has(p)) seen.set(p, a.slug.startsWith('group-home') ? '/' + a.slug : '/areas-we-serve#' + p.toLowerCase().replace(/[^a-z]+/g, '-')); } return [...seen].map(([label, href]) => ({ label, href })).sort((a, b) => a.label.localeCompare(b.label)); };
  const tri = /^(Wake|Durham|Orange|Chatham|Johnston|Harnett) County$/, county = (p: string) => p.endsWith('County');
  return [{ title: 'Towns and cities', links: pick((p) => !county(p) && !p.includes('&')) }, { title: 'Triangle counties', links: pick((p) => tri.test(p)) }, { title: 'Eastern counties', links: pick((p) => county(p) && !tri.test(p)) }];
}
