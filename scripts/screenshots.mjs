// Capture full-page screenshots of key pages at three viewport widths and both themes.
// Usage: node scripts/screenshots.mjs [baseUrl] [outDir]
import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';

const base = process.argv[2] ?? 'http://127.0.0.1:4321';
const out = process.argv[3] ?? 'test-results/screens';
const paths = (process.env.PAGES ?? '/,/research/,/research/visible-reasoning-ipi-monitorability/,/projects/,/projects/jev-reflex/,/open-source/,/notes/,/notes/character-trigrams-for-tamil/,/about/,/now/,/cv/,/writing/,/writing/formatting-reference/').split(',');
const viewports = { desktop: { width: 1440, height: 900 }, tablet: { width: 820, height: 1180 }, mobile: { width: 390, height: 844 } };
const themes = (process.env.THEMES ?? 'light,dark').split(',');
const only = process.env.VIEWPORTS?.split(',');

await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch();
for (const [name, viewport] of Object.entries(viewports)) {
  if (only && !only.includes(name)) continue;
  for (const theme of themes) {
    const ctx = await browser.newContext({ viewport, colorScheme: theme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    for (const p of paths) {
      await page.goto(base + p, { waitUntil: 'networkidle' });
      const file = `${out}/${name}-${theme}-${p.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'home'}.png`;
      await page.screenshot({ path: file, fullPage: true });
    }
    if (errors.length) console.log(`[${name}/${theme}] console errors:\n  ${errors.join('\n  ')}`);
    await ctx.close();
  }
}
await browser.close();
console.log(`saved to ${out}`);
