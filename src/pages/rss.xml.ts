import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { site as person } from '../config/site';
import { nativeArticles, entryPath } from '../lib/content';
import { url } from '../lib/url';

// Native articles only. Posts published on Medium have their own feed there.
export const GET: APIRoute = async ({ site }) => {
  const articles = (await nativeArticles()).filter((a) => !a.data.draft);
  return rss({
    title: `${person.name} — Writing`,
    description: person.description,
    site: new URL(url('/'), site).href,
    items: articles.map((a) => ({
      title: a.data.title,
      description: a.data.description,
      pubDate: a.data.date,
      link: url(entryPath('writing', a.id)),
      categories: [a.data.category, ...a.data.tags],
    })),
    customData: '<language>en</language>',
  });
};
