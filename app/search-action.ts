'use server';
import { can, need, sb } from '@/lib/server';
export type Hit = { href: string; title: string; sub: string; icon: string };
/* Finds people, homes and invoices. The database only returns what this person may see. */
export async function quickSearch(raw: string): Promise<Hit[]> {
  const p = await need('staff'), q = String(raw).replace(/[^\p{L}\p{N}@.+\- ]/gu, '').trim().slice(0, 60);
  if (q.length < 2) return [];
  const c = await sb(), first = q.split(' ')[0], like = (k: string, v = q) => `${k}.ilike."%${v}%"`, two = q.split(' ').slice(1).join(' ');
  const person = (t: string, cols: string) => { let x = c.from(t).select(cols).limit(5); x = two ? x.ilike('first_name', `%${first}%`).ilike('last_name', `%${two}%`) : x.or([like('first_name'), like('last_name')].join(',')); return x; };
  const [r, s, u, k, h, i] = await Promise.all([person('residents', 'id,first_name,last_name,status'), person('staff_members', 'id,first_name,last_name,position'),
    c.from('profiles').select('id,full_name,email').eq('role', 'customer').or([like('full_name'), like('email'), like('phone')].join(',')).limit(5), c.from('care_requests').select('id,name,service,phone').or([like('name'), like('email'), like('phone')].join(',')).order('created_at', { ascending: false }).limit(5),
    c.from('homes').select('id,name,address').or([like('name'), like('address')].join(',')).limit(3), can(p, 'admin') ? c.from('invoices').select('id,number,bill_to,status').or([like('number'), like('bill_to')].join(',')).limit(4) : { data: [] }]);
  type R = Record<string, string>; const a = (x: { data: unknown }) => (x.data || []) as R[];
  return [...a(r).map((x) => ({ href: '/admin/m/residents/' + x.id, title: `${x.first_name} ${x.last_name}`, sub: 'Resident, ' + x.status, icon: 'residents' })), ...a(k).map((x) => ({ href: '/admin/m/requests/' + x.id, title: x.name, sub: 'Care request, ' + (x.service || x.phone), icon: 'requests' })), ...a(u).map((x) => ({ href: '/admin/m/customers/' + x.id, title: x.full_name || x.email, sub: 'Customer, ' + x.email, icon: 'customers' })), ...a(s).map((x) => ({ href: '/admin/m/staff/' + x.id, title: `${x.first_name} ${x.last_name}`, sub: 'Staff, ' + (x.position || 'team member'), icon: 'staff' })), ...a(h).map((x) => ({ href: '/admin/m/homes/' + x.id, title: x.name, sub: 'Home, ' + x.address, icon: 'homes' })), ...a(i).map((x) => ({ href: '/admin/m/invoices/' + x.id, title: 'Invoice ' + x.number, sub: `${x.bill_to || 'Invoice'}, ${x.status}`, icon: 'invoices' }))];
}
