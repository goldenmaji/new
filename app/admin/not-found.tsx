import Link from 'next/link';
export default function NotFound() { return <section className="p"><div className="empty"><h2>We can’t find that page</h2><p>It may have been deleted, or your role does not include it.</p><Link className="btn small" href="/admin">Go to the dashboard</Link></div></section>; }
