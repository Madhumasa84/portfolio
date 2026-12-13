/** Prefix a site path with the deploy base path (e.g. /portfolio on GitHub Pages). */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export function url(path: string): string {
  if (/^(?:[a-z]+:|#|\/\/)/i.test(path)) return path;
  return `${BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

/** The site path of a request, without the base path, always ending in "/". */
export function sitePath(pathname: string): string {
  const p = BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) || '/' : pathname;
  return p.endsWith('/') ? p : `${p}/`;
}
