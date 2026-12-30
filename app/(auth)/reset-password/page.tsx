import Link from 'next/link';
import { newPassword } from '@/app/actions';
import { Form } from '@/components/form';
import { need } from '@/lib/server';
export const metadata = { title: 'New password' };
export default async function Page() { await need(); return <><h1>Choose a new password</h1><Form action={newPassword} button="Save password"><label>New password<input name="password" type="password" required minLength={10} autoComplete="new-password" /></label></Form><p><Link href="/portal">Go to my account</Link></p></>; }
