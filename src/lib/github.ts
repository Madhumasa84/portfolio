// Build-time GitHub metadata for the open-source page. Uses the public search API; set GITHUB_TOKEN
// to raise the rate limit. When GitHub can't be reached, the page uses the counts recorded in
// src/content/opensource.yaml and says so.
import type { CollectionEntry } from 'astro:content';
import { cached, fetchText } from './cache';
import { site } from '../config/site';

export interface MergedPR {
  number: number;
  title: string;
  merged: string; // ISO date
  url: string;
}

interface SearchResponse {
  total_count: number;
  items: { number: number; title: string; html_url: string; closed_at: string; pull_request?: { merged_at?: string | null } }[];
}

const DAY = 24 * 60 * 60 * 1000;

export function parseSearch(json: SearchResponse): { total: number; prs: MergedPR[] } {
  const prs = json.items
    .map((i) => ({
      number: i.number,
      title: i.title,
      merged: (i.pull_request?.merged_at ?? i.closed_at).slice(0, 10),
      url: i.html_url,
    }))
    .sort((a, b) => b.merged.localeCompare(a.merged) || b.number - a.number);
  return { total: json.total_count, prs };
}

async function fetchMerged(repo: string, author: string) {
  const q = encodeURIComponent(`repo:${repo} is:pr is:merged author:${author}`);
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'personal-site-build',
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const body = await fetchText(`https://api.github.com/search/issues?q=${q}&per_page=100`, headers);
  return parseSearch(JSON.parse(body) as SearchResponse);
}

export interface Contribution {
  entry: CollectionEntry<'opensource'>;
  merged: number;
  asOf: Date;
  /** "github" when fetched for this build, "recorded" when using opensource.yaml. */
  source: 'github' | 'recorded';
  /** Full list of merged PRs, when GitHub was reachable. */
  prs: MergedPR[] | null;
}

export async function getContribution(entry: CollectionEntry<'opensource'>): Promise<Contribution> {
  const { repo, recorded, highlights } = entry.data;
  const result = await cached(`github-${repo}`, DAY, () => fetchMerged(repo, site.github.username));
  if (!result) {
    return { entry, merged: recorded.merged, asOf: recorded.asOf, source: 'recorded', prs: null };
  }
  const known = new Set(result.value.prs.map((p) => p.number));
  for (const h of highlights) {
    if (!known.has(h.number)) console.warn(`[github] ${repo}#${h.number} is highlighted but not in the merged list`);
  }
  return { entry, merged: result.value.total, asOf: result.fetchedAt, source: 'github', prs: result.value.prs };
}

export const prUrl = (repo: string, n: number) => `https://github.com/${repo}/pull/${n}`;
