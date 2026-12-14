import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const calendarUrl = 'https://github-contributions-api.jogruber.de/v4/**';
test.beforeEach(async ({ page }) => {
  // Keep the full-site checks independent of third-party availability.
  await page.route(calendarUrl, route => route.fulfill({ status: 200, json: {} }));
});

test('calendar refreshes and retains the last valid year after an incomplete response', async ({ page }) => {
  const contributions = Array.from({ length: 365 }, (_, i) => ({
    date: new Date(Date.UTC(2099, 0, i + 1)).toISOString().slice(0, 10),
    count: 1, level: 1,
  }));
  let requests = 0;
  await page.clock.install();
  await page.route(calendarUrl, route => {
    requests++;
    contributions[0].count = requests;
    return route.fulfill({ json: { contributions: requests > 2 ? [] : contributions } });
  });
  await page.goto('');
  const total = page.locator('[data-total]');
  await expect(total).toContainText('365 contributions');
  await page.clock.fastForward(300000);
  await expect(total).toContainText('366 contributions');
  await page.clock.fastForward(300000);
  await expect.poll(() => requests).toBe(3);
  await expect(total).toContainText('366 contributions');
  await expect(page.locator('.calendar i')).toHaveCount(365);
});

// Every page listed in the sitemap, plus pages kept out of it.
async function sitePaths(page: Page): Promise<string[]> {
  const res = await page.request.get('sitemap-0.xml');
  const xml = await res.text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  return [...new Set([...paths, '/reading/'])].map((p) => p.replace(/^\/portfolio/, ''));
}

const rel = (p: string) => p.replace(/^\//, '');

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

for (const theme of ['light', 'dark'] as const) {
  test(`every page: loads, no console errors, no overflow, no axe violations (${theme})`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ colorScheme: theme });
    const errors = watchErrors(page);
    const failures: string[] = [];
    for (const p of await sitePaths(page)) {
      const res = await page.goto(rel(p));
      expect(res?.status(), p).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expect(page.locator('h1')).toHaveCount(1);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 1) failures.push(`${p}: horizontal overflow ${overflow}px`);
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      for (const v of axe.violations) failures.push(`${p}: ${v.id} — ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(', ')}`);
    }
    expect(errors, 'console errors').toEqual([]);
    expect(failures).toEqual([]);
  });
}

test('internal links, anchors, canonical URLs and social images resolve', async ({ page }) => {
  test.setTimeout(180_000);
  const siteHost = new URL(process.env.SITE_URL ?? 'https://madhumasa84.github.io').host;
  const checked = new Map<string, number>();
  const broken: string[] = [];
  for (const p of await sitePaths(page)) {
    await page.goto(rel(p));
    const here = new URL(page.url());
    const refs = await page.$$eval('a[href], link[rel=canonical], meta[property="og:image"]', (els) =>
      els.map((e) => e.getAttribute('href') ?? e.getAttribute('content') ?? ''),
    );
    for (const raw of refs) {
      const u = new URL(raw, here);
      if (u.host !== here.host && u.host !== siteHost) continue; // external: checked separately
      const local = new URL(u.pathname, here.origin);
      if (!checked.has(local.pathname)) checked.set(local.pathname, (await page.request.get(local.href)).status());
      if (checked.get(local.pathname) !== 200) broken.push(`${p} → ${local.pathname} (${checked.get(local.pathname)})`);
      if (u.hash && local.pathname === here.pathname) {
        const id = decodeURIComponent(u.hash.slice(1));
        if ((await page.locator(`[id="${id}"]`).count()) === 0) broken.push(`${p} → missing #${id}`);
      }
    }
  }
  expect(broken).toEqual([]);
});

test('structured data parses', async ({ page }) => {
  for (const p of ['/', '/about/', '/research/visible-reasoning-ipi-monitorability/']) {
    await page.goto(rel(p));
    const blocks = await page.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => x.textContent ?? ''));
    expect(blocks.length, p).toBeGreaterThan(0);
    for (const b of blocks) expect(() => JSON.parse(b)).not.toThrow();
  }
  await page.goto(rel('/research/visible-reasoning-ipi-monitorability/'));
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent())!);
  expect(ld['@type']).toBe('ScholarlyArticle');
  expect(ld.creativeWorkStatus).toBe('preprint');
});

