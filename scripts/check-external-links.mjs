// Check every external link in the built site (dist/). Usage: node scripts/check-external-links.mjs
// Some sites (LinkedIn, X) refuse automated requests; those are reported as "blocked", not broken.
import fs from 'node:fs/promises';
import path from 'node:path';

const dist = path.resolve(process.argv[2] ?? 'dist');
const BLOCKS_BOTS = /(^|\.)(linkedin\.com|x\.com|twitter\.com)$/;

async function* html(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* html(p);
    else if (e.name.endsWith('.html')) yield p;
  }
}

const links = new Map();
for await (const file of html(dist)) {
  const src = await fs.readFile(file, 'utf8');
  for (const m of src.matchAll(/<a\b[^>]*\bhref="(https?:\/\/[^"#]+)/g)) {
    const u = m[1].replace(/&amp;/g, '&');
    if (!links.has(u)) links.set(u, path.relative(dist, file));
  }
}

let broken = 0;
const results = await Promise.all(
  [...links].map(async ([u, from]) => {
    try {
      const res = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'Mozilla/5.0 (link check)' } });
      return { u, from, status: res.status };
    } catch (e) {
      return { u, from, status: String(e.cause?.code ?? e.name) };
    }
  }),
);
for (const r of results.sort((a, b) => a.u.localeCompare(b.u))) {
  const ok = r.status === 200;
  const blocked = !ok && BLOCKS_BOTS.test(new URL(r.u).hostname);
  if (!ok && !blocked) broken++;
  console.log(`${ok ? 'ok     ' : blocked ? 'blocked' : 'BROKEN '} ${r.status}  ${r.u}${ok ? '' : `  (from ${r.from})`}`);
}
console.log(`\n${links.size} external links, ${broken} broken`);
process.exit(broken ? 1 : 0);
