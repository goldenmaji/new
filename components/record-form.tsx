import { saveRecord } from '@/app/record-actions';
import type { Mod } from '@/lib/modules';
import { inputDT, todayNC, type Row } from '@/lib/records';
import { nice } from '@/lib/format';
import { Form } from './form';
export function RecordForm({ m, row, opts, preset = {}, readOnly }: { m: Mod; row?: Row; opts: Record<string, [string, string][]>; preset?: Record<string, string>; readOnly?: boolean }) {
  const val = (k: string, t: string, def?: string) => { const v = row ? row[k] : preset[k] ?? (def === 'today' ? todayNC() : def === 'now' ? new Date().toISOString() : def); return v === null || v === undefined ? '' : t === 'datetime' ? (String(v).includes('Z') || String(v).includes('+') ? inputDT(String(v)) : String(v)) : String(v); };
  return (<Form action={saveRecord} button={row ? 'Save changes' : `Add ${m.one}`} className="f rec" locked={readOnly}>
    <input type="hidden" name="_mod" value={m.key} /><input type="hidden" name="_id" value={row?.id || ''} />
    {m.fields.map((f) => { const v = val(f.k, f.t, f.def), a = { name: f.k, required: f.req, disabled: readOnly };
      const field = f.t === 'bool' ? <label key={f.k} className="chk wide"><input type="checkbox" {...a} required={false} defaultChecked={v === 'true'} /><span>{f.label}</span></label>
        : <label key={f.k} className={f.t === 'area' ? 'wide' : ''}><span>{f.label}{f.req && <em aria-hidden="true"> *</em>}</span>
          {f.t === 'area' ? <textarea {...a} maxLength={8000} defaultValue={v} /> : f.t === 'select' ? <select {...a} defaultValue={v}>{(!f.req || !v) && <option value="">{f.req ? 'Choose' : 'None'}</option>}{f.o!.map((o) => <option key={o} value={o}>{f.k === 'status' ? nice(o) : o}</option>)}</select>
            : f.t === 'ref' ? <select {...a} defaultValue={v}><option value="">{f.req ? 'Choose' : 'None'}</option>{(opts[f.ref!] || []).map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
            : f.t === 'image' ? <><input type="file" {...a} accept="image/jpeg,image/png,image/webp" />{/* eslint-disable-next-line @next/next/no-img-element */}{v && <img src={v} alt="Current" style={{ height: 90, borderRadius: 10, objectFit: 'cover' }} />}</>
            : f.t === 'file' ? <><input type="file" {...a} accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp" />{v && <small><a href={'/file?p=' + encodeURIComponent(v)} target="_blank">Open current file</a>. Choosing a new one replaces it.</small>}</>
            : <input {...a} type={{ datetime: 'datetime-local', money: 'number', number: 'number', date: 'date', email: 'email', tel: 'tel' }[f.t as string] || 'text'} step={f.t === 'money' ? '0.01' : f.t === 'number' ? 'any' : undefined} min={f.t === 'money' || f.t === 'number' ? 0 : undefined} maxLength={300} defaultValue={v} />}
          {f.hint && <small>{f.hint}</small>}</label>;
      return f.sec ? [<h3 key={f.k + 's'} className="wide">{f.sec}</h3>, field] : field; })}
    {!row && <label className="chk wide"><input type="checkbox" name="_again" /><span>Add another after this</span></label>}
  </Form>);
}
