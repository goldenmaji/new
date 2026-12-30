import { modules, MODS } from './modules';
import type { Role } from './types';
/* The whole admin menu in one place: a few everyday pages, then nine work areas */
export type Link = { href: string; label: string; icon: string; n?: number; add?: string };
export type Area = { key: string; title: string; icon: string; items: Link[] };
const rank: Record<Role, number> = { customer: 0, staff: 1, admin: 2, super_admin: 3 };
type Raw = string | [string, string, string, Role];
const PINNED: Raw[] = [['/admin', 'Dashboard', 'grid', 'staff'], 'tasks', ['/admin/messages', 'Messages', 'msg', 'staff'], ['/admin/schedule', 'Week schedule', 'week', 'staff'], ['/admin/my-shifts', 'My shifts', 'clock', 'staff']];
const AREAS: [string, string, string, Raw[]][] = [
  ['families', 'Families', 'customers', ['requests', 'visits', 'customers', 'partners']],
  ['residents', 'Residents', 'residents', ['residents', 'care-plans', 'daily-notes', 'appointments', 'vitals', 'resident-files']],
  ['medication', 'Medication', 'medications', ['medications', 'med-record', 'med-disposals']],
  ['homes', 'Homes', 'homes', ['homes', 'beds', 'activities', 'visitors', 'maintenance', 'supplies', 'vehicles']],
  ['team', 'Team', 'staff', ['staff', 'shifts', 'time-off', 'credentials', 'mileage', 'announcements', 'jobs', 'applicants']],
  ['safety', 'Safety checks', 'shield', ['incidents', 'drills', 'complaints', 'documents']],
  ['billing', 'Billing and reports', 'invoices', ['invoices', 'payments', 'authorizations', 'expenses', ['/admin/reports', 'Reports', 'chart', 'admin']]],
  ['website', 'Website', 'file', [['/admin/pages', 'Pages and blog', 'file', 'admin'], 'slides', 'faqs', ['/admin/testimonials', 'Testimonials', 'quote', 'admin'], 'team-profiles']],
  ['settings', 'Settings', 'gear', [['/admin/settings', 'Business and profile', 'gear', 'staff'], ['/admin/team', 'Team access', 'lock', 'super_admin'], ['/admin/privacy', 'Resident privacy', 'shield', 'super_admin'], ['/admin/activity', 'Activity log', 'log', 'admin']]],
];
export function adminNav(role: Role, counts: Record<string, number>, phi: boolean): { pinned: Link[]; areas: Area[] } {
  const ok = (r: Role) => rank[role] >= rank[r];
  const one = (r: Raw): Link | null => {
    if (typeof r !== 'string') return ok(r[3]) ? { href: r[0], label: r[1], icon: r[2], n: r[0].endsWith('/messages') ? counts.messages : undefined } : null;
    const m = MODS[r]; if (!m || !ok(m.read)) return null;
    return { href: '/admin/m/' + m.key, label: m.title, icon: m.key, n: counts[m.key], add: ok(m.write) && m.key !== 'customers' && (!m.phi || phi) ? 'Add ' + m.one : undefined };
  };
  const list = (a: Raw[]) => a.map(one).filter((x): x is Link => !!x);
  return { pinned: list(PINNED), areas: AREAS.map(([key, title, icon, items]) => ({ key, title, icon, items: list(items) })).filter((a) => a.items.length) };
}
/* Every section must have a place in the menu */
const placed = new Set([...PINNED, ...AREAS.flatMap((a) => a[3])].filter((x) => typeof x === 'string'));
export const unplaced = modules.filter((m) => !placed.has(m.key)).map((m) => m.key);
export const PEOPLE = ['residents', 'staff', 'customers', 'requests', 'applicants', 'team-profiles'];
export const QUICK = ['requests', 'residents', 'daily-notes', 'incidents', 'shifts', 'tasks', 'staff', 'invoices'];
