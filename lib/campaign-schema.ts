// Creates the campaign tables on first use and fills them once with the Amazonia work.
// Runs from lib/db.ts, so a fresh deploy needs no manual migration.
import { AMZ_DIMS } from './amz-dims';
type Q = (text: string, params?: any[]) => Promise<any[]>;

const DDL = [
  `create table if not exists brands(id serial primary key, slug text unique not null, name text not null, tagline text default '', blurb text default '', accent text default '#d9b45a', bg text default '#06231a', glow text default '#2f8f5b', sort_order int default 0, visible boolean default true, created_at timestamptz default now())`,
  `create table if not exists campaigns(id serial primary key, brand_id int, slug text unique not null, title text not null, kicker text default '', blurb text default '', sort_order int default 0, visible boolean default true, created_at timestamptz default now())`,
  `create table if not exists creatives(id serial primary key, campaign_id int not null references campaigns(id) on delete cascade, title text not null, format text default '', kind text default 'image', image_url text not null, thumb_url text, image_w int default 1000, image_h int default 1000, video_url text, caption text default '', sort_order int default 0, visible boolean default true, created_at timestamptz default now())`,
  `alter table campaigns add column if not exists brand_id int`,
  `create index if not exists creatives_campaign on creatives(campaign_id, sort_order)`,
];

type Seed = { slug: string; title: string; kicker: string; blurb: string };
const CAMPAIGNS: Seed[] = [
  { slug: 'alice', title: 'Alice in Winter-Land', kicker: 'Immersive act · 25 December', blurb: 'A Christmas immersive act at Amazonia. Key art in three sizes, the teaser film, character sheets and face references for Alice, the Mad Hatter and the White Rabbit, and the printed menu.' },
  { slug: 'canopy', title: 'The Rainforest Canopy', kicker: 'Monsoon at Amazonia · 19 June', blurb: 'A monsoon edition set above the forest roof: forest vibe, the floating table, monsoon menu, soundscape and an immersive act. Poster set and a 30 second film.' },
  { slug: 'shelter', title: 'Amazonia: The Shelter', kicker: 'Forest nights · Godrej BKC', blurb: 'The Shelter identity and its artist nights: the opening artwork, Aditya Prabhu on drum circle, Rohan Mistry on handpan with Juan Sàenz on flute, and a solo flute evening.' },
  { slug: 'raag', title: 'Rainforest Raag & Rasa', kicker: '26 September to 2 October', blurb: 'A week of flavours, rhythms and traditions. One composite poster that puts Indian landmarks, musicians and rainforest wildlife in the same frame.' },
  { slug: 'nights', title: 'Party nights', kicker: 'Amazonia BKC', blurb: 'Poster and motion work for club nights: Project (Freshers Edition), Roller Coaster of Love with its teaser, and No More Rules in feed and story sizes.' },
  { slug: 'jungle', title: 'The Jungle Story', kicker: 'Dynameets · 3 October', blurb: 'An invitation into the extraordinary: a Dynameets night mentored by Meet Bros, with Pashah, Mehul on guitar and Young Wei, hosted by Vazeil Trivedi and Dimple Bhatia. Poster and teaser film.' },
  { slug: 'greenroom', title: 'The Green Room', kicker: 'Jungle Edition · 26 September', blurb: 'A jungle edition of The Green Room with music by Kartik and Raju. A leopard on ancient stone gates in feed and story sizes, plus the dated golden-mask story.' },
  { slug: 'earcandy', title: 'Ear Candy', kicker: 'ft. Hemaiko, Think Twice, Stellr · 24 October', blurb: 'A bubblegum-pink night in the rainforest, with a headphone-wearing frog and dripping mushrooms. Portrait and banner artwork, plus the teaser film.' },
  { slug: 'bloodact', title: 'Back for Blood', kicker: 'Aerial act · 29 October', blurb: 'An immersive seated aerial act: a figure caught in glowing webs beneath a giant tarantula and a wicker giraffe. Portrait and banner artwork, plus the teaser film.' },
  { slug: 'jungleLove', title: 'The Jungle Love', kicker: 'All Black Edition · 4 October', blurb: 'An all-black Halloween-leaning night: a glowing stone temple gate guarded by jack-o-lanterns, with Sungod and Makalo, in association with Aaryaman Roy. Story poster and teaser film.' },
  { slug: 'cursed', title: 'The Cursed Jungle', kicker: 'Halloween · 31 October', blurb: 'A haunted-forest Halloween night under a full moon: hanging dolls, a coiled snake and blood-streaked stone lettering. Story poster, the title lockup and the teaser film.' },
  { slug: 'belle', title: 'Belle a e Besta', kicker: "Valentine's Day · 14 February", blurb: 'A tale of love in the rainforest: Belle and the Beast with a panther, toucan, macaw and deer. Story poster, banner, printed cocktail menu and easel card.' },
  { slug: 'winter', title: 'Winter Wonderland', kicker: 'Christmas night · 29 December', blurb: 'A snowbound city with a giant glowing Christmas tree and a reindeer-drawn sleigh, with MJS, Makalo, Kartik and Alisha.' },
  { slug: 'nikkei', title: 'Nikkei Festival', kicker: 'Japanese festival · 18 to 22 September', blurb: 'A Japanese-Peruvian Nikkei festival dressed in red: the geisha doll invite, the event calendar, teaser and rundown films, thank-you tag, hand fan, table mat, sake curtain and the fan-shaped menu.' },
  { slug: 'seasonal', title: 'Festive and seasonal', kicker: 'Republic Day · Valentine\'s · Women\'s Day', blurb: 'Tiranga in the Tropics (24 to 26 January), I See You for Valentine\'s Day, and the Women\'s Day poster.' },
  { slug: 'skycity', title: 'Level 4, The Rooftop', kicker: 'Sky City Mall · Now open', blurb: 'The rooftop launch at Sky City Mall: a giant green python coiled around the building, and The Wild Has Arrived, with a lion, a macaw and flamingos walking the dining room. Feed and banner sizes.' },
  { slug: 'print', title: 'Menus and brand print', kicker: 'Print', blurb: 'Printed pieces for the restaurant: the 12 x 12 in handkerchief, the butter paper pattern, and the Summer, Tropical Leaf and Alice in Winter-Land menus, and the guest feedback card.' },
  { slug: 'uniforms', title: 'Uniform design', kicker: 'Concept decks', blurb: 'Amazonia 2.0 uniforms, with a jungle animal for every role, the full collection and a logo placement guide, plus earlier concepts for the service, bar, desk and housekeeping teams.' },
];

