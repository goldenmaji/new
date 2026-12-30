import { need, sb } from '@/lib/server';
/* Private files: storage rules decide who may open one, and the link lasts a minute. */
export async function GET(req: Request) {
  await need();
  const p = new URL(req.url).searchParams.get('p') || '';
  if (!/^(phi|office)\/[a-z-]+\/[0-9a-f-]{36}\.[a-z]{3,4}$/.test(p)) return new Response('Not found', { status: 404 });
  const { data } = await (await sb()).storage.from('files').createSignedUrl(p, 60);
  return data ? new Response(null, { status: 302, headers: { Location: data.signedUrl, 'Cache-Control': 'no-store' } }) : new Response('Not found', { status: 404 });
}
