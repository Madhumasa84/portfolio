// Social sharing images, one per page, generated at build time.
import fs from 'node:fs/promises';
import path from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { site } from '../../config/site';
import { pages, ogKey } from '../../config/pages';
import { researchEntries, projectEntries, nativeArticles, noteEntries, entryPath, labels } from '../../lib/content';

const font = (pkg: string, file: string) => fs.readFile(path.resolve('node_modules', pkg, 'files', file));

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 500; style: 'normal' | 'italic' }[]> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all([
    font('@fontsource/newsreader', 'newsreader-latin-500-normal.woff').then((data) => ({ name: 'Newsreader', data, weight: 500 as const, style: 'normal' as const })),
    font('@fontsource/newsreader', 'newsreader-latin-400-italic.woff').then((data) => ({ name: 'Newsreader', data, weight: 400 as const, style: 'italic' as const })),
    font('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff').then((data) => ({ name: 'Plex Mono', data, weight: 400 as const, style: 'normal' as const })),
    font('@fontsource/noto-serif-tamil', 'noto-serif-tamil-tamil-500-normal.woff').then((data) => ({ name: 'Noto Serif Tamil', data, weight: 500 as const, style: 'normal' as const })),
  ]));

type Card = {
  title: string;
  kicker: string;
};

export const getStaticPaths = (async () => {
  const cards: [string, Card][] = Object.entries(pages).map(([path, meta]) => [
    ogKey(path),
    path === '/' ? { title: site.motto, kicker: '' } : { title: meta.title, kicker: '' },
  ]);
  for (const r of await researchEntries())
    cards.push([ogKey(entryPath('research', r.id)), { title: r.data.title, kicker: `Research · ${labels.researchStatus[r.data.status]}` }]);
  for (const p of await projectEntries()) cards.push([ogKey(entryPath('projects', p.id)), { title: p.data.title, kicker: `Project · ${p.data.categories.join(', ')}` }]);
  for (const a of await nativeArticles()) cards.push([ogKey(entryPath('writing', a.id)), { title: a.data.title, kicker: `Writing · ${labels.writingCategory[a.data.category]}` }]);
  for (const n of await noteEntries()) cards.push([ogKey(entryPath('notes', n.id)), { title: n.data.title, kicker: `Note · ${labels.maturity[n.data.maturity]}` }]);
  return cards.map(([key, card]) => ({ params: { path: key }, props: card }));
}) satisfies GetStaticPaths;

const h = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style, children } });

export const GET: APIRoute = async ({ props }) => {
  const { title, kicker } = props as Card;
  const isHome = !kicker && title === site.motto;
  const size = title.length > 90 ? 50 : title.length > 55 ? 60 : 76;
  const tree = h(
    'div',
    { width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '72px 80px', background: '#F8F7F2', color: '#191919' },
    [
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: 'Plex Mono', fontSize: 22, color: '#666666', letterSpacing: 1 }, [
        h('div', { display: 'flex' }, kicker.toUpperCase() || ' '),
        h('div', { display: 'flex', width: 56, height: 4, background: '#48634C' }),
      ]),
      h('div', { display: 'flex', fontFamily: 'Newsreader', fontStyle: isHome ? 'italic' : 'normal', fontWeight: isHome ? 400 : 500, fontSize: size, lineHeight: 1.12, letterSpacing: -1, maxWidth: 1000 }, title),
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '2px solid #E3E1DA', paddingTop: 28 }, [
        h('div', { display: 'flex', fontFamily: 'Newsreader', fontSize: 34 }, site.name),
        h('div', { display: 'flex', fontFamily: 'Noto Serif Tamil', fontSize: 30, color: '#48634C' }, site.signature.ta),
      ]),
    ],
  );
  const svg = await satori(tree as Parameters<typeof satori>[0], { width: 1200, height: 630, fonts: await loadFonts() });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
