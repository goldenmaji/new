import type { Metadata } from 'next';
import { PageHead } from '@/components/page-head';
import { Ask } from '@/components/site';
import { Office } from '@/components/office';
export const metadata: Metadata = { title: 'Contact Us', description: 'Call, email or visit Golden Care NC LLC at 837 Oakwater Drive, Garner, North Carolina 27529.', alternates: { canonical: '/contact-us' } };
export default async function Page() {
  return <><PageHead title="Contact us" text="Families, guardians, case managers and referral partners are all welcome to call." image="/media/portrait-of-young-asian-smiling-female-nurse-working-on-laptop-in-priv.webp" /><Ask title="Send us a message" />
    <Office /></>;
}