// [campaign, file (without .jpg), title, format override or '', w, h, tw, th]
type Img = [string, string, string, string];
const A = '/amz/';
const IMGS: Img[] = [
  ['alice', 'alice-story', 'Alice in Winter-Land, 25 December', ''],
  ['alice', 'alice-portrait', 'Alice in Winter-Land', ''],
  ['alice', 'alice-banner', 'Alice in Winter-Land', ''],
  ['alice', 'alice-sheet', 'Alice, character sheet', 'Character sheet'],
  ['alice', 'alice-face', 'Alice, face reference', 'Face reference'],
  ['alice', 'hatter-sheet', 'The Mad Hatter, character sheet', 'Character sheet'],
  ['alice', 'hatter-face', 'The Mad Hatter, face reference', 'Face reference'],
  ['alice', 'rabbit-sheet', 'The White Rabbit, character sheet', 'Character sheet'],
  ['alice', 'rabbit-face', 'The White Rabbit, face reference', 'Face reference'],
  ['canopy', 'canopy-banner', 'The Rainforest Canopy', ''],
  ['canopy', 'canopy-dated', 'The Rainforest Canopy, 19 June', ''],
  ['canopy', 'canopy-clean', 'The Rainforest Canopy', ''],
  ['shelter', 'chief-banner', 'Amazonia: The Shelter, opening', ''],
  ['shelter', 'chief-story', 'The Shelter, 10 April', ''],
  ['shelter', 'chief-dated', 'The Shelter, 10 April', ''],
  ['shelter', 'aditya-story', 'Aditya Prabhu, Drum Circle, 2 May', ''],
  ['shelter', 'aditya-portrait', 'Aditya Prabhu, Drum Circle', ''],
  ['shelter', 'aditya-banner', 'Aditya Prabhu, Drum Circle', ''],
  ['shelter', 'rohan-juan-story', 'Rohan Mistry x Juan Sàenz, 28 May', ''],
  ['shelter', 'rohan-juan-dated', 'Rohan Mistry x Juan Sàenz, 28 May', ''],
  ['shelter', 'rohan-juan-portrait', 'Rohan Mistry x Juan Sàenz', ''],
  ['shelter', 'rohan-juan-banner', 'Rohan Mistry x Juan Sàenz', ''],
  ['shelter', 'juan-flute', 'Juan Hose Sàenz, Flute, 13 August', ''],
  ['raag', 'raag-story', 'Rainforest Raag & Rasa', ''],
  ['nights', 'roller-coaster', 'Roller Coaster of Love, 28 March', ''],
  ['nights', 'project-freshers', 'Project, Freshers Edition, 22 August', ''],
  ['nights', 'norules-story', 'No More Rules, 14 March', ''],
  ['nights', 'norules-feed', 'No More Rules, 14 March', ''],
  ['jungle', 'jungle-story', 'The Jungle Story, Dynameets, 3 October', ''],
  ['greenroom', 'green-room-feed', 'The Green Room, Jungle Edition', ''],
  ['greenroom', 'green-room-story', 'The Green Room, Jungle Edition', ''],
  ['greenroom', 'green-room-dated', 'The Green Room, 26 September', ''],
  ['earcandy', 'earcandy-portrait', 'Ear Candy, 24 October', ''],
  ['earcandy', 'earcandy-banner', 'Ear Candy, 24 October', ''],
  ['bloodact', 'bfb-portrait', 'Back for Blood, 29 October', ''],
  ['bloodact', 'bfb-banner', 'Back for Blood, 29 October', ''],
  ['jungleLove', 'jungle-love', 'The Jungle Love, All Black Edition, 4 October', ''],
  ['cursed', 'cursed-story', 'The Cursed Jungle, 31 October', ''],
  ['cursed', 'cursed-title', 'The Cursed Jungle, title lockup', 'Title lockup'],
  ['belle', 'belle-story', 'Belle a e Besta, 14 February', ''],
  ['belle', 'belle-banner', 'Belle a e Besta, delivery banner', ''],
  ['winter', 'winter-wonderland', 'Winter Wonderland, 29 December', ''],
  ['nikkei', 'nikkei-doll-portrait', 'Nikkei Festival, invitation', ''],
  ['nikkei', 'nikkei-doll-banner', 'Nikkei Festival, invitation', ''],
  ['nikkei', 'nikkei-calendar-portrait', 'Nikkei Festival, event calendar', ''],
  ['nikkei', 'nikkei-calendar-banner', 'Nikkei Festival, event calendar', ''],
  ['nikkei', 'nikkei-thankyou', 'Nikkei Festival, thank you story', ''],
  ['nikkei', 'nikkei-fan-preview', 'Hand fan, mockup', 'Print mockup'],
  ['nikkei', 'nikkei-logo', 'Nikkei Festival logo', 'Logo'],
  ['seasonal', 'tiranga', 'Tiranga in the Tropics, 26 January', ''],
  ['seasonal', 'i-see-you', 'I See You, 14 February', ''],
  ['skycity', 'the-wild', 'The Wild Has Arrived, Level 4 The Rooftop', ''],
  ['skycity', 'skycity-feed', 'Sky City Mall, Level 4', ''],
  ['skycity', 'skycity-banner', 'Sky City Mall, Level 4', ''],
];
const VIDEOS: [string, string, string, string, number?][] = [
  // campaign, file, title, caption
  ['alice', 'alice-winter', 'Alice in Winter-Land, teaser film', 'Portrait film, 17 seconds'],
  ['canopy', 'canopy', 'The Rainforest Canopy, film', 'Portrait film, 30 seconds'],
  ['nights', 'roller-coaster', 'Roller Coaster of Love, teaser', 'Portrait teaser, 14 seconds'],
  ['jungleLove', 'jungle-love', 'The Jungle Love, teaser film', 'Portrait film, 15 seconds'],
  ['cursed', 'cursed-teaser', 'The Cursed Jungle, teaser film', 'Portrait film, 12 seconds'],
  ['nikkei', 'nikkei-teaser', 'Nikkei Festival, teaser', 'Portrait teaser, 8 seconds'],
  ['nikkei', 'nikkei-festival', 'Nikkei Festival, film', 'Portrait film, 22 seconds'],
  ['nikkei', 'nikkei-calendar', 'Nikkei Festival, event calendar rundown', 'Portrait film, 30 seconds'],
  ['nikkei', 'nikkei-calendar-15s', 'Nikkei Festival, rundown, short cut', 'Portrait film, 15 seconds'],
  ['nikkei', 'nikkei-calendar-silent', 'Nikkei Festival, rundown, without music', 'Portrait film, 30 seconds, no music'],
  ['nikkei', 'nikkei-post', 'Nikkei Festival, social post', 'Feed film 4:5, 10 seconds', 900],
  ['jungle', 'jungle-story', 'The Jungle Story, teaser film', 'Portrait film, 15 seconds'],
  ['earcandy', 'ear-candy', 'Ear Candy, teaser film', 'Portrait film, 10 seconds'],
  ['bloodact', 'back-for-blood', 'Back for Blood, teaser film', 'Portrait film, 10 seconds'],
];
const PRINTS: [string, string, string, string, string][] = [
  // campaign, file, title, format, ratio hint "w:h"
  ['print', 'handkerchief-1', 'Handkerchief, 12 x 12 in', 'Print', '1:1'],
  ['print', 'butter-paper-1', 'Butter paper pattern', 'Print', '3:2'],
  ['print', 'summer-menu-1', 'Summer Menu, page 1', 'Menu', '1:1'],
  ['print', 'summer-menu-2', 'Summer Menu, cocktails', 'Menu', '1:1'],
  ['print', 'feedback-card-1', 'Guest feedback card', 'Print', '1:2'],
  ['print', 'tropical-menu-1', 'Tropical Leaf Menu', 'Menu', '5:7'],
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n): [string, string, string, string, string] => ['print', `alice-menu-${n}`, ['Alice menu, cover', 'Alice menu, appetizers', 'Alice menu, main course', 'Alice menu, desserts', 'Alice menu, cocktails', 'Alice menu, mocktails', 'Alice menu, closing page', 'Alice menu, back'][n - 1], 'Menu', '2:3']),
];
const NEWUNI: [string, string, string, string, string][] = [1, 2, 3, 4].map(n => ['uniforms', `uniforms-new-${n}`, ['Amazonia 2.0 uniforms, animal roles', 'Amazonia 2.0 uniform collection', 'Amazonia 2.0 role illustrations', 'Amazonia 2.0 logo placement guide'][n - 1], 'Concept deck', '16:9']);
const BELLE: [string, string, string, string, string][] = [
  ['belle', 'belle-menu-1', 'Belle a e Besta, cocktail menu', 'Menu', '5:7'],
  ['belle', 'belle-easel-1', 'Belle a e Besta, easel card', 'Print', '2:3'],
];
const NIKKEI: [string, string, string, string, string][] = [
  ['nikkei', 'nikkei-tablemat-1', 'Table mat, 18 x 12 in', 'Print', '3:2'],
  ['nikkei', 'nikkei-fan-print-1', 'Hand fan, print design', 'Print', '2:1'],
  ['nikkei', 'nikkei-curtain-1', 'The Sake Welcome, curtain 1, 2 x 10 ft', 'Print', '1:5'],
  ['nikkei', 'nikkei-curtain-2', 'The Sake Welcome, curtain 2, 2 x 10 ft', 'Print', '1:5'],
  ['nikkei', 'nikkei-curtain-3', 'The Sake Welcome, curtain 3, 2 x 10 ft', 'Print', '1:5'],
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n): [string, string, string, string, string] => ['nikkei', `nikkei-menu-${n}`, ['Fan menu, cover', 'Fan menu, festival note', 'Fan menu, appetizers', 'Fan menu, BBQ and grill', 'Fan menu, sushi', 'Fan menu, main course and dessert', 'Fan menu, cocktails', 'Fan menu, back'][n - 1], 'Menu', '5:9']),
];
const REUSE: [string, string, string, string][] = [
  // campaign, projects.slug, title, format
  ['seasonal', 'amz_women', 'Women\'s Day, 8 March', ''],
  ['uniforms', 'am_service', 'Service area uniforms', 'Concept deck'],
  ['uniforms', 'am_bar', 'Bar team uniforms', 'Concept deck'],
  ['uniforms', 'am_desk', 'Guest relations uniforms', 'Concept deck'],
  ['uniforms', 'am_house', 'Housekeeping uniforms', 'Concept deck'],
];

