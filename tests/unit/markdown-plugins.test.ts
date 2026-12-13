import { describe, expect, it } from 'vitest';
import { extractWikiLinks, resolveWikiTarget, remarkWikiLinks, rehypeSiteLinks } from '../../src/lib/markdown-plugins.mjs';

describe('wiki links', () => {
  it('resolves bare slugs to notes and prefixed slugs to their collection', () => {
    expect(resolveWikiTarget('character-trigrams-for-tamil').path).toBe('/notes/character-trigrams-for-tamil/');
    expect(resolveWikiTarget('projects/tamillm').path).toBe('/projects/tamillm/');
    expect(resolveWikiTarget('unknown/thing').path).toBe('/notes/unknown/thing/');
  });

  it('extracts every target from a source string', () => {
    const src = 'See [[a]], [[research/b|the paper]] and [[c]].';
    expect(extractWikiLinks(src).map((t) => t.path)).toEqual(['/notes/a/', '/research/b/', '/notes/c/']);
  });

  it('rewrites text nodes into links with labels', () => {
    const tree = { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', value: 'x [[my-note]] y [[projects/p|label]]' }] }] };
    (remarkWikiLinks() as (t: unknown) => void)(tree);
    const kids = (tree.children[0] as { children: { type: string; url?: string; value?: string; children?: { value: string }[] }[] }).children;
    expect(kids.map((k) => k.type)).toEqual(['text', 'link', 'text', 'link']);
    expect(kids[1].url).toBe('/notes/my-note/');
    expect(kids[1].children?.[0].value).toBe('my note');
    expect(kids[3].children?.[0].value).toBe('label');
  });
});

describe('rehypeSiteLinks', () => {
  const run = (base: string, href: string) => {
    const node = { type: 'element', tagName: 'a', properties: { href } as Record<string, unknown>, children: [] };
    (rehypeSiteLinks({ base }) as (t: unknown) => void)({ type: 'root', children: [node] });
    return node.properties;
  };
  it('prefixes root-relative links with the base path once', () => {
    expect(run('/portfolio', '/notes/x/').href).toBe('/portfolio/notes/x/');
    expect(run('/portfolio', '/portfolio/notes/x/').href).toBe('/portfolio/notes/x/');
    expect(run('/', '/notes/x/').href).toBe('/notes/x/');
  });
  it('marks external links', () => {
    expect(run('/', 'https://arxiv.org/abs/1').className).toEqual(['external']);
  });
});