test('theme toggle switches and persists across pages', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.goto(rel('/research/'));
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('search opens from the keyboard and finds the preprint', async ({ page }, info) => {
  test.skip(info.project.name === 'mobile', 'keyboard shortcut is a desktop affordance; covered by the button test');
  await page.goto('');
  await page.keyboard.press('/');
  const dialog = page.getByRole('dialog', { name: 'Search the site' });
  await expect(dialog).toBeVisible();
  await page.getByRole('searchbox').fill('monitorability');
  const first = dialog.locator('[data-search-results] a').first();
  await expect(first).toBeVisible();
  await expect(dialog.locator('[data-search-results]')).toContainText('Visible Reasoning');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Control+k');
  await expect(dialog).toBeVisible();
});

test('search button works and results navigate', async ({ page }) => {
  await page.goto('');
  await page.getByRole('button', { name: /Search/ }).click();
  await page.getByRole('searchbox').fill('trigrams');
  const link = page.locator('[data-search-results] a').first();
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/character-trigrams-for-tamil|tamillm|calibrating/);
});

test('mobile menu opens, closes with Escape and navigates', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'menu is only shown on narrow screens');
  await page.goto('');
  const menu = page.locator('[data-mobile-menu] summary');
  await menu.click();
  const panel = page.locator('[data-mobile-menu] nav');
  await expect(panel).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await menu.click();
  await panel.getByRole('link', { name: 'Notes' }).click();
  await expect(page).toHaveURL(/\/notes\/$/);
  await expect(page.locator('h1')).toHaveText('Notes');
});

test('project filter narrows the list and reflects in the URL', async ({ page }) => {
  await page.goto(rel('/projects/'));
  const rows = page.locator('#project-list > li:visible');
  await expect(rows).toHaveCount(3);
  await page.getByRole('button', { name: /^NLP/ }).click();
  await expect(rows).toHaveCount(1);
  await expect(page).toHaveURL(/category=nlp/);
  await page.reload();
  await expect(rows).toHaveCount(1);
  await page.getByRole('button', { name: 'All' }).click();
  await expect(rows).toHaveCount(3);
});

test('notes have working wiki links and backlinks', async ({ page }) => {
  await page.goto(rel('/notes/character-trigrams-for-tamil/'));
  const wiki = page.locator('.prose a.wikilink', { hasText: 'calibrating near duplicate thresholds' });
  await expect(wiki).toHaveCount(1);
  await wiki.click();
  await expect(page.locator('h1')).toContainText('Calibrating');
  await expect(page.getByRole('region', { name: 'Linked from' })).toContainText('Character trigrams for Tamil');
});

test('Tamil renders with a Tamil font and lang attribute', async ({ page }) => {
  await page.goto('');
  const sig = page.locator('main [lang="ta"]').first();
  await expect(sig).toHaveText('எல்லையின்மை');
  const family = await sig.evaluate((el) => getComputedStyle(el).fontFamily);
  expect(family).toContain('Noto Serif Tamil');
  await page.evaluate(() => document.fonts.ready);
  const loaded = await page.evaluate(() => [...document.fonts].some((f) => f.family.includes('Noto Serif Tamil') && f.status === 'loaded'));
  expect(loaded).toBe(true);
});

test('preprint is never presented as peer reviewed', async ({ page }) => {
  for (const p of ['/', '/research/', '/research/visible-reasoning-ipi-monitorability/', '/cv/']) {
    await page.goto(rel(p));
    await expect(page.locator('main')).toContainText(/not peer reviewed/i);
  }
});

test('the public CV has no phone number', async ({ page }) => {
  await page.goto(rel('/cv/'));
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/\+91|\d{5}\s?\d{5}/);
});

test('RSS feed is valid XML', async ({ request }) => {
  const res = await request.get('rss.xml');
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body).toContain('<rss');
  expect(body).not.toContain('Formatting reference');
});
