import { Footer, Header } from '@/components/site';
export const revalidate = 60;
export default function Layout({ children }: { children: React.ReactNode }) {
  return <><a className="skip" href="#main">Skip to content</a><div className="pub"><Header /><main id="main">{children}</main><Footer /></div></>;
}
