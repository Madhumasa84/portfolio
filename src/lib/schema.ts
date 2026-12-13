// Schema.org JSON-LD builders.
import { site } from '../config/site';

const siteUrl = () => new URL(import.meta.env.BASE_URL, import.meta.env.SITE).href;

export function personLd() {
  return {
    '@type': 'Person',
    '@id': `${siteUrl()}#person`,
    name: site.name,
    url: siteUrl(),
    email: `mailto:${site.email}`,
    description: site.description,
    address: { '@type': 'PostalAddress', addressLocality: 'Vellore', addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
    affiliation: { '@type': 'CollegeOrUniversity', name: 'Vellore Institute of Technology' },
    sameAs: Object.values(site.profiles).filter(Boolean),
    knowsLanguage: ['en', 'ta'],
  };
}

const author = () => ({ '@type': 'Person', '@id': `${siteUrl()}#person`, name: site.name, url: siteUrl() });

export function articleLd(o: { title: string; description: string; url: string; published: Date; modified?: Date; lang: string; image: string }) {
  return {
    '@type': 'Article',
    headline: o.title,
    description: o.description,
    url: o.url,
    mainEntityOfPage: o.url,
    datePublished: o.published.toISOString(),
    dateModified: (o.modified ?? o.published).toISOString(),
    inLanguage: o.lang,
    image: o.image,
    author: author(),
  };
}

export function scholarlyLd(o: {
  title: string;
  abstract: string;
  url: string;
  date: Date;
  authors: { name: string; me: boolean; affiliation?: string }[];
  paper?: string;
  code?: string;
  identifier?: string;
  status: string;
}) {
  return {
    '@type': 'ScholarlyArticle',
    headline: o.title,
    name: o.title,
    abstract: o.abstract,
    url: o.url,
    datePublished: o.date.toISOString().slice(0, 10),
    creativeWorkStatus: o.status,
    author: o.authors.map((a) => (a.me ? author() : { '@type': 'Person', name: a.name })),
    ...(o.paper ? { sameAs: o.paper } : {}),
    ...(o.identifier ? { identifier: o.identifier } : {}),
    ...(o.code ? { isBasedOn: o.code } : {}),
  };
}
