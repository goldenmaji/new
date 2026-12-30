import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CalendarDays, ClipboardList, MessageSquare } from 'lucide-react';
export const metadata: Metadata = { robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (<main className="au"><section className="au-l"><Image src="/media/golden-care-nc3.webp" alt="A resident and a caregiver embracing in the living room" fill priority sizes="55vw" /><div><p className="au-h">Stay close to the people you love</p><ul><li><ClipboardList size={21} />Follow your care request from first call to move-in</li><li><CalendarDays size={21} />Book tours, calls and family meetings</li><li><MessageSquare size={21} />Message the care team directly</li></ul></div></section>
    <section className="au-r"><Link className="back" href="/"><ArrowLeft size={18} />Back to website</Link><div className="au-in"><Link href="/"><Image src="/brand/logo.webp" alt="Golden Care NC LLC home" width={834} height={307} style={{ width: 172, height: 'auto' }} priority /></Link>{children}</div></section></main>);
}
