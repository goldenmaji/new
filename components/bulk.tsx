'use client';
import { useActionState, useEffect, useRef, useState } from 'react';
import type { State } from '@/app/actions';
/* Wraps a table. Any checkbox named "ids" inside joins the bulk bar. */
export function Bulk({ mod, action, statuses = [], canDelete, exportUrl, warn, children }: { mod: string; action: (s: State, f: FormData) => Promise<State>; statuses?: readonly string[]; canDelete: boolean; exportUrl?: string; warn?: string; children: React.ReactNode }) {
  const [state, run, busy] = useActionState(action, null), ref = useRef<HTMLFormElement>(null), [n, setN] = useState(0);
  const boxes = () => [...(ref.current?.querySelectorAll<HTMLInputElement>('input[name=ids]') || [])];
  const count = () => { const b = boxes(), c = b.filter((x) => x.checked).length; setN(c); b.forEach((x) => x.closest('tr')?.classList.toggle('sel', x.checked)); const a = ref.current?.querySelector<HTMLInputElement>('[data-all]'); if (a) { a.checked = !!c && c === b.length; a.indeterminate = !!c && c < b.length; } };
  useEffect(() => { if (state?.ok) boxes().forEach((x) => { x.checked = false; }); count(); }, [state, children]); // eslint-disable-line react-hooks/exhaustive-deps
  const exp = () => { const u = new URL(exportUrl!, location.origin); boxes().filter((x) => x.checked).forEach((x) => u.searchParams.append('ids', x.value)); location.href = u.href; };
  return (<form ref={ref} action={run} onReset={(e) => e.preventDefault()} onChange={(e) => { const t = e.target as unknown as HTMLInputElement; if (t.dataset.all !== undefined) boxes().forEach((x) => { x.checked = t.checked; }); count(); }}
    onSubmit={(e) => { const b = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null; if (b?.value === 'delete' && !window.confirm(`Delete ${n} selected ${n === 1 ? 'record' : 'records'} for good? This cannot be undone.${warn ? ' ' + warn : ''}`)) e.preventDefault(); }}>
    <input type="hidden" name="_mod" value={mod} />
    <div aria-live="polite">{state?.error && <p className="msg er" style={{ marginBottom: 14 }}>{state.error}</p>}{state?.ok && <p className="msg ok" style={{ marginBottom: 14 }}>{state.ok}</p>}</div>
    {n > 0 && <div className="bulk"><b>{n} selected</b>
      {statuses.length > 0 && <><select name="_status" defaultValue="" aria-label="New status"><option value="" disabled>Change status to</option>{statuses.map((s) => <option key={s}>{s}</option>)}</select><button className="btn soft small" name="_do" value="status" disabled={busy}>Update</button></>}
      {exportUrl && <button type="button" className="btn soft small" onClick={exp}>Export</button>}
      {canDelete && <button className="btn danger small" name="_do" value="delete" disabled={busy}>Delete</button>}
      <button type="button" className="btn soft small" onClick={() => { boxes().forEach((x) => { x.checked = false; }); count(); }}>Clear</button></div>}
    {children}</form>);
}
