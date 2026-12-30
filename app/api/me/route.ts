import { me } from '@/lib/server';
export const dynamic = 'force-dynamic';
/* Name and role of the signed-in person, for the website header. Public pages stay cached and hold no personal details. */
export async function GET() {
  const p = await me().catch(() => undefined);
  return Response.json(p ? { name: p.full_name.trim() || p.email.split('@')[0], role: p.role } : null, { status: p === undefined ? 503 : 200, headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } });
}
