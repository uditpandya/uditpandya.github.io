/*
 * Builds delay.json: what each condition's outcome is when treatment comes later than the simulator's fastest benchmark.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 *
 * Run from anywhere: node projects/patient-simulator/tools/build_delay.js
 *
 * F(T) is the engine's own final harm (0 to 1) for its typical patient treated T hours after onset.
 * One scripted patient has one scripted moment of death, which would make the hour before it look like the costliest of all.
 * Real patients run faster or slower, so G(T) averages F over 41 patients whose disease clock runs at different speeds
 * (log-normal, spread 0.35: about two in three run between 0.7 and 1.4 times the typical speed).
 * The test then redraws every condition 400 times with its timing and its treatment effect both changed, and counts how often
 * it stays in the same group. Everything is seeded, so the file is the same on every run.
 */
"use strict";
const fs = require("fs"), path = require("path"), S = require("../tests/load.js"), E = require("../lib-engine.js");
const DELAYS = [0, 1 / 12, 1 / 6, .25, 1 / 3, .5, .75, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24], SPREAD = .35, NODES = 41, TRIALS = 400;
// inverse normal (Acklam), good to about 1e-9
function z(p) {
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
    c = [-.007784894002430293, -.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [.007784695709041462, .3224671290700398, 2.445134137142996, 3.754408661907416];
  if (p < .02425) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
  if (p > 1 - .02425) return -z(1 - p);
  const q = p - .5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}
const speeds = Array.from({ length: NODES }, (_, i) => Math.exp(SPREAD * z((i + .5) / NODES)));
const group = (c1, c6) => c1 >= .1 ? 0 : c6 >= .5 ? 1 : c6 >= .1 ? 2 : 3;
const r3 = x => Math.round(x * 1000) / 1000;

const out = [];
S.ORDER.filter(function (i) { return S.MODELS[i].pack !== 4; }).forEach((id, n) => {
  const m = S.MODELS[id], P = E.plan(m); if (P.watchOnly) return;
  const T1 = P.bench[0].treatAt, N = 900, lo = Math.log(1e-3), hi = Math.log(P.tMax);
  // tabulate once: untreated harm at T, and final harm when treated at T
  const H = [], F = [];
  for (let i = 0; i <= N; i++) { const t = Math.exp(lo + (hi - lo) * i / N); H.push(P.bad(m.lab.state(t, { treatAt: null }))); F.push(P.bad(m.lab.state(P.tMax, { treatAt: t }))); }
  const at = (A, t) => { const x = Math.max(0, Math.min(N, (Math.log(Math.max(t, 1e-3)) - lo) / (hi - lo) * N)), i = Math.min(N - 1, Math.floor(x)); return A[i] + (A[i + 1] - A[i]) * (x - i); };
  const G = (T, k, kp) => { let s = 0; for (const v of speeds) { const t = T * v * k, f = at(F, t), h = at(H, t); s += kp === 1 ? f : f >= h - 1e-9 ? f : Math.min(h, f * kp); } return s / NODES; };
  const g = DELAYS.map(d => G(T1 + d, 1, 1)), c = d => g[DELAYS.indexOf(d)] - g[0], kind = group(c(1), c(6));
  const rng = S.makeRng(9000 + n), gauss = () => z(Math.min(1 - 1e-6, Math.max(1e-6, rng.next())));
  let same = 0, quiet = 0; const h1 = [];
  for (let i = 0; i < TRIALS; i++) { const k = Math.exp(.4 * gauss()), kp = Math.exp(.5 * gauss()), b = G(T1, k, kp), a1 = G(T1 + 1, k, kp) - b, a6 = G(T1 + 6, k, kp) - b; const q = group(a1, a6); if (q === kind) same++; if (q === 1) quiet++; h1.push(a1); }
  h1.sort((x, y) => x - y);
  out.push({ id, l: m.label, s: m.system, p: m.patient || (m.diff && m.diff.who) || "", tx: P.treatment, T: r3(T1), m: m.lab.metric.label, d: /\bdies?\b|death/i.test(m.lab.metric.label) ? 1 : 0, g: g.map(r3), k: kind, st: r3(same / TRIALS), q: r3(quiet / TRIALS), lo: r3(h1[Math.floor(.1 * TRIALS)]), hi: r3(h1[Math.floor(.9 * TRIALS)]), never: r3(P.never) });
});
// The typical patient's own numbers beside published ones (the studies are quoted in delay.html).
const F1 = (id, T) => { const m = S.MODELS[id], P = E.plan(m); return P.bad(m.lab.state(P.tMax, { treatAt: T })); }, U1 = (id, t) => { const m = S.MODELS[id]; return E.plan(m).bad(m.lab.state(t, { treatAt: null })); };
const checks = {
  septicPerHour: r3((F1("septic-shock", 10) - F1("septic-shock", 4)) / 6), strokePerHour: r3((F1("ischemic-stroke", 6) - F1("ischemic-stroke", 3)) / 3),
  torsion: [3, 9, 15, 21].map(t => r3(F1("testicular-torsion", t))), dissection48: r3(U1("aortic-dissection", 48))
};
// Average outcome when treated across each study's window, now and with the setting it replaced.
const EVID = require("./evidence.js");
const evidence = EVID.rows.map(e => {
  const m = S.MODELS[e.id], n = 60; let s = 0; for (let i = 0; i < n; i++) s += F1(e.id, e.from + (e.to - e.from) * (i + .5) / n);
  const now = s / n * 100, o = { id: e.id, l: m.label, s: m.system, who: e.who, pct: e.pct, now: Math.round(now * 10) / 10, src: e.doi ? "https://doi.org/" + e.doi : "https://pubmed.ncbi.nlm.nih.gov/" + e.pmid + "/" };
  if (e.fair === false) o.why = e.why;
  if (e.was) o.was = Math.round(now * e.was / S.SPEC_KEEP[e.id] * 10) / 10;
  return o;
});
const unmatched = EVID.unmatched.map(u => ({ id: u.id, l: S.MODELS[u.id].label, s: S.MODELS[u.id].system, why: u.why }));
fs.writeFileSync(path.join(__dirname, "..", "delay.json"), JSON.stringify({ checks, evidence, unmatched, delays: DELAYS.map(r3), spread: SPREAD, trials: TRIALS, systems: S.SYSTEMS, rows: out }));
module.exports = out;
if (require.main === module) {
  const c = (r, i) => r.g[i] - r.g[0], i1 = DELAYS.indexOf(1), i6 = DELAYS.indexOf(6), tot = out.reduce((s, r) => s + c(r, i1), 0), top = out.slice().sort((a, b) => c(b, i1) - c(a, i1));
  console.log(out.length, "conditions; groups", [0, 1, 2, 3].map(k => out.filter(r => r.k === k).length).join(" / "), "| share of one-hour cost in the top 20:", (top.slice(0, 20).reduce((s, r) => s + c(r, i1), 0) / tot).toFixed(2), "| under 1 point:", out.filter(r => c(r, i1) < .01).length);
  if (process.argv.includes("-v")) for (const k of [0, 1, 2]) { console.log("\ngroup", k); top.filter(r => r.k === k).forEach(r => console.log(" ", r.l.slice(0, 44).padEnd(45), "T1", r.T, "1h", (100 * c(r, i1)).toFixed(1), "6h", (100 * c(r, i6)).toFixed(1), "stays", r.st, "80%", r.lo, r.hi)); }
}
