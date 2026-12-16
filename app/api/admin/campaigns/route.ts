import { query } from '@/lib/db';
import { admin } from '@/lib/auth';
import { json } from '@/lib/util';
import { allCampaigns, cleanCampaign, uniqueCampaignSlug } from '@/lib/campaigns';

export const GET = admin(async () => json({ rows: await allCampaigns(false) }));
export const POST = admin(async (req) => {
  const c = cleanCampaign(await req.json().catch(() => ({})));
  if (typeof c === 'string') return json({ error: c }, 400);
  const slug = await uniqueCampaignSlug(c.title);
  const max = await query('select coalesce(max(sort_order),0)+1 as n from campaigns');
  const r = await query('insert into campaigns(slug,title,kicker,blurb,visible,sort_order,brand_id) values($1,$2,$3,$4,$5,$6,$7) returning *', [slug, c.title, c.kicker, c.blurb, c.visible, max[0].n, c.brand_id]);
  return json({ row: { ...r[0], creatives: [] } });
});
