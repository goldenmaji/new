import Link from 'next/link';
import { signIn } from '@/app/actions';
import { Form } from '@/components/form';
export const metadata = { title: 'Sign in' };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; expired?: string }> }) {
  const q = await searchParams;
  return <><h1>Sign in</h1>{q.expired && <p className="msg er">That link has expired. Sign in, or ask for a new one.</p>}
    <Form action={signIn} button="Sign in"><input type="hidden" name="next" value={q.next || ''} /><label>Email<input name="email" type="email" required autoComplete="email" /></label><label>Password<input name="password" type="password" required autoComplete="current-password" /></label></Form>
    <p><Link href="/forgot-password">Forgot password?</Link></p><p>New here? <Link href="/signup">Create a family account</Link></p></>;
}
