// Markdown plugins shared by .md and .mdx content.
// Plain .mjs so astro.config.mjs and the unit tests can both import it.
import { visit } from 'unist-util-visit';

/** [[slug]], [[slug|label]], [[collection/slug]] or [[collection/slug|label]] */
export const WIKILINK_RE = /\[\[([^\]|#]+?)(?:\|([^\]]+?))?\]\]/g;

const COLLECTIONS = new Set(['notes', 'writing', 'research', 'projects']);

/** Resolve a wiki-link target to { collection, slug, path }. Bare slugs point at notes. */
export function resolveWikiTarget(raw) {
  const target = raw.trim().replace(/^\/+|\/+$/g, '');
  const [first, ...rest] = target.split('/');
  const collection = rest.length && COLLECTIONS.has(first) ? first : 'notes';
  const slug = rest.length && COLLECTIONS.has(first) ? rest.join('/') : target;
  return { collection, slug, path: `/${collection}/${slug}/` };
}

/** Every wiki-link target in a markdown source string. */
export function extractWikiLinks(source = '') {
  return [...source.matchAll(WIKILINK_RE)].map((m) => resolveWikiTarget(m[1]));
}

/** remark: turn [[wiki links]] in text into ordinary links with a `wikilink` class. */
export function remarkWikiLinks() {
  return (tree) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index === undefined || !node.value.includes('[[')) return;
      if (parent.type === 'link' || parent.type === 'linkReference') return;
      const parts = [];
      let last = 0;
      for (const m of node.value.matchAll(WIKILINK_RE)) {
        if (m.index > last) parts.push({ type: 'text', value: node.value.slice(last, m.index) });
        const { path, slug } = resolveWikiTarget(m[1]);
        const label = (m[2] ?? slug.split('/').pop().replace(/-/g, ' ')).trim();
        parts.push({
          type: 'link',
          url: path,
          data: { hProperties: { className: ['wikilink'] } },
          children: [{ type: 'text', value: label }],
        });
        last = m.index + m[0].length;
      }
      if (!parts.length) return;
      if (last < node.value.length) parts.push({ type: 'text', value: node.value.slice(last) });
      parent.children.splice(index, 1, ...parts);
      return index + parts.length;
    });
  };
}

/** rehype: prefix root-relative links and images in content with the deploy base path,
 *  and mark external links so they are visually distinguishable. */
export function rehypeSiteLinks(options = {}) {
  const base = (options.base ?? '/').replace(/\/$/, '');
  return (tree) => {
    visit(tree, 'element', (node) => {
      const attr = node.tagName === 'a' ? 'href' : node.tagName === 'img' ? 'src' : null;
      if (!attr) return;
      const value = node.properties?.[attr];
      if (typeof value !== 'string') return;
      if (value.startsWith('/') && !value.startsWith('//')) {
        if (base && !value.startsWith(`${base}/`)) node.properties[attr] = `${base}${value}`;
      } else if (node.tagName === 'a' && /^https?:\/\//.test(value)) {
        const cls = node.properties.className ?? [];
        node.properties.className = [...(Array.isArray(cls) ? cls : [cls]), 'external'];
      }
    });
  };
}
