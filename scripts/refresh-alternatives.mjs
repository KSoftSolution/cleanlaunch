/**
 * Reads stars, licence, last update and website of every project in alternatives-data.ts from GitHub's
 * public search API (no key needed) and writes alternatives-stats.json. Takes about three minutes.
 * New projects also need a logo in public/alt-logos/open, and a line in LICENCES when GitHub says NOASSERTION.
 * Run: node scripts/refresh-alternatives.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";

const src = readFileSync("src/lib/alternatives-data.ts", "utf8");
const all = [...src.matchAll(/^ {2}(\w+): project\("[^"]+", "([^"]+)"/gm)].map(([, key, repo]) => ({ key, repo }));
const batches = [];
for (const p of all) {
  const last = batches.at(-1);
  if (last && last.reduce((n, x) => n + x.repo.length + 6, 0) + p.repo.length + 5 <= 228) last.push(p);
  else batches.push([p]);
}
const found = {};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** GitHub allows 10 searches a minute. When it says stop, wait as long as it asks. */
async function search(b, tries = 4) {
  const res = await fetch(`https://api.github.com/search/repositories?per_page=50&q=${encodeURIComponent(`fork:true ${b.map((p) => `repo:${p.repo}`).join(" ")}`)}`, { headers: { Accept: "application/vnd.github+json" } });
  if (res.ok) return (await res.json()).items;
  if ((res.status !== 403 && res.status !== 429) || !tries) throw new Error(`GitHub answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const secs = Number(res.headers.get("retry-after")) || Math.max(5, Number(res.headers.get("x-ratelimit-reset")) - Date.now() / 1000 + 2);
  await wait(Math.min(secs, 90) * 1000);
  return search(b, tries - 1);
}
for (const [i, b] of batches.entries()) {
  if (i) await wait(6500);
  for (const r of await search(b)) found[r.full_name.toLowerCase()] = r;
}
const projects = {};
const report = [];
for (const { key, repo } of all) {
  const r = found[repo.toLowerCase()];
  if (!r) { report.push(`MISSING (renamed or removed?) ${key} ${repo}`); continue; }
  const quiet = Date.now() - Date.parse(r.pushed_at) > 365 * 864e5;
  if (r.archived || quiet) { report.push(`DROPPED ${key} ${repo} ${r.archived ? "archived" : `last update ${r.pushed_at}`}`); continue; }
  const site = /^https?:\/\//.test(r.homepage ?? "") ? r.homepage.replace(/^http:/, "https:") : null;
  projects[key] = { stars: r.stargazers_count, licence: r.license?.spdx_id ?? "NONE", pushed: r.pushed_at.slice(0, 10), site };
}
writeFileSync(process.argv[2] ?? "src/lib/alternatives-stats.json", JSON.stringify({ checkedOn: new Date().toISOString().slice(0, 10), projects }, null, 1) + "\n");
console.log(report.join("\n") || "All projects found.");
console.log(Object.keys(projects).length, "of", all.length);
