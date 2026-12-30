import Link from 'next/link';
import { forgot } from '@/app/actions';
import { Form } from '@/components/form';
export const metadata = { title: 'Reset password' };
export default function Page() { return <><h1>Reset your password</h1><Form action={forgot} button="Email me a link"><label>Email<input name="email" type="email" required autoComplete="email" /></label></Form><p><Link href="/login">Back to sign in</Link></p></>; }
