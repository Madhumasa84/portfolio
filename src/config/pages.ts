// Titles and descriptions of the fixed pages. Used for <head> metadata and social images.
import { site } from './site';

export interface PageMeta {
  title: string;
  description: string;
}

export const pages = {
  '/': { title: site.name, description: site.description },
  '/research/': {
    title: 'Research',
    description: 'Preprints, ongoing research and open questions on monitorability, multilingual AI safety and agent security.',
  },
  '/projects/': { title: 'Projects', description: 'Systems I have built — agent safety tooling, small vision models and Tamil datasets.' },
  '/writing/': { title: 'Writing', description: 'Essays, technical deep dives and research reflections.' },
  '/open-source/': { title: 'Open source', description: 'Merged contributions to AI agent security and LLM inference infrastructure.' },
  '/notes/': { title: 'Notes', description: 'A digital garden of evolving notes, research questions and small experiments.' },
  '/about/': { title: 'About', description: `About ${site.name}: a student, researcher and engineer from Tamil Nadu.` },
  '/now/': { title: 'Now', description: 'What I am working on, building and thinking about at the moment.' },
  '/cv/': { title: 'CV', description: `Curriculum vitae of ${site.name}.` },
  '/colophon/': { title: 'Colophon', description: 'How this website is made.' },
  '/changelog/': { title: 'Changelog', description: 'How this website has changed over time.' },
  '/reading/': { title: 'Reading list', description: 'Papers, books and essays worth returning to.' },
} satisfies Record<string, PageMeta>;

export type StaticPath = keyof typeof pages;

/** Key for the generated social image of a site path: "/" → "index", "/notes/x/" → "notes/x". */
export const ogKey = (path: string) => path.replace(/^\/|\/$/g, '') || 'index';
