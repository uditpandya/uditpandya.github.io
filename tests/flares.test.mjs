// The flare tracker's physics, checked against JPL Horizons and against numbers anyone can work out by hand.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { planet, craft, aim, angle, len, flux, grade, cloudAt, cloudReaches, journey, squash, unsquash, spin, eq, far, span, STARS, LANDMARKS, LIGHT, AU_DAY, LY, START, WIND } from "../projects/solar-flare-tracker/sky.js";

const jdMs = jd => (jd - 2440587.5) * 864e5;
// JPL Horizons, Sun-centred, ecliptic J2000, AU: [Julian date, x, y, z]
const HORIZONS = {
  Mercury: [[2460445.20208, 0.20226, -0.38727, -0.0502], [2461399.5, -0.0878, -0.45736, -0.02932], [2456131.58333, 0.13886, -0.42569, -0.04752]],
  Venus: [[2460445.20208, 0.54942, 0.46992, -0.02525], [2461399.5, -0.46228, 0.54891, 0.03422], [2456131.58333, 0.62951, -0.36328, -0.04131]],
  Earth: [[2460445.20208, -0.59354, -0.81817, 0.00005], [2461399.5, -0.04828, 0.98236, -0.00006], [2456131.58333, 0.51503, -0.8757, 0.00003]],
  Mars: [[2460445.20208, 1.29909, -0.46901, -0.04169], [2461399.5, -0.94977, 1.33872, 0.05134], [2456131.58333, -1.02845, -1.16503, 0.00084]],
  Jupiter: [[2460445.20208, 2.68589, 4.23418, -0.07768], [2461399.5, -3.95546, 3.57727, 0.07364], [2456131.58333, 2.55876, 4.3142, -0.07518]],
  Saturn: [[2460445.20208, 9.21422, -3.01218, -0.31434], [2461399.5, 9.13222, 2.22882, -0.40233], [2456131.58333, -8.50611, -4.74501, 0.42117]],
  Uranus: [[2460445.20208, 11.84867, 15.60236, -0.09568], [2461399.5, 8.62954, 17.40378, -0.04725], [2456131.58333, 19.968, 1.96997, -0.25134]],
  Neptune: [[2460445.20208, 29.86184, -1.36527, -0.66004], [2461399.5, 29.82183, 1.64798, -0.72118], [2456131.58333, 26.32533, -14.37467, -0.31056]],
  Pluto: [[2460445.20208, 17.58694, -30.22006, -1.85117], [2461399.5, 20.19156, -29.27923, -2.70688], [2456131.58333, 4.5979, -31.87103, 2.08131]],
};
const miss = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test("planets sit where JPL Horizons puts them", () => {
  const worst = {};
  for (const [name, rows] of Object.entries(HORIZONS)) for (const [jd, ...p] of rows) {
    const d = miss(planet(name, jdMs(jd)), p) / len(p); worst[name] = Math.max(worst[name] || 0, d);
    assert.ok(d < (name === "Pluto" ? 0.02 : 0.004), `${name} is off by ${(d * 100).toFixed(2)}% of its distance`);
  }
  console.log("worst miss, as a share of distance:", Object.entries(worst).map(([n, d]) => `${n} ${(d * 100).toFixed(3)}%`).join(", "));
});

test("the craft are where Horizons puts them, and Voyager 1 is about a light-day out", () => {
  const v1 = len(craft("Voyager 1", Date.UTC(2027, 0, 1)));
  assert.ok(Math.abs(v1 - 172.81) < 0.05, `Voyager 1 at ${v1}`);
  assert.ok(Math.abs(len(craft("Voyager 2", Date.UTC(2028, 0, 1))) - 148.06) < 0.05);
  assert.ok(Math.abs(len(craft("New Horizons", Date.UTC(2026, 0, 1))) - 63.58) < 0.05);
  assert.ok(Math.abs(v1 / AU_DAY - 1) < 0.01, "a light-day is 173 AU");
});

test("light takes 499 seconds to cross one AU", () => {
  assert.ok(Math.abs(LIGHT - 499.0048) < 0.001); assert.ok(Math.abs(AU_DAY - 173.1446) < 0.001); assert.ok(Math.abs(LY / AU_DAY - 365.25) < 0.01);
});

test("a place on the Sun points the right way", () => {
  const t = Date.UTC(2024, 4, 14, 16, 51), e = planet("Earth", t);
  assert.ok(angle(aim(0, 0, t), e) < 7.3, "the middle of the disc faces Earth, give or take the Sun's tilt");
  assert.ok(Math.abs(angle(aim(0, 90, t), e) - 90) < 0.01, "the west edge is side-on");
  const west = aim(0, 60, t), ahead = planet("Earth", t + 30 * 864e5);
  assert.ok(angle(west, ahead) < angle(west, planet("Earth", t - 30 * 864e5)), "west is the way Earth is heading");
  assert.ok(aim(80, 0, t)[2] > 0.9, "north is up");
});

