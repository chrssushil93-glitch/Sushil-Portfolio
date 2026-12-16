import { query } from '@/lib/db';
import { admin } from '@/lib/auth';
import { json } from '@/lib/util';
import { cleanCreative } from '@/lib/campaigns';

export const PATCH = admin(async (req, _who, ctx: { params: Promise<{ id: string }> }) => {
  const id = parseInt((await ctx.params).id);
  if (!Number.isInteger(id)) return json({ error: 'Bad id' }, 400);
  const b = await req.json().catch(() => ({}));
  const c = cleanCreative(b);
  if (typeof c === 'string') return json({ error: c }, 400);
  const cid = parseInt(b.campaign_id);
  const moving = Number.isInteger(cid);
  if (moving && !(await query('select 1 from campaigns where id=$1', [cid])).length) return json({ error: 'Campaign not found.' }, 404);
  const r = await query(`update creatives set title=$1,format=$2,kind=$3,image_url=$4,thumb_url=$5,image_w=$6,image_h=$7,video_url=$8,caption=$9,visible=$10${moving ? ',campaign_id=$12,sort_order=(select coalesce(max(sort_order),0)+1 from creatives where campaign_id=$12) ' : ''} where id=$11 returning *`.replace(/ where id=\$11/, moving ? ' where id=$11' : ' where id=$11'),
    moving ? [c.title, c.format, c.kind, c.image_url, c.thumb_url, c.image_w, c.image_h, c.video_url, c.caption, c.visible, id, cid] : [c.title, c.format, c.kind, c.image_url, c.thumb_url, c.image_w, c.image_h, c.video_url, c.caption, c.visible, id]);
  return r[0] ? json({ row: r[0] }) : json({ error: 'Not found' }, 404);
});
export const DELETE = admin(async (_req, _who, ctx: { params: Promise<{ id: string }> }) => {
  const id = parseInt((await ctx.params).id);
  if (!Number.isInteger(id)) return json({ error: 'Bad id' }, 400);
  const r = await query('delete from creatives where id=$1 returning image_url', [id]);
  const m = /^\/api\/media\/([0-9a-f-]{36})$/i.exec(r[0]?.image_url || '');
  if (m) await query('delete from media where id=$1 and not exists (select 1 from projects where image_url=$2) and not exists (select 1 from creatives where image_url=$2 or thumb_url=$2) and not exists (select 1 from settings where value::text like $3)', [m[1], r[0].image_url, '%' + r[0].image_url + '%']);
  return json({ ok: true });
});
