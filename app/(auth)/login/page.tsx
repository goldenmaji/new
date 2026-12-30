import Link from 'next/link';
import { signIn } from '@/app/actions';
import { Form } from '@/components/form';
import { Password } from '@/components/password';
export const metadata = { title: 'Sign in' };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; expired?: string }> }) {
  const q = await searchParams;
  return <><div><h1>Welcome back</h1><p className="muted">Families and staff sign in here.</p></div>{q.expired && <p className="msg er">That link has expired. Sign in, or ask for a new one.</p>}
    <Form action={signIn} button="Sign in"><input type="hidden" name="next" value={q.next || ''} /><label>Email<input name="email" type="email" required autoComplete="email" /></label><Password auto="current-password" /><Link className="forgot" href="/forgot-password">Forgot password?</Link></Form>
    <p className="alt">New to Golden Care? <Link href="/signup">Create a family account</Link></p></>;
}
