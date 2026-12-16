import { query } from '@/lib/db';
import { admin } from '@/lib/auth';
import { json } from '@/lib/util';
import { cleanCreative } from '@/lib/campaigns';

export const POST = admin(async (req) => {
  const b = await req.json().catch(() => ({}));
  const cid = parseInt(b.campaign_id);
  if (!Number.isInteger(cid)) return json({ error: 'Pick a campaign.' }, 400);
  if (!(await query('select 1 from campaigns where id=$1', [cid])).length) return json({ error: 'Campaign not found.' }, 404);
  const c = cleanCreative(b);
  if (typeof c === 'string') return json({ error: c }, 400);
  const max = await query('select coalesce(max(sort_order),0)+1 as n from creatives where campaign_id=$1', [cid]);
  const r = await query('insert into creatives(campaign_id,title,format,kind,image_url,thumb_url,image_w,image_h,video_url,caption,visible,sort_order) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) returning *',
    [cid, c.title, c.format, c.kind, c.image_url, c.thumb_url, c.image_w, c.image_h, c.video_url, c.caption, c.visible, max[0].n]);
  return json({ row: r[0] });
});
