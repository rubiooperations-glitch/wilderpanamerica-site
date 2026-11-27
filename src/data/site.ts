import raw from './raw.json';
import sizes from './imgsizes.json';
export const site = {
  name: 'Wilder Panamerica',
  url: 'https://wilderpanamerica.com',
  email: 'hello@wilderpanamerica.com',
  wa: '573504186252',
  waDisplay: '+57 350 418 6252',
  description: 'Private trips of two to five days into the wild parts of Colombia, Guatemala, Nicaragua and Panama. Local guides, family farms, no crowds.',
  legal: 'Wilder Panamerica is a trading name of Rubio Operations S.A.S., NIT 901.210.081-6, RNT 187226, Medellín, Colombia.',
};
export const wa = (t: string) => `https://wa.me/${site.wa}?text=${encodeURIComponent(t)}`;
export type Trip = (typeof raw.trips)[number];
export const NAMES: Record<string, string> = { 'la-guajira-desert-to-the-edge': 'La Guajira: Desert to the Edge', 'amazon-lodge-leticia': 'Amazon Lodge, Leticia' };
export const trips = raw.trips.map((t) => ({ ...t, name: NAMES[t.slug] ?? t.title, len: t.dur.split('/')[0].trim() }));
export const bySlug = Object.fromEntries(trips.map((t) => [t.slug, t]));
export const base = (f: string) => f.replace(/\.[a-z]+$/i, '');
export const img = (f: string) => {
  const b = base(f); const s = (sizes as any)[b] || [1600, 1067];
  return { src: `/img/${b}-1600.webp`, srcset: `/img/${b}-800.webp 800w, /img/${b}-1600.webp ${s[0]}w`, w: s[0], h: s[1] };
};
export const price = (t: { price: string | null }) => (t.price ? `from USD ${t.price}` : 'Price on request');
// Archivo width axis follows the trip's wildness: 1 → 62 (narrow, calm), 5 → 125 (wide, wild)
export const stretch = (w: number) => Math.round(62 + ((w - 1) / 4) * 63);
export const COUNTRIES = ['Colombia', 'Guatemala', 'Nicaragua', 'Panama'];
export const country = (t: { country: string }) => t.country.split(' ')[0];
// Mild to wild: the chapters on the home page, sorted by wildness
export const CHAPTERS = ['highlands-to-lake-atitlan', 'capurgana-san-blas-to-panama', 'playa-brava-beach-days', 'los-llanos-safari', 'darien-jungle', 'cocorna-finca-waterfall-valley'];
export const terms = raw.terms as [string, string[]][];
export const privacy = (raw.privacy as [string, string[]][]).map(([h, ps]) => [h, ps.map((p) => p.replaceAll('{EMAIL}', site.email))] as [string, string[]]);
export const brands = raw.brands as [string, string][];
export const brandUrl = raw.brand_url as Record<string, string>;
