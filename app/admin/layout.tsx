import type { Metadata } from 'next';
import Link from 'next/link';
import { Shell } from '@/components/dash';
import type { Item } from '@/components/dash-client';
import { can, need, sb } from '@/lib/server';
export const metadata: Metadata = { title: 'Admin', robots: { index: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const p = await need('staff'); const c = await sb();
  const o = { count: 'exact' as const, head: true };
  const [r, v, m] = await Promise.all([c.from('care_requests').select('id', o).eq('status', 'new'), c.from('visits').select('id', o).eq('status', 'requested'), c.from('messages').select('id', o).eq('from_staff', false).is('read_at', null)]);
  const items: Item[] = [{ href: '/admin', label: 'Dashboard', icon: 'grid' }, { href: '/admin/requests', label: 'Care requests', icon: 'inbox', n: r.count || 0 }, { href: '/admin/customers', label: 'Customers', icon: 'users' }, { href: '/admin/visits', label: 'Visits', icon: 'cal', n: v.count || 0 }, { href: '/admin/messages', label: 'Messages', icon: 'msg', n: m.count || 0 }];
  if (can(p, 'admin')) items.push({ href: '/admin/pages', label: 'Pages and blog', icon: 'file' }, { href: '/admin/testimonials', label: 'Testimonials', icon: 'quote' });
  if (can(p, 'super_admin')) items.push({ href: '/admin/team', label: 'Team access', icon: 'shield' });
  items.push({ href: '/admin/settings', label: 'Settings', icon: 'gear' });
  return <Shell items={items} promo={<><span>{r.count ? `${r.count} new care ${r.count === 1 ? 'request needs' : 'requests need'} a reply.` : 'All care requests have been answered.'}</span><Link className="btn white small" href="/admin/requests">Open requests</Link></>}>{children}</Shell>;
}
