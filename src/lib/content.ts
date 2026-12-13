import { getCollection, type CollectionEntry } from 'astro:content';
import { extractWikiLinks } from './markdown-plugins.mjs';
import { getMediumPosts, normalizeUrl } from './medium';
import { site } from '../config/site';

type Linkable = 'research' | 'projects' | 'writing' | 'notes';

const SHOW_DRAFTS = import.meta.env.DEV;

/** Entries of a collection, without drafts in production builds. */
export async function published<C extends Linkable>(c: C): Promise<CollectionEntry<C>[]> {
  return getCollection(c, (e: CollectionEntry<Linkable>) => SHOW_DRAFTS || !e.data.draft) as Promise<CollectionEntry<C>[]>;
}

export const entryPath = (collection: Linkable, id: string) => `/${collection}/${id}/`;

const byDateDesc = (a: Date, b: Date) => b.valueOf() - a.valueOf();

export async function researchEntries() {
  return (await published('research')).sort((a, b) => byDateDesc(a.data.date, b.data.date));
}

export async function projectEntries() {
  return (await published('projects')).sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export async function noteEntries() {
  return (await published('notes')).sort((a, b) =>
    byDateDesc(a.data.updated ?? a.data.created, b.data.updated ?? b.data.created),
  );
}

/** Native articles (with a body on this site), newest first. */
export async function nativeArticles() {
  return (await published('writing')).filter((e) => !e.data.external).sort((a, b) => byDateDesc(a.data.date, b.data.date));
}

export function readingMinutes(body = ''): number {
  const text = body
    .replace(/^import .*$/gm, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 230));
}

export interface WritingItem {
  title: string;
  date: Date;
  excerpt: string;
  category?: string;
  tags: string[];
  lang: 'en' | 'ta';
  href: string;
  external: boolean;
  platform?: string;
  readingMinutes?: number;
  thumbnail?: string;
  draft: boolean;
}

/** Native articles, curated external entries and the Medium feed, deduplicated and newest first. */
export async function writingItems(): Promise<WritingItem[]> {
  const entries = await published('writing');
  const items: WritingItem[] = entries.map((e) => ({
    title: e.data.title,
    date: e.data.date,
    excerpt: e.data.description,
    category: e.data.category,
    tags: e.data.tags,
    lang: e.data.lang,
    href: e.data.external?.url ?? entryPath('writing', e.id),
    external: Boolean(e.data.external),
    platform: e.data.external?.platform,
    readingMinutes: e.data.external ? undefined : readingMinutes(e.body),
    draft: e.data.draft,
  }));

  const curated = new Set(items.filter((i) => i.external).map((i) => normalizeUrl(i.href)));
  for (const p of await getMediumPosts()) {
    if (curated.has(normalizeUrl(p.url))) continue;
    items.push({
      title: p.title,
      date: new Date(p.date),
      excerpt: p.excerpt,
      tags: p.categories,
      lang: /[஀-௿]/.test(p.title) ? 'ta' : 'en',
      href: p.url,
      external: true,
      platform: 'medium',
      readingMinutes: p.readingMinutes,
      thumbnail: site.medium.showThumbnails ? p.thumbnail : undefined,
      draft: false,
    });
  }
  return items.sort((a, b) => byDateDesc(a.date, b.date));
}

export interface LinkRef {
  title: string;
  href: string;
  collection: Linkable;
}

let backlinkCache: Promise<Map<string, LinkRef[]>> | undefined;

/** Map of site path → entries that wiki-link to it. Also fails the build on a broken wiki link. */
export function backlinks(): Promise<Map<string, LinkRef[]>> {
  backlinkCache ??= (async () => {
    const all = (await Promise.all((['research', 'projects', 'writing', 'notes'] as const).map(async (c) =>
      (await published(c)).map((e) => ({ c, e })),
    ))).flat();
    const known = new Set(all.map(({ c, e }) => entryPath(c, e.id)));
    const map = new Map<string, LinkRef[]>();
    const broken: string[] = [];
    for (const { c, e } of all) {
      const from = entryPath(c, e.id);
      for (const t of extractWikiLinks(e.body)) {
        if (!known.has(t.path)) {
          broken.push(`${from} → [[${t.collection}/${t.slug}]]`);
          continue;
        }
        if (t.path === from) continue;
        const list = map.get(t.path) ?? [];
        if (!list.some((l) => l.href === from)) list.push({ title: e.data.title, href: from, collection: c });
        map.set(t.path, list);
      }
    }
    if (broken.length) {
      const msg = `Broken wiki links:\n  ${broken.join('\n  ')}`;
      if (import.meta.env.DEV) console.warn(msg);
      else throw new Error(msg);
    }
    return map;
  })();
  return backlinkCache;
}

export const labels = {
  researchStatus: {
    exploring: 'Exploring',
    experimenting: 'Experimenting',
    'in-progress': 'In progress',
    preprint: 'Preprint',
    'under-review': 'Under review',
    published: 'Published',
  },
  writingCategory: {
    'deep-dive': 'Technical deep dive',
    'research-reflection': 'Research reflection',
    'paper-explainer': 'Paper explained',
    engineering: 'Engineering',
    essay: 'Essay',
  },
  noteCategory: {
    papers: 'Papers I’m reading',
    'research-questions': 'Research questions',
    til: 'Learned today',
    'ml-experiments': 'ML experiments',
    ideas: 'Ideas worth exploring',
    engineering: 'Engineering',
    tamil: 'Tamil',
    reflections: 'Reflections',
  },
  maturity: { seedling: 'Seedling', growing: 'Growing', evergreen: 'Evergreen' },
  projectStatus: { active: 'Active', maintained: 'Maintained', paused: 'Paused', archived: 'Archived' },
} as const;

let readingCount: Promise<number> | undefined;
/** Whether the optional reading list has entries (checked once per build, so an empty list warns once). */
export const hasReadingList = async () => ((readingCount ??= getCollection('reading').then((r) => r.length)), (await readingCount) > 0);
