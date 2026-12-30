import { Top } from '@/components/dash';
import { ProfileForms } from '@/components/profile-form';
import { need } from '@/lib/server';
export default async function Page() { const p = await need(); return <><Top title="My details" p={p} /><ProfileForms p={p} /></>; }
