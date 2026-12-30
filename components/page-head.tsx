import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, House } from 'lucide-react';
export function PageHead({ title, text, crumbs = [], image, children }: { title: string; text?: string; crumbs?: [string, string][]; image?: string | null; children?: React.ReactNode }) {
  return (<header className="ph full">{image && <Image src={image} alt="" fill priority sizes="100vw" />}<div className="ph-in">
    <nav className="bc" aria-label="Breadcrumb"><ol><li><Link href="/"><House size={15} />Home</Link></li>{crumbs.map(([h, t]) => <li key={h}><ChevronRight size={14} aria-hidden="true" /><Link href={h}>{t}</Link></li>)}<li aria-current="page"><ChevronRight size={14} aria-hidden="true" /><span>{title}</span></li></ol></nav>
    <h1>{title}</h1>{text && <p>{text}</p>}{children}</div></header>);
}