export function formatOf(w: number, h: number): string {
  const r = w / h;
  if (r > 1.5) return 'Banner 16:9';
  if (r > 0.97 && r < 1.03) return 'Feed 1:1';
  if (r < 0.6) return 'Story 9:16';
  if (r >= 0.78) return 'Feed 4:5';
  return 'Portrait 3:4';
}

export async function ensureCampaigns(q: Q): Promise<void> {
  for (const s of DDL) await q(s);
  // claim the one-time seed; whoever inserts the flag does the work
  const claim = await q(`insert into settings(key,value) values('campaigns_seeded_v3','true'::jsonb) on conflict(key) do nothing returning key`);
  if (!claim.length) return;
  try {
    const dims = AMZ_DIMS;
    const brand = await q(`insert into brands(slug,name,tagline,blurb,accent,bg,glow,sort_order) values('amazonia','Amazonia','A rainforest restaurant and bar at Godrej BKC, Mumbai','Key art, films, character design, menus, print and uniforms for Amazonia, from the first poster to the rooftop at Sky City Mall.','#d9b45a','#06231a','#2f8f5b',1) on conflict(slug) do update set name=excluded.name returning id`);
    const bid = brand[0].id;
    const camp = await q(
      `insert into campaigns(brand_id,slug,title,kicker,blurb,sort_order) values ${CAMPAIGNS.map((_, i) => `($${i * 6 + 1},$${i * 6 + 2},$${i * 6 + 3},$${i * 6 + 4},$${i * 6 + 5},$${i * 6 + 6})`).join(',')} on conflict(slug) do update set sort_order=excluded.sort_order returning id,slug`,
      CAMPAIGNS.flatMap((c, i) => [bid, c.slug, c.title, c.kicker, c.blurb, i + 1]),
    );
    const idOf: Record<string, number> = Object.fromEntries(camp.map((r: any) => [r.slug, r.id]));
    type Row = { c: string; title: string; fmt: string; kind: string; img: string; thumb: string | null; w: number; h: number; video: string | null; cap: string };
    const rows: Row[] = [];
    for (const [c, f, title, cap, vh] of VIDEOS) rows.push({ c, title, fmt: 'Video', kind: 'video', img: `${A}v/${f}.jpg`, thumb: null, w: 720, h: vh || 1280, video: `${A}v/${f}.mp4`, cap });
    for (const [c, f, title, fmt] of IMGS) { const d = dims[`${A}${f}.jpg`] || [1000, 1000]; rows.push({ c, title, fmt: fmt || formatOf(d[0], d[1]), kind: 'image', img: `${A}${f}.jpg`, thumb: `${A}t/${f}.jpg`, w: d[0], h: d[1], video: null, cap: '' }); }
    for (const [c, f, title, fmt, ratio] of [...NIKKEI, ...BELLE, ...NEWUNI, ...PRINTS]) { const d = dims[`${A}p/${f}.jpg`] || guess(ratio); rows.push({ c, title, fmt, kind: 'image', img: `${A}p/${f}.jpg`, thumb: null, w: d[0], h: d[1], video: null, cap: '' }); }
    for (const [c, slug, title, fmt] of REUSE) {
      const p = (await q('select image_url,image_w,image_h from projects where slug=$1', [slug]))[0];
      if (p) rows.push({ c, title, fmt: fmt || formatOf(p.image_w, p.image_h), kind: 'image', img: p.image_url, thumb: null, w: p.image_w, h: p.image_h, video: null, cap: '' });
    }
    // top-up: only add creatives that are not in the database yet
    const have = await q('select campaign_id, image_url, video_url from creatives');
    const seen = new Set(have.map((r: any) => `${r.campaign_id}|${r.video_url || r.image_url}`));
    const maxo = await q('select campaign_id, max(sort_order) m from creatives group by campaign_id');
    const order: Record<string, number> = {};
    for (const r of maxo) { const slug = Object.keys(idOf).find(k => idOf[k] === r.campaign_id); if (slug) order[slug] = Number(r.m) || 0; }
    const flat = rows.filter(r => idOf[r.c] && !seen.has(`${idOf[r.c]}|${r.video || r.img}`)).map(r => { order[r.c] = (order[r.c] || 0) + 1; return [idOf[r.c], r.title, r.fmt, r.kind, r.img, r.thumb, r.w, r.h, r.video, r.cap, order[r.c]]; });
    if (flat.length) {
      await q(
        `insert into creatives(campaign_id,title,format,kind,image_url,thumb_url,image_w,image_h,video_url,caption,sort_order) values ${flat.map((_, i) => `(${Array.from({ length: 11 }, (_, k) => `$${i * 11 + k + 1}`).join(',')})`).join(',')}`,
        flat.flat(),
      );
    }
  } catch (e) {
    await q(`delete from settings where key='campaigns_seeded_v3'`).catch(() => {});
    throw e;
  }
}

function guess(ratio: string): [number, number] {
  const [a, b] = ratio.split(':').map(Number);
  return [1000, Math.round((1000 * b) / a)];
}
