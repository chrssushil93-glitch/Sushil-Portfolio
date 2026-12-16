import { TEMPLATE } from './template';
import { query } from './db';
import { getSettings, Settings } from './settings';
import { brandTree, Brand, Campaign } from './campaigns';

const lines = (t: string) => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
import { esc } from './util';

export type Project = { id: number; slug: string; title: string; studio: string; description: string; tags: string[]; image_url: string; image_w: number; image_h: number; video_url: string | null; sort_order: number; visible: boolean };

const b64 = (s: string) => Buffer.from(s, 'utf8').toString('base64');
const ext = (u: string) => (u || '').replace(/[^\x21-\x7e]/g, '');
const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : '');

export async function visibleProjects(): Promise<Project[]> {
  return (await query('select * from projects where visible order by sort_order, id')) as Project[];
}

type Tree = { brands: Brand[]; campaigns: Campaign[] };
function campaignData(S: Settings, tree: Tree) {
  if (!S.campaignsOn) return [];
  const pack = (c: Campaign) => ({ slug: c.slug, title: c.title, kicker: c.kicker, blurb: c.blurb, items: c.creatives.map(r => ({ title: r.title, format: r.format, src: ext(r.image_url), thumb: r.thumb_url ? ext(r.thumb_url) : '', w: r.image_w, h: r.image_h, video: r.video_url ? ext(r.video_url) : '', caption: r.caption })) });
  const live = tree.campaigns.filter(c => c.creatives.length);
  const out: any[] = tree.brands.map(b => ({ slug: b.slug, name: b.name, tagline: b.tagline, blurb: b.blurb, accent: b.accent, bg: b.bg, glow: b.glow, campaigns: live.filter(c => c.brand_id === b.id).map(pack) })).filter(b => b.campaigns.length);
  const ids = new Set(tree.brands.map(b => b.id));
  const rest = live.filter(c => c.brand_id == null || !ids.has(c.brand_id));
  if (rest.length) out.push({ slug: 'more', name: 'More work', tagline: '', blurb: '', accent: '', bg: '', glow: '', campaigns: rest.map(pack) });
  return out;
}
const LIGHTBOX = `    <div class="lb" id="lb" hidden role="dialog" aria-modal="true" aria-label="Creative viewer">
      <button class="lb-btn lb-x" id="lbX" type="button" aria-label="Close">&times;</button>
      <button class="lb-btn lb-p" id="lbP" type="button" aria-label="Previous">&lsaquo;</button>
      <button class="lb-btn lb-n" id="lbN" type="button" aria-label="Next">&rsaquo;</button>
      <div class="lb-media" id="lbMedia"></div>
      <div class="lb-cap"><b id="lbT"></b><span id="lbF"></span><span id="lbC" hidden></span></div>
    </div>`;
const CAMPAIGN_BLOCK = (S: Settings) => `<section class="camps" id="campaigns" aria-label="Campaigns">
    <div class="in camp-head">
      <p class="eyebrow">${esc(S.campaignsEyebrow)}</p>
      <h2 class="camps-t">${esc(S.campaignsTitle)}</h2>
      <p class="camps-intro">${esc(S.campaignsIntro)}</p>
      <nav class="bchips" id="brandChips" aria-label="Brands"></nav>
    </div>
    <div id="brandList"></div>
  </section>`;

export function renderPage(S: Settings, projects: Project[], origin: string, tree: Tree = { brands: [], campaigns: [] }): string {
  const parts = S.name.trim().split(/\s+/);
  const h1 = parts.length > 1 ? `<span>${esc(parts[0])}</span><span>${esc(parts.slice(1).join(' '))}</span>` : `<span>${esc(S.name)}</span>`;
  const quote = esc(S.aboutQuote).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const behance = safeUrl(S.behanceUrl), portfolio = safeUrl(S.portfolioUrl);
  const btn = (u: string, t: string) => (u ? `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : '');
  const mask = S.phone.replace(/\d/g, '•') || '•••••';
  const data = {
    projects: projects.map(p => ({ slug: p.slug, title: p.title, studio: p.studio, description: p.description, tags: p.tags || [], image_url: ext(p.image_url), image_w: p.image_w, image_h: p.image_h, video_url: p.video_url ? ext(p.video_url) : '' })),
    s: { ph: b64(S.phone), wa: b64(S.whatsapp), em: b64(S.email), dob: b64(S.dob) },
    w: { msg: S.waTemplate, profile: S.waProfileMsg },
    brands: campaignData(S, tree), themes: S.brandThemes,
    p: { name: S.name, role: S.role, location: S.location, languages: S.languages, education: S.education, available: S.available, availableText: S.availableText, behance, portfolio, photo: ext(S.profilePhoto), showPhone: S.showPhone, showEmail: S.showEmail, showAge: S.showAge },
  };
  const dataJs = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  const hasCamps = (data.brands as any[]).length > 0;
  const tok: Record<string, string> = {
    campaignsBlock: hasCamps ? CAMPAIGN_BLOCK(S) : '', lightbox: hasCamps ? LIGHTBOX : '', campaignsNav: hasCamps ? '<li><a class="l" href="#campaigns">Campaigns</a></li>' : '',
    title: esc(S.seoTitle || `${S.name} | ${S.role}`), metadesc: esc(S.seoDescription || S.heroLede), ogimg: esc(/^https?:/.test(S.seoImage) ? S.seoImage : origin + (S.seoImage || projects[0]?.image_url || S.profilePhoto)),
    makesTitle: esc(S.makesTitle), toolsTitle: esc(S.toolsTitle), alsoTitle: esc(S.alsoTitle), contactIntro: esc(S.contactIntro),
    makes: lines(S.makes).map(x => `<li>${esc(x)}</li>`).join('\n            '),
    tools: lines(S.toolsList).map(x => `<li>${esc(x)}</li>`).join('\n            '),
    also: lines(S.also).map(x => { const [a, ...b] = x.split('|'); const n = b.join('|').trim(); return `<li>${esc(a.trim())}${n ? `<small>${esc(n)}</small>` : ''}</li>`; }).join('\n            '),
    needs: (lines(S.needOptions).length ? lines(S.needOptions) : ['Something else']).map(x => `<option>${esc(x)}</option>`).join('\n              '),
    name: esc(S.name), eyebrow: esc(S.heroEyebrow), h1, lede: esc(S.heroLede), quote, contactHeading: esc(S.contactHeading), location: esc(S.location),
    avail: S.available ? `<span class="avail"><i></i>${esc(S.availableText)}</span>` : '',
    footAvail: S.available ? `<span>${esc(S.availableText)}</span>` : '',
    behanceBtn: btn(behance, 'Behance'), portfolioBtn: btn(portfolio, 'Full portfolio'), phoneMask: esc(mask),
  };
  return TEMPLATE.replace(/%%(\w+)%%/g, (_, k) => tok[k] ?? '').split('__DATA__').join(dataJs);
}

export async function renderCurrent(origin: string) {
  const [S, P, T] = await Promise.all([getSettings(), visibleProjects(), brandTree(true)]);
  return renderPage(S, P, origin, T);
}
