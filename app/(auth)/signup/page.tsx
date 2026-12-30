import Link from 'next/link';
import { signUp } from '@/app/actions';
import { Form } from '@/components/form';
import { Password } from '@/components/password';
export const metadata = { title: 'Create account' };
export default function Page() {
  return <><h1>Create a family account</h1><p className="muted">Follow your care request, book visits and message our team.</p>
    <Form action={signUp} button="Create account"><label>Full name<input name="full_name" required maxLength={120} autoComplete="name" /></label><label>Phone<input name="phone" type="tel" maxLength={40} autoComplete="tel" /></label><label>Email<input name="email" type="email" required autoComplete="email" /></label><Password auto="new-password" min={10} hint="At least 10 characters" /></Form>
    <p className="alt">Already have one? <Link href="/login">Sign in</Link></p></>;
}
