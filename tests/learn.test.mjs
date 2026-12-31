// The six "Learn together" projects: the parts that must be right, checked without a browser.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { Enigma, clashes, crack, loops, abc } from "../projects/break-the-enigma/enigma.js";
import { N, SR, STEP, RINGS, KITS, voices, blank, pack, unpack, mix, pitched } from "../projects/cut-a-record/sounds.js";
import { CASES, chance, counts, twice, oneIn, toRare, fromRare } from "../projects/the-test-says-yes/odds.js";
import { read, chain, plan, overlap, dates, when, MEET } from "../projects/lives-end-to-end/chain.js";
import { fan, arrivals, apart } from "../projects/the-planet-is-ringing/earth.js";
import { Brain, lessonsFrom, seeded } from "../projects/teach-it-to-write/brain.js";
const file = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("Enigma: the published check, the double step, and it undoes itself", () => {
  assert.equal(new Enigma({ at: "AAA" }).type("AAAAA"), "BDZGO");
  const m = new Enigma({ order: ["III", "II", "I"], at: "KDO" }), seen = []; for (let i = 0; i < 4; i++) { m.step(); seen.push(abc(m.pos)); } assert.deepEqual(seen, ["KDP", "KDQ", "KER", "LFS"]);
  const s = { order: ["IV", "I", "V"], at: "QEV", plugs: "AB CD EF GH IJ KL MN OP QR ST" }, plain = "MEET ME BY THE BIG TREE"; assert.equal(new Enigma(s).type(new Enigma(s).type(plain)), plain);
  const a = "E".repeat(400), c = new Enigma({ at: "XYZ" }).type(a); assert.ok(!c.includes("E"), "a letter never becomes itself");
});
test("Enigma: a guessed phrase really breaks a message, and a wrong guess does not", () => {
  const set = { order: ["IV", "I", "III"], at: "INK", plugs: "AQ BW CE DR FT GY HU IJ KO LP" }, plain = "XXONCEUPONATIMETHEREWASADRAGONWHOWASAFRAIDOFTHEDARK", code = new Enigma(set).type(plain), guess = "ONCEUPONATIMETHERE", orders = [["I", "II", "III"], ["IV", "I", "III"], ["V", "III", "II"]];
  assert.ok(!clashes(code, guess, 2).some(Boolean)); assert.ok(loops(code, guess, 2) >= 3); const got = crack(code, guess, 2, () => {}, orders); assert.equal(got.order.join(), "IV,I,III"); assert.equal(got.at, "INK"); assert.equal(got.text, plain);
  assert.equal(crack(code, guess, 2, () => {}, [["I", "II", "III"]]).text, undefined);
});
test("Record: one bar is one turn at 33 1/3, and every sound is clean", () => {
  assert.ok(Math.abs(N / SR - 60 / (100 / 3)) < 1e-9); assert.equal(Math.round(60 / (STEP * 4 / SR)), 133);
  for (let k = 0; k < KITS.length; k++) { const v = voices(k); assert.equal(v.length, 7); for (const w of v) { assert.ok(w.every(Number.isFinite)); assert.ok(Math.max(...w) <= 1.0001); } }
  const b = blank(); b.kit = 1; b.on[0][0] = b.on[1][4] = b.on[2][15] = 1; b.on[3][6] = 4; assert.deepEqual(unpack(pack(b)), b); for (const bad of ["", "zz", pack(b) + "0", pack(b).slice(0, -1) + "9"]) assert.equal(unpack(bad), null);
  const m = mix(b); assert.ok(Math.max(...m.L.map(Math.abs)) <= 1); assert.equal(m.loud.length, RINGS.length); assert.ok(m.loud[0][0] + m.loud[0][1] > .1 && m.loud[0][900] === 0); assert.equal(pitched(new Float32Array(48000), 48000), null);
});
test("The test says yes: the sums, and the numbers the sources give", () => {
  const [egg, scan, essay, virus] = CASES; assert.deepEqual(counts(egg), { real: 10, hit: 9, wrong: 89, missed: 1, yes: 98 }); assert.equal((chance(egg) * 100).toFixed(1), "9.2");
  assert.equal((chance(scan) * 100).toFixed(1), "4.4", "the paper reports 4.4% of recalls"); assert.equal((scan.common * scan.catch * 1000).toFixed(1), "5.1", "and 5.1 cancers found per 1,000"); assert.equal(essay.catch, .26); assert.equal(essay.fooled, .09);
  assert.equal(Math.round(chance(virus) * 100), 41, "the review says 40%, from 27 of 67"); const t = twice(egg); assert.deepEqual([t.hit, t.wrong], [8, 8]); assert.equal(oneIn(chance(egg)), "about 1 in 11"); for (const p of [.001, .01, .3, .5]) assert.ok(Math.abs(toRare(fromRare(p)) - p) < 1e-9);
});
test("Lives: nobody living, sound dates, and the chains are the shortest there are", () => {
  const d = JSON.parse(file("projects/lives-end-to-end/people.json")), L = read(d), by = n => L.find(p => p.name === n); assert.ok(L.length > 2500); assert.equal(new Set(L.map(p => p.name)).size, L.length); for (const p of L) assert.ok(p.e - p.b >= 18 && p.e - p.b <= 104 && p.e <= 2020, p.name);
  const m = chain(L, 1935, by("Wolfgang Amadeus Mozart")); assert.equal(m.length, 3); for (const to of ["Isaac Newton", "Leonardo da Vinci", "Rumi", "Cleopatra", "Sappho"]) { const c = chain(L, 1935, by(to)); assert.equal(c[c.length - 1].name, to); assert.ok(c[0].e >= 1935 + MEET); for (let i = 1; i < c.length; i++) assert.ok(overlap(c[i - 1], c[i]) >= MEET, `${c[i - 1].name} and ${c[i].name}`); let y = 1935, n = 0; const T = by(to); while (T.e < y + MEET) { y = Math.min(...L.filter(p => p.e >= y + MEET && p.b < y).map(p => p.b)); n++; } assert.equal(c.length, n + 1, "no shorter chain to " + to); assert.equal(plan(L, T)(1935), n); }
  assert.equal(dates({ b: -69, e: -30 }), "69 to 30 BC"); assert.equal(when(-551), "551 BC");
});
test("The planet: first waves arrive when the published tables say", () => {
  const P = fan("P", 10), S = fan("S", 10), at = deg => arrivals(deg * Math.PI / 180, P, S); for (const [deg, p, s] of [[30, 369, 667], [60, 606, 1096], [90, 780, 1430]]) { const a = at(deg); assert.ok(Math.abs(a.P - p) < 6, `P at ${deg}: ${a.P}`); assert.ok(Math.abs(a.S - s) < 14, `S at ${deg}: ${a.S}`); }
  assert.ok(Math.abs(apart([0, 0], [0, 90]) - Math.PI / 2) < 1e-9);
});
test("The writer: it learns, and the same seed learns the same thing", () => {
  const words = JSON.parse(file("projects/teach-it-to-write/words.json")).dinos, chars = [".", ..."abcdefghijklmnopqrstuvwxyz"], go = () => { const D = lessonsFrom(words, chars, 5), B = new Brain(27, { seed: 3 }); let first = 0, last = 0; for (let i = 0; i < 240; i++) { const l = B.learn(D); if (i < 20) first += l / 20; if (i >= 220) last += l / 20; } return [first, last, B.size]; }; const a = go(); assert.equal(a[2], 6300); assert.ok(a[1] < a[0] - .5, `${a}`); assert.deepEqual(a, go()); assert.equal(seeded(5)(), seeded(5)());
});
test("Every page has its lesson button, its share picture, and no long dashes", () => {
  for (const s of ["the-planet-is-ringing", "teach-it-to-write", "break-the-enigma", "cut-a-record", "the-test-says-yes", "lives-end-to-end"]) { const h = file(`projects/${s}/index.html`); assert.ok(h.includes('id="learn"')); assert.ok(h.includes(`/projects/cards/${s}.jpg`)); for (const f of readdirSync(new URL(`../projects/${s}/`, import.meta.url))) if (/\.(html|js|css)$/.test(f)) assert.ok(!/[\u2014\u2013]/.test(file(`projects/${s}/${f}`)), `${s}/${f}`); }
});
