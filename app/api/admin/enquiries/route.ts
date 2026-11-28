import { query } from '@/lib/db';
import { admin } from '@/lib/auth';
import { json } from '@/lib/util';

const ST = ['new', 'read', 'replied', 'archived'];
export const GET = admin(async (req) => {
  const u = new URL(req.url).searchParams;
  const s = u.get('status'), q = (u.get('q') || '').trim().slice(0, 80);
  const where: string[] = [], args: any[] = [];
  if (s && ST.includes(s)) { args.push(s); where.push(`status=$${args.length}`); }
  if (q) { args.push('%' + q.replace(/[%_\\]/g, m => '\\' + m) + '%'); where.push(`(name ilike $${args.length} or need ilike $${args.length} or details ilike $${args.length})`); }
  const rows = await query(`select id,name,need,details,status,created_at from enquiries ${where.length ? 'where ' + where.join(' and ') : ''} order by created_at desc limit 500`, args);
  return json({ rows });
});
export const PATCH = admin(async (req) => {
  const b = await req.json().catch(() => ({}));
  if (!ST.includes(b.status) || !Number.isInteger(b.id)) return json({ error: 'Bad request' }, 400);
  await query('update enquiries set status=$1 where id=$2', [b.status, b.id]);
  return json({ ok: true });
});
export const DELETE = admin(async (req) => {
  const id = parseInt(new URL(req.url).searchParams.get('id') || '');
  if (!Number.isInteger(id)) return json({ error: 'Bad request' }, 400);
  await query('delete from enquiries where id=$1', [id]);
  return json({ ok: true });
});
