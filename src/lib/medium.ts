// Medium integration. Reads the public RSS feed at build time (cached for six hours in .cache/),
// and returns nothing until a profile URL is set in src/config/site.ts.
import { XMLParser } from 'fast-xml-parser';
import { cached, fetchText } from './cache';
import { mediumUsername } from '../config/site';

export interface FeedPost {
  title: string;
  url: string;
  date: string; // ISO
  excerpt: string;
  categories: string[];
  thumbnail?: string;
  readingMinutes?: number;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'" };

export function decodeEntities(s: string): string {
  return s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

export const stripTags = (html: string) => decodeEntities(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

export function excerpt(html: string, max = 220): string {
  const paras = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => stripTags(m[1])).filter(Boolean);
  // Medium has no subtitle field, so some posts open with a literal "Subtitle:" line.
  const text = (paras.length ? paras.join(' ') : stripTags(html)).replace(/^subtitle:\s*/i, '');
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : max).replace(/[,;:.\s]+$/, '')}…`;
}

export const normalizeUrl = (u: string) => u.split('?')[0].replace(/\/$/, '');

const asArray = <T>(v: T | T[] | undefined): T[] => (v === undefined ? [] : Array.isArray(v) ? v : [v]);

export function parseMediumFeed(xml: string): FeedPost[] {
  const doc = new XMLParser({ ignoreAttributes: true }).parse(xml);
  const items = asArray(doc?.rss?.channel?.item);
  return items
    .map((item: Record<string, unknown>): FeedPost | null => {
      const title = typeof item.title === 'string' ? decodeEntities(item.title).trim() : '';
      const link = typeof item.link === 'string' ? item.link : '';
      const date = new Date(String(item.pubDate ?? ''));
      if (!title || !link || Number.isNaN(date.valueOf())) return null;
      const html = String(item['content:encoded'] ?? item.description ?? '');
      const words = stripTags(html).split(/\s+/).filter(Boolean).length;
      const thumb = html.match(/<img[^>]+src="([^"]+)"/i)?.[1];
      return {
        title,
        url: normalizeUrl(link),
        date: date.toISOString(),
        excerpt: excerpt(html),
        categories: asArray(item.category as string | string[]).map(String),
        thumbnail: thumb,
        readingMinutes: words ? Math.max(1, Math.round(words / 230)) : undefined,
      };
    })
    .filter((p): p is FeedPost => p !== null);
}

export async function getMediumPosts(): Promise<FeedPost[]> {
  const user = mediumUsername();
  if (!user) return [];
  const result = await cached(`medium-${user}`, 6 * 60 * 60 * 1000, async () =>
    parseMediumFeed(await fetchText(`https://medium.com/feed/@${user}`, { 'User-Agent': 'personal-site-build' })),
  );
  return result?.value ?? [];
}