test("flare classes go both ways", () => {
  assert.equal(flux("X8.7"), 8.7e-4); assert.equal(flux("M1.0"), 1e-5);
  for (const c of ["X8.7", "X28", "M5.1", "C3.3", "B1.2", "A4.0"]) assert.equal(grade(flux(c) * 1.0000001), c);
  assert.equal(grade(3.4e-9), "A0.34"); assert.equal(grade(1e-12), "under A0.01");
});

test("the X8.7 of 14 May 2024: when it arrived, how bright, and who could not see it", () => {
  const f = { t: Date.UTC(2024, 4, 14, 16, 51), cls: "X8.7", lat: -18, lon: 89, cloud: null }, j = journey(f, Date.UTC(2026, 11, 25));
  const at = n => j.stops.find(s => s.name === n);
  assert.ok(Math.abs((f.t - j.left) / 1000 - 504.4) < 1, "it left the Sun 8 min 24 s before Earth saw it");
  assert.ok(Math.abs(at("Earth").at - f.t) < 1000); assert.equal(grade(at("Earth").flux), "X8.7");
  const m = at("Mercury"); assert.ok(Math.abs(m.au - 0.4398) < 0.002);
  assert.equal(grade(m.flux), "X46", "an X8.7 at Earth is (1.0111 / 0.4398)^2 = 5.3 times brighter at Mercury");
  assert.equal(at("Mars").faces, true); assert.equal(at("Pioneer 10").faces, false, "Pioneer 10 is round the back: 117 degrees from the flare");
  const v = at("Voyager 1"); assert.ok(Math.abs((v.at - j.left) / 36e5 - 22.7) < 0.2, "Voyager 1, 22.7 hours later"); assert.equal(grade(v.flux), "A3.3", "and 26,000 times fainter");
  assert.ok(Math.abs(j.front / LY - 2.613) < 0.01, "2.61 light-years out by Christmas 2026");
  assert.equal(j.stops.map(s => s.au).join(), [...j.stops.map(s => s.au)].sort((a, b) => a - b).join());
});

test("a flare with no recorded place still has arrival times", () => {
  const j = journey({ t: Date.UTC(2015, 0, 1), cls: "M2.0", lat: null, lon: null, cloud: null }, Date.UTC(2026, 0, 1));
  assert.equal(j.dir, null); assert.equal(j.stops[0].faces, null); assert.ok(j.front > 10 * LY);
});

test("the cloud model: fast clouds slow down, slow ones are carried along", () => {
  assert.equal(cloudAt(1000, 0), START);
  const h = v => (cloudReaches(v, 1) / 3600);
  assert.ok(h(2000) > 30 && h(2000) < 38, `a 2,000 km/s cloud reaches Earth in about a day and a half (${h(2000).toFixed(1)} h)`);
  assert.ok(Math.abs(h(450) - (1 - START) * 149597870.7 / 450 / 3600) < 0.01, `one at wind speed just coasts: 3.5 days (${h(450).toFixed(1)} h)`);
  assert.ok(h(300) < (1 - START) * 149597870.7 / 300 / 3600, "a slow one gets there sooner than its own speed would manage");
  for (const v of [250, 450, 900, 2500]) for (const d of [0.5, 1, 5.2, 30, 120]) assert.ok(Math.abs(cloudAt(v, cloudReaches(v, d)) - d) < 1e-6);
  const late = (cloudAt(2500, 400 * 86400) - cloudAt(2500, 399 * 86400)) * 149597870.7 / 86400;
  assert.ok(Math.abs(late - WIND) < 5, "far out, everything moves at the speed of the wind");
});

test("a cloud aimed at Earth hits Earth and misses the far side", () => {
  const t = Date.UTC(2024, 4, 8, 9, 30), f = { t: Date.UTC(2024, 4, 8, 5, 9), cls: "X1.0", lat: -22, lon: 10, cloud: { t, speed: 870, half: 43, lat: -7, lon: 9 } };
  const j = journey(f, Date.UTC(2024, 5, 1)), at = n => j.stops.find(s => s.name === n);
  assert.equal(at("Earth").cloud.inPath, true); assert.equal(at("Venus").cloud.inPath, false);
  const hrs = (at("Earth").cloud.at - t) / 36e5; assert.ok(hrs > 40 && hrs < 60, `about two days (${hrs.toFixed(1)} h)`);
  assert.equal(at("Voyager 1").cloud, undefined, "no cloud estimate beyond the Sun's bubble");
});

