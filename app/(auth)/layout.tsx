import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
export const metadata: Metadata = { robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <main className="auth"><div className="auth-card"><div className="auth-in"><Link href="/"><Image src="/brand/logo.webp" alt="Golden Care NC LLC home" width={834} height={307} style={{ width: 170 }} priority /></Link>{children}</div><div className="auth-pic"><Image className="fill" src="/media/group-home-services-in-north-carolina.webp" alt="" fill sizes="480px" /></div></div></main>;
}
