export const WIKILINK_RE: RegExp;
export interface WikiTarget { collection: 'notes' | 'writing' | 'research' | 'projects'; slug: string; path: string }
export function resolveWikiTarget(raw: string): WikiTarget;
export function extractWikiLinks(source?: string): WikiTarget[];
export function remarkWikiLinks(): (tree: unknown) => void;
export function rehypeSiteLinks(options?: { base?: string }): (tree: unknown) => void;
