import { execSync } from 'node:child_process';

const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export const formatDate = (d: Date) => fmt.format(d);
export const formatMonth = (d: Date) => monthFmt.format(d);
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
export const year = (d: Date) => d.getUTCFullYear();

let cachedUpdated: Date | undefined;
/** Date of the latest commit; the build time when there are uncommitted changes or git is unavailable. */
export function siteUpdated(): Date {
  if (cachedUpdated) return cachedUpdated;
  try {
    const git = (cmd: string) => execSync(cmd, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    // Uncommitted changes in the working tree are newer than the last commit.
    const dirty = git('git status --porcelain -- src public') !== '';
    const out = git('git log -1 --format=%cI');
    cachedUpdated = !dirty && out ? new Date(out) : new Date();
  } catch {
    cachedUpdated = new Date();
  }
  return cachedUpdated;
}
