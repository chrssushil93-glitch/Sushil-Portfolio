import { query } from '@/lib/db';
import { admin } from '@/lib/auth';
import { json } from '@/lib/util';
import { cleanBrand } from '@/lib/campaigns';

export const PATCH = admin(async (req, _who, ctx: { params: Promise<{ id: string }> }) => {
  const id = parseInt((await ctx.params).id);
  if (!Number.isInteger(id)) return json({ error: 'Bad id' }, 400);
  const c = cleanBrand(await req.json().catch(() => ({})));
  if (typeof c === 'string') return json({ error: c }, 400);
  const r = await query('update brands set name=$1,tagline=$2,blurb=$3,accent=$4,bg=$5,glow=$6,visible=$7 where id=$8 returning *', [c.name, c.tagline, c.blurb, c.accent, c.bg, c.glow, c.visible, id]);
  return r[0] ? json({ row: r[0] }) : json({ error: 'Not found' }, 404);
});
// deleting a brand keeps its campaigns; they move to "No brand"
export const DELETE = admin(async (_req, _who, ctx: { params: Promise<{ id: string }> }) => {
  const id = parseInt((await ctx.params).id);
  if (!Number.isInteger(id)) return json({ error: 'Bad id' }, 400);
  await query('update campaigns set brand_id=null where brand_id=$1', [id]);
  await query('delete from brands where id=$1', [id]);
  return json({ ok: true });
});
