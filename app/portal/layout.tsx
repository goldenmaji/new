import type { Metadata } from 'next';
import { Shell } from '@/components/dash';
import { getSettings } from '@/lib/data';
import { tel } from '@/lib/format';
import { boot, need } from '@/lib/server';
export const metadata: Metadata = { title: 'My account', robots: { index: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  await need(); const [s, b] = await Promise.all([getSettings(), boot()]);
  return <Shell items={[{ href: '/portal', label: 'Overview', icon: 'grid' }, { href: '/portal/requests', label: 'Care requests', icon: 'inbox' }, { href: '/portal/visits', label: 'Visits', icon: 'cal' }, { href: '/portal/messages', label: 'Messages', icon: 'msg', n: b!.counts.messages }, { href: '/portal/care', label: 'Care updates', icon: 'daily-notes' }, { href: '/portal/activities', label: 'Activities', icon: 'activities' }, { href: '/portal/billing', label: 'Billing', icon: 'invoices' }, { href: '/portal/documents', label: 'Documents', icon: 'documents' }, { href: '/portal/review', label: 'Leave a review', icon: 'star' }, { href: '/portal/profile', label: 'My details', icon: 'user' }]}
    promo={<><span>Need to talk to someone?</span><a className="btn white small" href={tel(s.phone)}>Call {s.phone.replace('+1 ', '')}</a></>}>{children}</Shell>;
}
