# Madhusudhanan G — personal website

A personal research site: research, projects, writing, open source, notes, and a `/now` page.
Static, built with Astro. Content lives in Markdown/MDX files, separate from the UI.

## Stack

Astro 7 (static output) · TypeScript · Tailwind CSS 4 · MDX · Content Collections with Zod schemas ·
KaTeX (math, rendered at build) · Shiki (code highlighting, at build) · Pagefind (static search) ·
Satori + resvg (social images) · self-hosted fonts (Newsreader, IBM Plex, Noto Tamil).
No analytics, cookies, trackers or third-party scripts.

Requires **Node 22.22 or newer** (`.nvmrc`). Astro is pinned to 7.4.1 because 7.5 needs Node ≥ 22.23.4;
after upgrading Node you can move to the latest Astro with `npx @astrojs/upgrade`.

## Local development

```bash
npm install
npm run dev        # http://localhost:4321 (live reload; drafts are visible here)
npm run build      # type-check, build to dist/, build the search index
npm run preview    # serve dist/ — use this to try search, which needs the built index
npm test           # unit tests (Vitest)
npm run test:e2e   # browser tests (Playwright) against the built site; run `npm run build` first
```

First time running browser tests: `npx playwright install chromium`.

`node scripts/screenshots.mjs [url] [outDir]` saves full-page screenshots of key pages at three widths in
both themes. `node scripts/check-external-links.mjs` checks every external link in `dist/`.

## Where things live

```
src/
  config/site.ts        name, motto, Tamil signature, email, profile links, Medium, CV, photo
  config/pages.ts       titles and descriptions of fixed pages
  config/taxonomy.ts    categories and statuses
  content.config.ts     content schemas (validated on every build)
  content/
    research/           one .mdx per paper or ongoing line of work
    projects/           one .mdx per project
    writing/            one .md/.mdx per article (or a stub pointing to Medium)
    notes/              one .md per note
    now/index.md        the /now page and the homepage's "Currently exploring"
    opensource.yaml     open-source contributions and highlighted PRs
    changelog.yaml      changes to this site
    reading.yaml        optional reading list (hidden until it has entries)
  lib/                  github.ts, medium.ts, content.ts, markdown plugins, cache
  components/ layouts/ pages/ styles/
public/                 favicon, images/, documents/
tests/unit, tests/e2e
```

## Publishing content

Every content type is one file. The build fails with a clear message if a field is missing or wrong.
Files and entries marked `draft: true` show in `npm run dev` only.

**A research paper** — `src/content/research/my-paper.mdx`:

```yaml
---
title: …
summary: One accessible paragraph for listings.
abstract: The verbatim abstract (optional).
authors:
  - { name: Madhusudhanan G, me: true, affiliation: Vellore Institute of Technology }
  - { name: A. Coauthor }
status: preprint        # exploring | experimenting | in-progress | preprint | under-review | published
date: 2027-01-15
venue: arXiv preprint
identifier: arXiv:2701.00001 [cs.CL]
question: The research question in one or two sentences.
links: { paper: https://…, code: https://…, data: https://… }
bibtex: |-
  @misc{…}
related: [some-note-slug]   # notes in src/content/notes
featured: true              # show under "Selected work" on the homepage
---
## Methodology
## Findings
## Limitations
```

Preprints are always labelled "not peer reviewed". Ongoing work (`exploring`, `experimenting`,
`in-progress`) is listed separately and shows its question, not results.

**A project** — `src/content/projects/name.mdx`: `title`, `tagline`, `categories` (any of AI Safety,
Machine Learning, Infrastructure, Robotics, NLP, Experimental), `status` (active | maintained | paused |
archived), `started`, `stack`, `links: { code, demo, package, docs }`, `featured`, `order`. Suggested body
sections: The problem, Technical approach, Architecture, Engineering decisions, Challenges, Verified
results, Limitations, What I learned, What comes next. Diagrams:

```mdx
import Pipeline from '../../components/Pipeline.astro';
<Pipeline caption="…" steps={['Input', ['Check A', 'Check B'], 'Decision']} />
```

