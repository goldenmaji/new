import { find, modFor, refMaps, show, todayNC } from '@/lib/records';
import { need } from '@/lib/server';
const cell = (s: string) => '"' + (/^[=+\-@\t\r]/.test(s) && !/^[+-]?[\d\s().-]+$/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"';
export async function GET(req: Request, { params }: { params: Promise<{ mod: string }> }) {
  const p = await need('staff'), m = modFor((await params).mod, p), u = new URL(req.url).searchParams;
  if (!m) return new Response('Not found', { status: 404 });
  const ids = u.getAll('ids').filter((x) => /^[0-9a-f-]{36}$/.test(x)).slice(0, 200), { rows } = await find(m, Object.fromEntries(u), { all: true, ids: ids.length ? ids : undefined }), maps = await refMaps(m.fields), F = m.fields.filter((f) => f.t !== 'file' && f.t !== 'image');
  const extra = m.key === 'customers';
  const csv = [[...(extra ? ['Email'] : []), ...F.map((f) => f.label)], ...rows.map((r) => [...(extra ? [String(r.email)] : []), ...F.map((f) => show(f, r[f.k], maps))])].map((l) => l.map(cell).join(',')).join('\r\n');
  return new Response('\ufeff' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${m.key}-${todayNC()}.csv"`, 'Cache-Control': 'no-store' } });
}
