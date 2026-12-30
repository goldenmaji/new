import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { SB_KEY, SB_URL } from '@/lib/config';

export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const c = createServerClient(SB_URL, SB_KEY, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (all) => {
        all.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        all.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  /* Checks the sign-in token's signature here, without calling Supabase */
  const { data } = await c.auth.getClaims();
  if (!data?.claims && /^\/(admin|portal)/.test(req.nextUrl.pathname)) {
    const u = new URL('/login', req.url);
    u.searchParams.set('next', req.nextUrl.pathname);
    return NextResponse.redirect(u);
  }
  res.headers.set('X-Robots-Tag', 'noindex');
  return res;
}
export const config = { matcher: ['/admin/:path*', '/portal/:path*', '/reset-password'] };
