import { query } from '@/lib/db';
import { admin } from '@/lib/auth';
import { json } from '@/lib/util';
import { cleanCampaign } from '@/lib/campaigns';

export const PATCH = admin(async (req, _who, ctx: { params: Promise<{ id: string }> }) => {
  const id = parseInt((await ctx.params).id);
  if (!Number.isInteger(id)) return json({ error: 'Bad id' }, 400);
  const c = cleanCampaign(await req.json().catch(() => ({})));
  if (typeof c === 'string') return json({ error: c }, 400);
  const r = await query('update campaigns set title=$1,kicker=$2,blurb=$3,visible=$4,brand_id=$5 where id=$6 returning *', [c.title, c.kicker, c.blurb, c.visible, c.brand_id, id]);
  return r[0] ? json({ row: r[0] }) : json({ error: 'Not found' }, 404);
});
export const DELETE = admin(async (_req, _who, ctx: { params: Promise<{ id: string }> }) => {
  const id = parseInt((await ctx.params).id);
  if (!Number.isInteger(id)) return json({ error: 'Bad id' }, 400);
  await query('delete from campaigns where id=$1', [id]);
  return json({ ok: true });
});
