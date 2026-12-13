import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { RESEARCH_STATUS, PROJECT_CATEGORIES, PROJECT_STATUS, WRITING_CATEGORIES, NOTE_CATEGORIES, NOTE_MATURITY, PR_TYPES } from './config/taxonomy';

const lang = z.enum(['en', 'ta']).default('en');
const tags = z.array(z.string()).default([]);


const research = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    /** Accessible one-paragraph summary shown on listings. */
    summary: z.string(),
    /** Verbatim abstract, when the work has one. */
    abstract: z.string().optional(),
    authors: z.array(z.object({ name: z.string(), me: z.boolean().default(false), affiliation: z.string().optional() })).min(1),
    status: z.enum(RESEARCH_STATUS),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    /** e.g. "arXiv preprint". Never call a preprint peer-reviewed. */
    venue: z.string().optional(),
    identifier: z.string().optional(),
    question: z.string(),
    links: z
      .object({ paper: z.url(), code: z.url(), data: z.url(), slides: z.url() })
      .partial()
      .default({}),
    bibtex: z.string().optional(),
    related: z.array(reference('notes')).default([]),
    tags,
    lang,
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    categories: z.array(z.enum(PROJECT_CATEGORIES)).min(1),
    status: z.enum(PROJECT_STATUS),
    started: z.coerce.date().optional(),
    updated: z.coerce.date().optional(),
    stack: z.array(z.string()).default([]),
    license: z.string().optional(),
    links: z
      .object({ code: z.url(), demo: z.url(), package: z.url(), docs: z.url() })
      .partial()
      .default({}),
    featured: z.boolean().default(false),
    order: z.number().default(100),
    lang,
    draft: z.boolean().default(false),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.enum(WRITING_CATEGORIES),
    tags,
    lang,
    /** Set for posts published elsewhere (e.g. Medium). The entry then has no body and links out. */
    external: z.object({ url: z.url(), platform: z.enum(['medium', 'other']).default('other') }).optional(),
    /** Show a table of contents. Defaults to on for posts with four or more headings. */
    toc: z.boolean().optional(),
    draft: z.boolean().default(false),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    category: z.enum(NOTE_CATEGORIES),
    maturity: z.enum(NOTE_MATURITY),
    created: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags,
    lang,
    draft: z.boolean().default(false),
  }),
});

const now = defineCollection({
  loader: glob({ pattern: 'index.md', base: './src/content/now' }),
  schema: z.object({
    updated: z.coerce.date(),
    /** Shown on the homepage as "Currently exploring". */
    exploring: z.array(z.object({ topic: z.string(), note: z.string().optional(), href: z.string().optional() })).default([]),
  }),
});

const opensource = defineCollection({
  loader: file('src/content/opensource.yaml'),
  schema: z.object({
    name: z.string(),
    repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
    area: z.string(),
    context: z.string(),
    order: z.number().default(100),
    /** Verified count from GitHub on `asOf`. Used when the build cannot reach GitHub. */
    recorded: z.object({ merged: z.number().int().nonnegative(), asOf: z.coerce.date() }),
    highlights: z
      .array(
        z.object({
          number: z.number().int(),
          title: z.string(),
          type: z.enum(PR_TYPES),
          merged: z.coerce.date(),
          context: z.string(),
        }),
      )
      .default([]),
  }),
});

const reading = defineCollection({
  loader: file('src/content/reading.yaml'),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    url: z.url().optional(),
    kind: z.enum(['paper', 'book', 'essay', 'other']).default('paper'),
    status: z.enum(['reading', 'read', 'queued']).default('read'),
    note: z.string().optional(),
  }),
});

const changelog = defineCollection({
  loader: file('src/content/changelog.yaml'),
  schema: z.object({ date: z.coerce.date(), summary: z.string() }),
});

export const collections = { research, projects, writing, notes, now, opensource, reading, changelog };
