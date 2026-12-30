import type { Metadata } from 'next';
import { Shell } from '@/components/dash';
import { adminNav, QUICK } from '@/lib/nav';
import { boot, need } from '@/lib/server';
export const metadata: Metadata = { title: 'Admin', robots: { index: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const p = await need('staff'), b = (await boot())!, nav = adminNav(p.role, b.counts, b.phi), all = [...nav.pinned, ...nav.areas.flatMap((a) => a.items)];
  return <Shell p={p} unread={b.counts.messages} pinned={nav.pinned} areas={nav.areas} quick={QUICK.map((k) => all.find((x) => x.href === '/admin/m/' + k && x.add)).filter((x) => !!x)}>{children}</Shell>;
}
