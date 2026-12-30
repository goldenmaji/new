import { TZ } from './config';
export const day = (d: string | Date) => new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: TZ }).format(new Date(d));
export const when = (d: string) => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: TZ }).format(new Date(d));
export const tel = (p: string) => 'tel:' + p.replace(/[^\d+]/g, '');
export const nice = (s: string) => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
/* "2027-01-05T10:00" typed as North Carolina time -> UTC ISO string */
export function fromNC(local: string): string | null {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(local)) return null;
  const guess = new Date(local + ':00Z');
  if (isNaN(+guess)) return null;
  const off = (d: Date) => +new Date(d.toLocaleString('en-US', { timeZone: TZ }) + ' UTC') - +new Date(d.toLocaleString('en-US', { timeZone: 'UTC' }) + ' UTC');
  const first = new Date(+guess - off(guess));
  return new Date(+guess - off(first)).toISOString();
}
export const place = (slug: string) => { const m = slug.match(/-in-(.+)-nc$/); return m ? nice(m[1].replace(/-/g, ' ')).replace(/\b\w/g, (c) => c.toUpperCase()).replace('Raleigh Garner', 'Raleigh & Garner') : ''; };
