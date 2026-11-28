import { query } from '@/lib/db';
import { admin } from '@/lib/auth';
import { json } from '@/lib/util';

/** POST { action: 'clear-analytics', olderThanDays: number } */
export const POST = admin(async (req) => {
  const b = await req.json().catch(() => ({}));
  if (b.action !== 'clear-analytics') return json({ error: 'Unknown action' }, 400);
  const days = Math.max(0, Math.min(3650, parseInt(b.olderThanDays) || 0));
  const r = await query('delete from events where created_at < now() - $1::int * interval \'1 day\' returning 1', [days]);
  await query("delete from login_attempts where created_at < now() - interval '1 day'");
  return json({ ok: true, deleted: r.length });
});
