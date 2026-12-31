// Writes projects/now.json: the few live numbers on the Projects page, cut from each project's own data so the page does not have to load megabytes.
// The three refresh jobs run this after they rebuild their data.   node tools/build_now.mjs   (--check only reports)
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const root = new URL('../projects/', import.meta.url), read = p => JSON.parse(fs.readFileSync(new URL(p, root), 'utf8')), { stateOn } = createRequire(import.meta.url)('../projects/regulation-tracker/stage.js');
export function now(flares, monitor, laws, rules) {
  /* flares: the time and class of each one in the last 90 days of the log. Times are minutes since 1970. */
  const read = flares.built.slice(0, 10), from = Date.parse(flares.built) / 6e4 - 90 * 1440, sun = { read, flares: flares.flares.filter(f => f[0] >= from).map(f => [f[0], f[1]]) };
  /* attacks: the last eight full weeks */
  const weeks = k => ({ read: monitor.layers[k].read, end: monitor.end, n: monitor.layers[k].n.slice(-8) });
  /* laws: where each one stands on the day of the reading, and every date ahead in the next year */
  const day = rules[0].read > laws.checked ? rules[0].read : laws.checked, end = new Date(Date.parse(day) + 370 * 864e5).toISOString().slice(0, 10), items = [...laws.laws, ...rules.slice(1)].map(r => { const x = laws.fixes[r.id]; return x ? { ...r, e: [...r.e.filter(e => !(x.drop || []).includes(e.k)), ...(x.e || [])].sort((a, b) => (a.d < b.d ? -1 : 1)) } : r; }), by = {}; let live = 0, coming = 0;
  for (const r of items) { const v = stateOn(r, day); if (!v) continue; if (v.s === 'live' || v.s === 'phasing') live++; if (v.s === 'adopted') coming++; for (const d of new Set(v.next.map(p => p.d))) if (d <= end) (by[d] ??= []).push(r.w); }
  const dates = Object.entries(by).sort(([a], [b]) => (a < b ? -1 : 1)).map(([d, w]) => { const n = {}; for (const x of w) n[x] = (n[x] || 0) + 1; return [d, w.length, Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]), Object.keys(n).length]; });
  return { sun, ransomware: weeks('ransomware'), exploited: weeks('exploited'), laws: { read: day, live, coming, dates } };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const s = JSON.stringify(now(read('solar-flare-tracker/data.json'), read('incident-monitor/data.json'), read('regulation-tracker/laws.json'), read('regulation-tracker/rules.json'))) + '\n', f = new URL('now.json', root), same = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === s;
  if (process.argv.includes('--check')) { console.log(same ? 'now.json is up to date' : 'now.json is out of date: run node tools/build_now.mjs'); process.exit(same ? 0 : 1); }
  fs.writeFileSync(f, s); console.log(`now.json: ${s.length} bytes`);
}
