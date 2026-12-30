import type { Metadata } from 'next';
import { Shell } from '@/components/dash';
import { boot, need } from '@/lib/server';
export const metadata: Metadata = { title: 'My account', robots: { index: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const p = await need(), b = await boot();
  return <Shell p={p} unread={b!.counts.messages} pinned={[{ href: '/portal', label: 'Overview', icon: 'grid' }, { href: '/portal/requests', label: 'Care requests', icon: 'inbox' }, { href: '/portal/visits', label: 'Visits', icon: 'cal' }, { href: '/portal/messages', label: 'Messages', icon: 'msg', n: b!.counts.messages }, { href: '/portal/care', label: 'Care updates', icon: 'daily-notes' }, { href: '/portal/activities', label: 'Activities', icon: 'activities' }, { href: '/portal/billing', label: 'Billing', icon: 'invoices' }, { href: '/portal/documents', label: 'Documents', icon: 'documents' }, { href: '/portal/review', label: 'Leave a review', icon: 'star' }, { href: '/portal/profile', label: 'My details', icon: 'user' }]}>{children}</Shell>;
}
