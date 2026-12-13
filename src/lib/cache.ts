// Build-time fetch cache. Remote data (GitHub, Medium) is fetched once per TTL and written to
// .cache/. If the network fails, the last good copy is used; if there is none, callers get null
// and fall back to the values recorded in content files.
import fs from 'node:fs/promises';
import path from 'node:path';

const DIR = path.resolve('.cache');
const memory = new Map<string, { value: unknown; fetchedAt: number }>();

export interface Cached<T> {
  value: T;
  fetchedAt: Date;
  stale: boolean;
}

export const offline = () => process.env.OFFLINE === '1';

export async function cached<T>(key: string, ttlMs: number, fetcher: () => Promise<T>): Promise<Cached<T> | null> {
  const file = path.join(DIR, `${key.replace(/[^\w.-]+/g, '_')}.json`);
  let hit = memory.get(key) as { value: T; fetchedAt: number } | undefined;
  if (!hit) {
    try {
      hit = JSON.parse(await fs.readFile(file, 'utf8'));
    } catch {
      /* no disk copy yet */
    }
  }
  const fresh = hit && Date.now() - hit.fetchedAt < ttlMs;
  if (hit && (fresh || offline())) return { value: hit.value, fetchedAt: new Date(hit.fetchedAt), stale: !fresh };
  if (offline()) return null;

  try {
    const value = await fetcher();
    const entry = { value, fetchedAt: Date.now() };
    memory.set(key, entry);
    await fs.mkdir(DIR, { recursive: true });
    await fs.writeFile(file, JSON.stringify(entry));
    return { value, fetchedAt: new Date(entry.fetchedAt), stale: false };
  } catch (err) {
    console.warn(`[cache] ${key}: ${(err as Error).message}${hit ? ' — using last good copy' : ''}`);
    if (hit) {
      memory.set(key, hit);
      return { value: hit.value, fetchedAt: new Date(hit.fetchedAt), stale: true };
    }
    return null;
  }
}

export async function fetchText(url: string, headers: Record<string, string> = {}): Promise<string> {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${new URL(url).host}`);
  return res.text();
}
