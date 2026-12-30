import { sendMessage } from '@/app/actions';
import { when } from '@/lib/format';
import type { Msg } from '@/lib/types';
import { Form } from './form';
export function Chat({ msgs, staff, customer }: { msgs: Msg[]; staff?: boolean; customer?: string }) {
  return <><div className="chat" tabIndex={0} aria-label="Conversation" style={{ flexDirection: 'column-reverse' }}>{msgs.length ? [...msgs].reverse().map((m) => <div key={m.id} className={'bub' + (m.from_staff === !!staff ? ' me' : '')}>{m.body}<small>{when(m.created_at)}</small></div>) : <p className="empty">No messages yet. Write the first one below.</p>}</div>
    <Form action={sendMessage} button="Send message" reset>{customer && <input type="hidden" name="customer_id" value={customer} />}<label>Message<textarea name="body" required maxLength={4000} />{!staff && <small>For anything urgent please call us. In an emergency call 911.</small>}</label></Form></>;
}
