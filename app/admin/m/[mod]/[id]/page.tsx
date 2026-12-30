import { FastLink as Link } from '@/components/dash-client';
import { notFound } from 'next/navigation';
import { bulk } from '@/app/record-actions';
import { Suspense } from 'react';
import { Related } from '@/components/related';
import { RequestNotes } from '@/components/request-notes';
import { Top } from '@/components/dash';
import { Form } from '@/components/form';
import { Locked } from '@/components/locked';
import { RecordForm } from '@/components/record-form';
import { day } from '@/lib/format';
import { MODS } from '@/lib/modules';
import { modFor, nameOf, options, phiOn, type Row } from '@/lib/records';
import { can, need, sb } from '@/lib/server';
export default async function Page({ params, searchParams }: { params: Promise<{ mod: string; id: string }>; searchParams: Promise<Record<string, string>> }) {
  const { mod, id } = await params, qs = await searchParams, isNew = id === 'new', raw = MODS[mod];
  if (!raw || (isNew && raw.key === 'customers') || (!isNew && !/^[0-9a-f-]{36}$/.test(id))) notFound();
  const one = async () => { if (isNew) return undefined; let x = (await sb()).from(raw.table).select('*').eq('id', id); if (raw.key === 'customers') x = x.eq('role', 'customer'); return (await x.maybeSingle()).data as Row | null; };
  const refs = [...new Set(raw.fields.filter((f) => f.t === 'ref').map((f) => f.ref!))];
  const [p, row, open, ...lists] = await Promise.all([need('staff'), one(), phiOn(), ...refs.map((r) => options(r))]);
  const m = modFor(mod, p), on = !raw.phi || open, opts = Object.fromEntries(refs.map((r, i) => [r, lists[i]]));
  if (!m || row === null) notFound();
  const write = can(p, m.write) && on;
  const preset = Object.fromEntries(m.fields.filter((f) => qs[f.k]).map((f) => [f.k, qs[f.k]]));
  return <><Top title={row ? nameOf(m, row) : `Add ${m.one}`} sub={row ? `${m.title}, added ${day(String(row.created_at))}` : m.title} p={p} />
    {m.phi && !on && <Locked boss={can(p, 'super_admin')} />}{qs.added && <p className="msg ok" style={{ marginBottom: 16 }}>Added. You can add another.</p>}
    <section className="p"><div className="p-h"><Link href={'/admin/m/' + m.key}>Back to {m.title.toLowerCase()}</Link><div className="row">{m.key === 'customers' && <Link className="btn small" href={'/admin/messages?c=' + id}>Send message</Link>}
      {!isNew && can(p, m.key === 'customers' ? 'super_admin' : 'admin') && <Form action={bulk} button="Delete" btn="btn danger small" className="row" confirm={`Delete this ${m.one} for good? This cannot be undone.`}><input type="hidden" name="_mod" value={m.key} /><input type="hidden" name="_do" value="delete" /><input type="hidden" name="_back" value="1" /><input type="hidden" name="ids" value={id} /></Form>}</div></div>
      {m.help && <p className="muted" style={{ marginBottom: 18, maxWidth: '80ch' }}>{m.help}</p>}{m.key === 'customers' && <p style={{ marginBottom: 18 }}>Email: <a href={'mailto:' + row!.email}>{String(row!.email)}</a></p>}
      <RecordForm key={row?.id || 'new'} m={m} row={row} opts={opts} preset={preset} readOnly={!write} /></section>
    {m.key === 'requests' && !isNew && <RequestNotes id={id} />}
    {!isNew && <Suspense fallback={<section className="p mt"><div className="sk" style={{ height: 90 }} /></section>}><Related mod={m.key} id={id} /></Suspense>}</>;
}
