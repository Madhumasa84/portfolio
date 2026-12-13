// Everything about the person and their public profiles lives here.
// Edit this file to change links, the public email, or to switch on Medium.

export const site = {
  name: 'Madhusudhanan G',
  motto: 'Where there is a will, there is a way.',
  tagline: 'Curiosity without boundaries.',
  /** Tamil signature used in the header, footer and social images. */
  signature: {
    ta: 'எல்லையின்மை',
    translit: 'ellaiyinmai',
    meaning: 'boundlessness — the absence of limits',
  },
  description:
    'Madhusudhanan G — student, researcher and engineer from Tamil Nadu, working on how intelligent systems reason, where they fail, and how to make them more reliable.',
  location: 'Vellore, Tamil Nadu, India',
  /** Public contact address. Change it here; it is used everywhere. */
  email: 'smkp84@gmail.com',

  profiles: {
    github: 'https://github.com/Madhumasa84',
    x: 'https://x.com/gpkmasa',
    linkedin: 'https://www.linkedin.com/in/madhusudhanan-g-527632217/',
    huggingface: 'https://huggingface.co/Masa84',
    /** e.g. 'https://medium.com/@yourname'. Leave empty to hide Medium everywhere. */
    medium: 'https://medium.com/@smkp84',
  },

  medium: {
    /** Medium thumbnails load from Medium's CDN. Off by default to keep pages free of third-party requests. */
    showThumbnails: false,
  },

  github: {
    username: 'Madhumasa84',
  },

  cv: {
    /** HTML, public-safe CV (no phone number). */
    page: '/cv/',
    /** Optional PDF in public/documents/, e.g. '/documents/madhusudhanan-g-cv.pdf'. Leave empty to hide. */
    pdf: '',
  },

  /** Optional profile photograph in public/images/, e.g. '/images/me.jpg'. Leave empty to hide. */
  photo: '',
  photoAlt: 'Madhusudhanan G',

  /** Source of this website, linked from the colophon. */
  source: 'https://github.com/Madhumasa84/portfolio',
} as const;

export const nav = [
  { href: '/research/', label: 'Research' },
  { href: '/projects/', label: 'Projects' },
  { href: '/writing/', label: 'Writing' },
  { href: '/open-source/', label: 'Open source' },
  { href: '/notes/', label: 'Notes' },
  { href: '/about/', label: 'About' },
] as const;

/** The Medium username derived from the profile URL, or null when Medium is not configured. */
export function mediumUsername(): string | null {
  const m = site.profiles.medium.match(/medium\.com\/@([^/?#]+)/);
  return m ? m[1] : null;
}
