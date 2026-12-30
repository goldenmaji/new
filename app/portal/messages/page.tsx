import { Chat } from '@/components/chat';
import { Top } from '@/components/dash';
import { need, sb } from '@/lib/server';
import type { Msg } from '@/lib/types';
export default async function Page() {
  const p = await need(); const c = await sb();
  const { data } = await c.from('messages').select('*').eq('customer_id', p.id).order('created_at', { ascending: false }).limit(200);
  await c.rpc('mark_read', { p_customer: p.id });
  return <><Top title="Messages" p={p} /><section className="p"><div className="p-h"><h2>Golden Care team</h2></div><Chat msgs={((data || []) as Msg[]).reverse()} /></section></>;
}
