import { Chat } from '@/components/chat';
import { Top } from '@/components/dash';
import { after } from 'next/server';
import { need, sb, uid } from '@/lib/server';
import type { Msg } from '@/lib/types';
export default async function Page() {
  const id = await uid(), c = await sb(), [p, { data }] = await Promise.all([need(), c.from('messages').select('*').eq('customer_id', id).order('created_at', { ascending: false }).limit(200)]);
  after(async () => { await c.rpc('mark_read', { p_customer: id }); });
  return <><Top title="Messages" p={p} /><section className="p"><div className="p-h"><h2>Golden Care team</h2></div><Chat msgs={((data || []) as Msg[]).reverse()} /></section></>;
}
