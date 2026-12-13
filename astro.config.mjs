// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { readFileSync } from 'node:fs';
import { remarkWikiLinks, rehypeSiteLinks } from './src/lib/markdown-plugins.mjs';

// Where the site is served from. GitHub Pages project sites live under a sub-path
// (BASE_PATH=/portfolio); Vercel, Netlify and Cloudflare Pages serve from "/".
const site = process.env.SITE_URL || 'https://madhumasa84.github.io';
const base = process.env.BASE_PATH || '/';
// The reading list page exists but stays out of the sitemap until it has entries.
const readingListEmpty = !/^- id:/m.test(readFileSync('./src/content/reading.yaml', 'utf8'));

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/og/') && !page.endsWith('/404/') && !(readingListEmpty && page.endsWith('/reading/')),
    }),
  ],
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, remarkWikiLinks],
      rehypePlugins: [[rehypeKatex, { strict: false }], [rehypeSiteLinks, { base }]],
    }),
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      defaultColor: false,
      wrap: false,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
