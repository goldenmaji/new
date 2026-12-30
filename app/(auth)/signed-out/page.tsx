import Link from 'next/link';
import { Check } from 'lucide-react';
export const metadata = { title: 'Signed out' };
export default function Page() {
  return <><span className="ico" style={{ width: 64, height: 64 }}><Check size={30} /></span><div><h1>You are signed out</h1><p className="muted">Your account is closed on this device. On a shared computer, close the browser too.</p></div><div className="f"><Link className="btn" href="/login">Sign in again</Link><Link className="btn soft" href="/">Go to the website</Link></div></>;
}
