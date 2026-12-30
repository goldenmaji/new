import '@fontsource-variable/urbanist';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { NAME, SITE } from '@/lib/config';
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: `Group Home Services in North Carolina | ${NAME}`, template: `%s | ${NAME}` },
  openGraph: { siteName: NAME, type: 'website', locale: 'en_US', images: ['/media/group-home-services-in-north-carolina.webp'] },
};
export const viewport: Viewport = { themeColor: '#046622' };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
