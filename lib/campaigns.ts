import { query } from './db';
import { clip } from './util';

export type Creative = { id: number; campaign_id: number; title: string; format: string; kind: 'image' | 'video'; image_url: string; thumb_url: string | null; image_w: number; image_h: number; video_url: string | null; caption: string; sort_order: number; visible: boolean };
export type Brand = { id: number; slug: string; name: string; tagline: string; blurb: string; accent: string; bg: string; glow: string; sort_order: number; visible: boolean };
export type Campaign = { id: number; brand_id: number | null; slug: string; title: string; kicker: string; blurb: string; sort_order: number; visible: boolean; creatives: Creative[] };

export async function allCampaigns(onlyVisible: boolean): Promise<Campaign[]> {
  const cs = (await query(`select * from campaigns ${onlyVisible ? 'where visible' : ''} order by sort_order, id`)) as any[];
  const rs = (await query(`select * from creatives ${onlyVisible ? 'where visible' : ''} order by sort_order, id`)) as Creative[];
  const by = new Map<number, Creative[]>();
  for (const r of rs) { if (!by.has(r.campaign_id)) by.set(r.campaign_id, []); by.get(r.campaign_id)!.push(r); }
  return cs.map(c => ({ ...c, creatives: by.get(c.id) || [] }));
}

const okUrl = (u: string) => /^(\/[\w\-./]+|https:\/\/\S+)$/.test(u);
export function cleanCampaign(b: any) {
  const title = clip(b.title, 120);
  if (!title) return 'Title is required.';
  const bid = parseInt(b.brand_id);
  return { title, kicker: clip(b.kicker, 160), blurb: clip(b.blurb, 600), visible: b.visible !== false, brand_id: Number.isInteger(bid) ? bid : null };
}
export function cleanCreative(b: any) {
  const title = clip(b.title, 140);
  if (!title) return 'Title is required.';
  const image_url = clip(b.image_url, 500);
  if (!okUrl(image_url)) return 'Add an image first (for a video, add its cover image).';
  const video = clip(b.video_url, 500);
  if (video && !okUrl(video)) return 'Video link must start with https:// or /.';
  const thumb = clip(b.thumb_url, 500);
  if (thumb && !okUrl(thumb)) return 'Bad thumbnail link.';
  const n = (v: any) => Math.min(8000, Math.max(1, parseInt(v) || 1000));
  return { title, format: clip(b.format, 40), kind: video ? 'video' : 'image', image_url, thumb_url: thumb || null, image_w: n(b.image_w), image_h: n(b.image_h), video_url: video || null, caption: clip(b.caption, 200), visible: b.visible !== false };
}
export async function uniqueCampaignSlug(title: string) {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'campaign';
  let slug = base, i = 2;
  while ((await query('select 1 from campaigns where slug=$1', [slug])).length) slug = `${base}-${i++}`;
  return slug;
}

const hex = (v: any, d: string) => (/^#[0-9a-f]{6}$/i.test(String(v || '')) ? String(v).toLowerCase() : d);
export function cleanBrand(b: any) {
  const name = clip(b.name, 80);
  if (!name) return 'Brand name is required.';
  return { name, tagline: clip(b.tagline, 160), blurb: clip(b.blurb, 600), accent: hex(b.accent, '#d9b45a'), bg: hex(b.bg, '#06231a'), glow: hex(b.glow, '#2f8f5b'), visible: b.visible !== false };
}
export async function uniqueBrandSlug(name: string) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'brand';
  let slug = base, i = 2;
  while ((await query('select 1 from brands where slug=$1', [slug])).length) slug = `${base}-${i++}`;
  return slug;
}
export async function brandTree(onlyVisible: boolean) {
  const brands = (await query(`select * from brands ${onlyVisible ? 'where visible' : ''} order by sort_order, id`)) as Brand[];
  const cs = await allCampaigns(onlyVisible);
  return { brands, campaigns: cs };
}