The existing project pages leave `{/* Why I built it */}` and `{/* What I learned */}` comments where
only you can write the text.

**An article** — `src/content/writing/slug.mdx`: `title`, `description`, `date`, `category`
(deep-dive | research-reflection | paper-explainer | engineering | essay), `tags`, `lang` (`en` or `ta`).
Math (`$…$`, `$$…$$`), code blocks, tables, footnotes (`[^1]`), wiki links and diagrams all work. A table of
contents appears for posts with four or more headings (override with `toc: true/false`).
`src/content/writing/formatting-reference.mdx` shows every element; it is a draft, so it never ships.

**A note** — `src/content/notes/slug.md`: `title`, `category`, `maturity` (seedling | growing |
evergreen), `created`, optional `updated`. Link with `[[other-note]]`, `[[other-note|label]]`, or
`[[projects/tamillm]]` / `[[research/slug]]` / `[[writing/slug]]`. Backlinks are computed automatically, and
a broken wiki link fails the build.

**Tamil content** — set `lang: ta` in the frontmatter. Tamil fonts load only where Tamil text appears.

**/now** — edit `src/content/now/index.md`; update `updated:`. The `exploring:` list feeds the homepage.

**Open source** — add or edit entries in `src/content/opensource.yaml`. Merged-PR counts and the full PR
list are fetched from GitHub's public API at build time (cached for a day in `.cache/`). If GitHub can't be
reached, the page uses `recorded.merged` and its `asOf` date. Set `GITHUB_TOKEN` to avoid rate limits.

## Adding your Medium account

1. In `src/config/site.ts`, set `profiles.medium` to your profile URL, e.g. `https://medium.com/@yourname`.
2. Rebuild. Posts from `https://medium.com/feed/@yourname` appear on /writing and the homepage, linking to
   Medium (previews only — articles are not copied). The feed is cached for six hours; if Medium is down,
   the last good copy is used, and with no copy the section simply shows native posts.
3. Medium's feed only contains your latest ~10 posts. To keep older ones listed, add a stub in
   `src/content/writing/` with `external: { url: https://medium.com/…, platform: medium }` and no body.

Thumbnails are off by default (they load from Medium's CDN); turn on with `medium.showThumbnails: true`.

## Deployment

The site is static: any host that serves `dist/` works. Configure with environment variables:

| Variable      | Meaning                                                   | Default                         |
| ------------- | --------------------------------------------------------- | ------------------------------- |
| `SITE_URL`    | Public origin, for canonical URLs, sitemap, RSS, OG       | `https://madhumasa84.github.io` |
| `BASE_PATH`   | Sub-path, e.g. `/portfolio` for a GitHub Pages project    | `/`                             |
| `GITHUB_TOKEN`| Optional, raises the GitHub API limit during builds       | —                               |
| `OFFLINE`     | `1` skips all network fetches and uses cached/recorded data | `0`                           |

- **GitHub Pages** (current setup): `.github/workflows/deploy.yml` tests, builds with
  `BASE_PATH=/portfolio` and deploys on every push to `main`. In the repository settings, Pages → Source
  must be "GitHub Actions". The site will be at `https://madhumasa84.github.io/portfolio/`.
- **Vercel / Netlify / Cloudflare Pages**: build command `npm run build`, output directory `dist`, Node 22,
  and set `SITE_URL` to your domain. Leave `BASE_PATH` unset.

## Configuration still needed

- **Medium** profile URL (above), if you want the feed.
- **CV PDF** — the CV link points to `/cv/`, a public-safe HTML CV (no phone number) that prints cleanly.
  To also offer a PDF, put it in `public/documents/` and set `cv.pdf` in `site.ts`.
- **Photo** — put it in `public/images/` and set `photo` in `site.ts`.
- **Custom domain** — set `SITE_URL` (and drop `BASE_PATH`) in the workflow or host settings.

## License

Code: MIT. Writing and research content: © Madhusudhanan G.
