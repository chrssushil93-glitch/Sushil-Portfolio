import { query } from './db';

export const DEFAULTS = {
  name: 'Sushil Chaurasia', role: 'Graphic / Visual Designer', location: 'Mumbai, India',
  heroEyebrow: 'Graphic & visual designer · Mumbai',
  heroLede: 'Posters, logos, title animation and end credits for series, songs and brands. Plus a 200-page jewellery catalogue.',
  aboutQuote: 'Design is more than looks. It is *story*, feeling and a moment people remember.',
  contactHeading: 'Have a poster, logo or catalogue in mind?',
  available: true, availableText: 'Available full-time',
  whatsapp: '918291920404', phone: '+91 8291920404', email: '', dob: '1995-02-24',
  showPhone: true, showEmail: true, showAge: true,
  languages: 'English, Hindi, Marathi', education: 'Bachelor of Mass Media, University of Mumbai', tools: '',
  behanceUrl: '', portfolioUrl: '', profilePhoto: '/work/me.jpg',
  makesTitle: 'What I make',
  makes: 'Poster design\nLogo design\nTitle, end credits and teaser animation\nCatalogue and cover design\nUniform concept decks\nIllustration and lettering\nStory building for short films',
  toolsTitle: 'Tools',
  toolsList: 'Adobe Photoshop\nAdobe Illustrator\nAdobe After Effects\nAdobe Premiere Pro\nBlender\nCorelDraw',
  alsoTitle: 'Also in the portfolio',
  also: 'Dreams Tea Aur Hum, Khwahishon Ka Scooter | Flock Entertainment series posters\nHumara Movies | One and Only, Dark Plants, Choice\nGold Di Chain, Khud Ka Pata | Poster, title and end credits animation\nBas Ab Bahut Ho Gaya | Short film, third place at the 2017 Population Foundation of India contest',
  contactIntro: 'Tell me a little about it and send it straight to my WhatsApp. Your message is written for you, so you only tap send.',
  needOptions: 'Poster design\nLogo design\nTitle or end credits animation\nCatalogue or cover design\nFull-time role\nSomething else',
  waTemplate: 'Hi Sushil, I came across your portfolio. I am {name}.\n\nI would like to talk about: {need}.\n\n{details}\n\nWhen can we talk?',
  waProfileMsg: 'Hi Sushil, I saw your profile on your portfolio and would like to connect.',
  seoTitle: '', seoDescription: '', seoImage: '',
  campaignsOn: true, brandThemes: true,
  campaignsEyebrow: 'Campaigns',
  campaignsTitle: 'Brand by brand, campaign by campaign',
  campaignsIntro: 'Every creative, grouped by brand and campaign. Tap any piece to open it.',
};
/** keys that hold several lines of text */
export const LONG_KEYS = new Set(['makes', 'toolsList', 'also', 'needOptions', 'waTemplate']);
export type Settings = typeof DEFAULTS;

export async function getSettings(): Promise<Settings> {
  const r = await query("select value from settings where key='site'");
  return { ...DEFAULTS, ...(r[0]?.value || {}) };
}
export async function saveSettings(patch: Partial<Settings>): Promise<Settings> {
  const next: any = { ...(await getSettings()) };
  for (const k of Object.keys(DEFAULTS) as (keyof Settings)[]) {
    if (!(k in patch)) continue;
    const d = DEFAULTS[k], v = (patch as any)[k];
    if (typeof d === 'boolean') next[k] = !!v;
    else next[k] = String(v ?? '').replace(/\r/g, '').slice(0, LONG_KEYS.has(k) ? 2500 : k === 'heroLede' || k === 'aboutQuote' || k === 'contactIntro' || k === 'seoDescription' || k === 'campaignsIntro' ? 600 : 300).trim();
  }
  next.whatsapp = String(next.whatsapp).replace(/\D/g, '');
  await query("insert into settings(key,value) values('site',$1::jsonb) on conflict(key) do update set value=excluded.value", [JSON.stringify(next)]);
  return next;
}