test("the map and the words", () => {
  for (const au of [0.39, 1, 30, 172, 2000, LY, 167 * LY]) assert.ok(Math.abs(unsquash(squash(au)) / au - 1) < 1e-9);
  assert.ok(squash(1) < squash(30) && squash(167 * LY) < 8);
  assert.equal(far(0.3871), "0.39 AU"); assert.equal(far(172.4), "172 AU"); assert.equal(far(5000), "29 light-days"); assert.equal(far(2.613 * LY), "2.61 light-years"); assert.equal(far(167.3 * LY), "167.3 light-years");
  assert.equal(span(499e3), "8 min 19 s"); assert.equal(span(45e3), "45 s"); assert.equal(span(22.7 * 36e5), "22.7 hours"); assert.equal(span(3 * 864e5), "3.0 days"); assert.equal(span(4.2 * 365.25 * 864e5), "4.2 years");
});

test("stars and landmarks are sane", () => {
  for (const s of STARS) { assert.ok(Math.abs(len(s.dir) - 1) < 1e-9, s.name); assert.ok(s.ly > 4 && s.ly < 70); }
  const a = STARS.find(s => s.name === "Alpha Centauri"), lat = Math.asin(a.dir[2]) * 180 / Math.PI;
  assert.ok(Math.abs(lat + 42.6) < 0.5, `Alpha Centauri sits 42.6 degrees south of Earth's orbit (${lat.toFixed(1)})`);
  assert.equal(STARS.map(s => s.ly).join(), [...STARS.map(s => s.ly)].sort((x, y) => x - y).join());
  for (const l of LANDMARKS) { assert.ok(flux(l.cls) >= 5e-4); assert.ok(l.t < Date.UTC(2010, 3, 1)); }
});

const DATA = new URL("../projects/solar-flare-tracker/data.json", import.meta.url);
test("the data file holds what the page expects", { skip: !existsSync(DATA) }, () => {
  const d = JSON.parse(readFileSync(DATA, "utf8")), rows = d.flares;
  assert.ok(rows.length > 1000); assert.match(d.built, /^\d{4}-\d\d-\d\dT\d\d:\d\dZ$/);
  let last = 0;
  for (const r of rows) {
    assert.equal(r.length, 7); assert.ok(r[0] > last, "in time order"); last = r[0];
    assert.ok(flux(r[1]) >= 1e-5, r[1]); assert.ok(r[2] === null || (Math.abs(r[2]) <= 90 && Math.abs(r[3]) <= 180));
    if (r[6]) { assert.equal(r[6].length, 7); assert.ok(r[6][1] >= 50 && r[6][1] <= 4000 && r[6][2] <= 180); }
  }
  assert.ok(rows[0][0] * 6e4 < Date.UTC(2010, 11, 31) && last * 6e4 > Date.UTC(2026, 10, 1), "from 2010 to now");
});

test("worlds are turned the right way", () => {
  const t = Date.UTC(2024, 4, 14, 16, 51), q = spin("Earth", t), s = planet("Earth", t).map(x => -x), east = [q.pole[1] * q.zero[2] - q.pole[2] * q.zero[1], q.pole[2] * q.zero[0] - q.pole[0] * q.zero[2], q.pole[0] * q.zero[1] - q.pole[1] * q.zero[0]];
  const d = (a, b) => a.reduce((n, x, i) => n + x * b[i], 0), lon = Math.atan2(d(s, east), d(s, q.zero)) * 180 / Math.PI, lat = Math.asin(d(s, q.pole) / len(s)) * 180 / Math.PI;
  assert.ok(Math.abs(lon + 73.7) < .6, `the Sun was overhead at 73.7 degrees west (${lon.toFixed(1)})`); assert.ok(Math.abs(lat - 18.8) < .3, `and 18.8 degrees north (${lat.toFixed(1)})`);
  const tilt = n => angle(spin(n, t).pole, [0, 0, 1]); assert.ok(Math.abs(tilt("Earth") - 23.44) < .01); assert.ok(Math.abs(tilt("Saturn") - 28.05) < .3); assert.ok(tilt("Uranus") > 80);
  assert.ok(Math.abs(eq(266.405, -28.936)[2] + Math.sin(5.6 * Math.PI / 180)) < .01, "the middle of the Milky Way lies 5.6 degrees south of Earth's orbit");
});
test("every photograph the page asks for is there", () => {
  const at = f => new URL("../projects/solar-flare-tracker/" + f, import.meta.url), idx = JSON.parse(readFileSync(at("img/sun/index.json"), "utf8"));
  const have = Object.entries(idx).filter(([, v]) => v); assert.ok(have.length > 150);
  for (const [k, v] of have) { assert.ok(existsSync(at(`img/sun/${k}.webp`)), k); assert.ok(v[0] > .42 && v[0] < .47); assert.ok(Math.abs(Date.parse(v[1].replace(" ", "T") + "Z") - k * 6e4) <= 20 * 6e4, `${k} was taken within 20 minutes`); }
  for (const f of ["sky", "sunmap", "mercury", "venus", "earth", "night", "clouds", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"]) assert.ok(existsSync(at(`img/${f}.webp`)), f);
  for (const f of ["voyager", "new-horizons", "pioneer"]) assert.ok(existsSync(at(`models/${f}.glb`)), f);
});
