import type { Metadata } from 'next';
import Link from 'next/link';
import { Shell } from '@/components/dash';
import type { Item } from '@/components/dash-client';
import { modules } from '@/lib/modules';
import { can, need, sb } from '@/lib/server';
export const metadata: Metadata = { title: 'Admin', robots: { index: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const p = await need('staff'); const c = await sb();
  const o = { count: 'exact' as const, head: true };
  const [r, v, m, t, off] = await Promise.all([c.from('care_requests').select('id', o).eq('status', 'new'), c.from('visits').select('id', o).eq('status', 'requested'), c.from('messages').select('id', o).eq('from_staff', false).is('read_at', null), can(p, 'admin') ? c.from('applicants').select('id', o).eq('status', 'new') : { count: 0 }, c.from('time_off').select('id', o).eq('status', 'requested')]);
  const n: Record<string, number> = { requests: r.count || 0, visits: v.count || 0, applicants: t.count || 0, 'time-off': off.count || 0 };
  const group = (g: string): Item[] => modules.filter((x) => x.group === g && can(p, x.read)).map((x) => ({ href: '/admin/m/' + x.key, label: x.title, icon: x.key as Item['icon'], n: n[x.key], group: g }));
  const items: Item[] = [{ href: '/admin', label: 'Dashboard', icon: 'grid' }, { href: '/admin/my-shifts', label: 'My shifts', icon: 'clock' }, { href: '/admin/schedule', label: 'Week schedule', icon: 'week' },
    ...group('Families'), { href: '/admin/messages', label: 'Messages', icon: 'msg', n: m.count || 0, group: 'Families' }, ...group('Resident care'), ...group('Homes and team'), ...group('Daily operations'), ...group('Billing')];
  const g = 'Website and settings';
  if (can(p, 'admin')) items.push(...group(g), { href: '/admin/reports', label: 'Reports', icon: 'chart', group: g }, { href: '/admin/pages', label: 'Pages and blog', icon: 'file', group: g }, { href: '/admin/testimonials', label: 'Testimonials', icon: 'quote', group: g }, { href: '/admin/activity', label: 'Activity log', icon: 'log', group: g });
  if (can(p, 'super_admin')) items.push({ href: '/admin/team', label: 'Team access', icon: 'shield', group: g }, { href: '/admin/privacy', label: 'Resident privacy', icon: 'lock', group: g });
  items.push({ href: '/admin/settings', label: 'Settings', icon: 'gear', group: g });
  return <Shell items={items} promo={<><span>{r.count ? `${r.count} new care ${r.count === 1 ? 'request needs' : 'requests need'} a reply.` : 'All care requests have been answered.'}</span><Link className="btn white small" href="/admin/m/requests">Open requests</Link></>}>{children}</Shell>;
}
