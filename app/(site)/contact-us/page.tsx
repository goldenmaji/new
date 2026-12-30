import type { Metadata } from 'next';
import { PageHead } from '@/components/page-head';
import { Ask } from '@/components/site';
import { getSettings } from '@/lib/data';
export const metadata: Metadata = { title: 'Contact Us', description: 'Call, email or visit Golden Care NC LLC at 837 Oakwater Drive, Garner, North Carolina 27529.', alternates: { canonical: '/contact-us' } };
export default async function Page() {
  const s = await getSettings();
  return <><PageHead title="Contact us" text="Families, guardians, case managers and referral partners are all welcome to call." image="/media/portrait-of-young-asian-smiling-female-nurse-working-on-laptop-in-priv.webp" /><Ask title="Send us a message" />
    <iframe title="Map to Golden Care NC LLC" loading="lazy" style={{ border: 0, width: '100%', height: 400, borderRadius: 22, marginTop: 18, display: 'block' }} src={'https://www.google.com/maps?output=embed&q=' + encodeURIComponent(s.address)} /></>;
}
