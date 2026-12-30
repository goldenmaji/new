'use client';
import { useActionState, useEffect, useRef } from 'react';
import type { State } from '@/app/actions';
export function Form({ action, children, button, className = 'f', reset, btn = 'btn', confirm, locked }: { action: (s: State, f: FormData) => Promise<State>; children: React.ReactNode; button: string; className?: string; reset?: boolean; btn?: string; confirm?: string; locked?: boolean }) {
  const [state, run, busy] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state?.ok && reset) ref.current?.reset(); }, [state, reset]);
  /* Submitting by hand keeps what was typed when there is an error. */
  return (
    <form ref={ref} className={className} action={run} onReset={(e) => { if (!(state?.ok && reset)) e.preventDefault(); }}
      onSubmit={(e) => { if (confirm && !window.confirm(confirm)) e.preventDefault(); }}>
      {children}
      <div aria-live="polite">{state?.error && <p className="msg er">{state.error}</p>}{state?.ok && <p className="msg ok">{state.ok}</p>}</div>
      {!locked && <button className={btn} disabled={busy}>{busy ? 'Please wait' : button}</button>}
    </form>
  );
}
export function Sure({ children, ask, className }: { children: React.ReactNode; ask: string; className?: string }) {
  return <button className={className} onClick={(e) => { if (!window.confirm(ask)) e.preventDefault(); }}>{children}</button>;
}
