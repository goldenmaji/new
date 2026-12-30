import Link from 'next/link';
export default function NotFound() { return <div className="auth"><div className="box stack"><h1>We can’t find that page</h1><p>It may have moved. Our services and contact details are one tap away.</p><div className="row"><Link className="btn" href="/">Home</Link><Link className="btn soft" href="/our-services">Services</Link></div></div></div>; }
