import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseMediumFeed, excerpt, decodeEntities, normalizeUrl } from '../../src/lib/medium';

const xml = readFileSync(new URL('../fixtures/medium-feed.xml', import.meta.url), 'utf8');

describe('parseMediumFeed', () => {
  const posts = parseMediumFeed(xml);

  it('keeps valid items and drops ones without a date', () => {
    expect(posts.map((p) => p.title)).toEqual(['First & finest post', 'தமிழ் பதிவு']);
  });

  it('strips tracking query strings from links', () => {
    expect(posts[0].url).toBe('https://medium.com/@test/first-post-abc123');
  });

  it('extracts categories, thumbnail, date and a paragraph excerpt', () => {
    expect(posts[0].categories).toEqual(['ai-safety', 'llm']);
    expect(posts[0].thumbnail).toBe('https://cdn-images-1.medium.com/max/1024/x.png');
    expect(posts[0].date).toBe('2026-11-03T10:00:00.000Z');
    expect(posts[0].excerpt).toBe('This is the opening paragraph with bold text & an entity. Second paragraph.');
    expect(posts[0].readingMinutes).toBe(1);
  });

  it('handles Tamil text', () => {
    expect(posts[1].excerpt).toBe('வணக்கம்.');
  });

  it('returns an empty list for a feed with no items or bad XML', () => {
    expect(parseMediumFeed('<rss><channel></channel></rss>')).toEqual([]);
    expect(parseMediumFeed('not xml')).toEqual([]);
  });
});

describe('helpers', () => {
  it('truncates excerpts at a word boundary', () => {
    const out = excerpt(`<p>${'word '.repeat(100)}</p>`, 40);
    expect(out.length).toBeLessThanOrEqual(41);
    expect(out.endsWith('word…')).toBe(true);
  });
  it('drops a leading Subtitle: label', () => {
    expect(excerpt('<p>Subtitle: A deep dive.</p>')).toBe('A deep dive.');
  });
  it('decodes named and numeric entities', () => {
    expect(decodeEntities('&amp; &#39; &#x2014; &lt;')).toBe("& ' — <");
  });
  it('normalizes URLs', () => {
    expect(normalizeUrl('https://x.com/a/?q=1')).toBe('https://x.com/a');
  });
});
