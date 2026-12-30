'use client';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
export function Password({ label = 'Password', auto, min, hint }: { label?: string; auto: string; min?: number; hint?: string }) {
  const [on, set] = useState(false);
  return <label>{label}<span className="pw"><input name="password" type={on ? 'text' : 'password'} required minLength={min} autoComplete={auto} /><button type="button" aria-label={on ? 'Hide password' : 'Show password'} onClick={() => set(!on)}>{on ? <EyeOff size={19} /> : <Eye size={19} />}</button></span>{hint && <small>{hint}</small>}</label>;
}
