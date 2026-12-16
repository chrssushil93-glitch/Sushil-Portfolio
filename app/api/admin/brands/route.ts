import { query } from '@/lib/db';
import { admin } from '@/lib/auth';
import { json } from '@/lib/util';
import { brandTree, cleanBrand, uniqueBrandSlug } from '@/lib/campaigns';

export const GET = admin(async () => json(await brandTree(false)));
export const POST = admin(async (req) => {
  const c = cleanBrand(await req.json().catch(() => ({})));
  if (typeof c === 'string') return json({ error: c }, 400);
  const slug = await uniqueBrandSlug(c.name);
  const max = await query('select coalesce(max(sort_order),0)+1 as n from brands');
  const r = await query('insert into brands(slug,name,tagline,blurb,accent,bg,glow,visible,sort_order) values($1,$2,$3,$4,$5,$6,$7,$8,$9) returning *', [slug, c.name, c.tagline, c.blurb, c.accent, c.bg, c.glow, c.visible, max[0].n]);
  return json({ row: r[0] });
});
