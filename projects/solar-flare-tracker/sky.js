// The physics and the map, with no drawing in it: where the worlds are, where a flare's light has got to,
// how bright it was when it arrived, and a standard estimate of where its plasma cloud is.
// Everything is in astronomical units (AU), measured from the Sun, in the plane of Earth's orbit.

export const AU = 149597870.7;              // km
export const C = 299792.458;                // km/s
export const LIGHT = AU / C;                // seconds for light to cross 1 AU: 499.005
export const AU_DAY = 86400 / LIGHT;        // AU that light covers in a day: 173.14
export const LY = 63241.077;                // AU in a light-year
const RAD = Math.PI / 180;
const jd = ms => ms / 864e5 + 2440587.5;

/* Planets: JPL's "Approximate Positions of the Planets" (Standish), good to a few thousandths of an AU
   for the inner planets from 1800 to 2050. Six elements at J2000, then their change per century:
   a (AU), e, inclination, mean longitude, longitude of perihelion, longitude of the node (degrees). */
const EL = {
  Mercury: [0.38709927, 0.20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
  Venus: [0.72333566, 0.00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 0.0000039, -0.00004107, -0.0007889, 58517.81538729, 0.00268329, -0.27769418],
  Earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0],
  Mars: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
  Jupiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
  Saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.0012506, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
  Uranus: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.9542763, 74.01692503, -0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
  Neptune: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664],
  Pluto: [39.48211675, 0.2488273, 17.14001206, 238.92903833, 224.06891629, 110.30393684, -0.00031596, 0.0000517, 0.00004818, 145.20780515, -0.04062942, -0.01183482],
};
export const PLANETS = Object.keys(EL);

export function planet(name, ms) {
  const p = EL[name], T = (jd(ms) - 2451545) / 36525;
  const [a, e, I, L, peri, node] = [0, 1, 2, 3, 4, 5].map(i => p[i] + p[i + 6] * T);
  const M = ((L - peri) % 360) * RAD, w = (peri - node) * RAD, O = node * RAD, i = I * RAD;
  let E = M + e * Math.sin(M);
  for (let k = 0; k < 8; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(i), si = Math.sin(i);
  return [(cw * cO - sw * sO * ci) * x - (sw * cO + cw * sO * ci) * y, (cw * sO + sw * cO * ci) * x - (sw * sO - cw * cO * ci) * y, sw * si * x + cw * si * y];
}

/* The five craft leaving the Sun. Each is on a nearly straight line by now, so one position and one velocity
   (JPL Horizons, 1 Jan 2026, AU and AU a day) place it within a few hundredths of an AU for years either side. */
const CRAFT = {
  "New Horizons": [[20.0096, -60.3045, 2.2129], [0.0030705, -0.0072293, 0.0002846]],
  "Pioneer 11": [[28.4504, -109.1762, 27.8457], [0.0023322, -0.0058341, 0.0014057], "silent since 1995"],
  "Pioneer 10": [[23.8777, 137.8204, 7.2973], [0.0007082, 0.0068045, 0.0003485], "silent since 2003"],
  "Voyager 2": [[39.2275, -103.9915, -87.9187], [0.0024277, -0.0053951, -0.0065384]],
  "Voyager 1": [[-31.8364, -134.6785, 97.4448], [-0.0011972, -0.0078611, 0.00568]],
};
export const CRAFTS = Object.keys(CRAFT);
export const craftNote = n => (CRAFT[n] && CRAFT[n][2]) || "";
export function craft(name, ms) { const [p, v] = CRAFT[name], d = jd(ms) - 2461041.5; return p.map((x, i) => x + v[i] * d); }
export const body = (name, ms) => (EL[name] ? planet : craft)(name, ms);
export const BODIES = [...PLANETS, ...CRAFTS];

/* Nearby stars: name, right ascension (hours), declination (degrees), distance (light-years). */
export const STARS = [
  ["Proxima Centauri", 14.4953, -62.6795, 4.2465], ["Alpha Centauri", 14.6601, -60.8339, 4.344], ["Barnard's Star", 17.9635, 4.6933, 5.963],
  ["Wolf 359", 10.9415, 7.0147, 7.86], ["Lalande 21185", 11.0555, 35.97, 8.3], ["Sirius", 6.7525, -16.7161, 8.6],
  ["Ross 154", 18.8304, -23.8361, 9.7], ["Epsilon Eridani", 3.5488, -9.4583, 10.47], ["Ross 128", 11.7955, 0.8044, 11.0],
  ["61 Cygni", 21.115, 38.7494, 11.4], ["Procyon", 7.655, 5.225, 11.46], ["Tau Ceti", 1.7344, -15.9375, 11.91],
  ["Altair", 19.8464, 8.8683, 16.73], ["Vega", 18.6156, 38.7836, 25.04], ["Fomalhaut", 22.9608, -29.6222, 25.1],
  ["Arcturus", 14.261, 19.1825, 36.7], ["TRAPPIST-1", 23.108, -5.0414, 40.7], ["Capella", 5.2782, 45.998, 42.9], ["Aldebaran", 4.5987, 16.5093, 65.3],
].map(([name, ra, dec, ly]) => {
  const a = ra * 15 * RAD, d = dec * RAD, e = 23.4392911 * RAD;   // equator to the plane of Earth's orbit
  return { name, ly, dir: [Math.cos(d) * Math.cos(a), Math.cos(d) * Math.sin(a) * Math.cos(e) + Math.sin(d) * Math.sin(e), -Math.cos(d) * Math.sin(a) * Math.sin(e) + Math.sin(d) * Math.cos(e)] };
});

/* Places with no fixed direction: the same distance whichever way the light went. */
export const MARKS = [
  { name: "Edge of the Sun's bubble", au: 120, note: "The heliopause, where the solar wind stops. Voyager 1 crossed it at 122 AU." },
  { name: "Inner Oort cloud", au: 2000, note: "Roughly where the comet cloud is thought to begin. Nothing has been there to check." },
  { name: "One light-year", au: LY, note: "" },
];

/* Flares older than NASA's record: date, the class usually quoted, place on the Sun, and a line about it. */
export const LANDMARKS = [
  { t: Date.UTC(1859, 8, 1, 11, 18), cls: "X45", est: true, lat: 20, lon: 12, name: "The Carrington flare", note: "The first flare anyone saw, by eye, in white light. No instrument measured it: X45 is one published estimate from the magnetic storm that followed, and others run higher." },
  { t: Date.UTC(1989, 2, 6, 14, 5), cls: "X15", lat: 35, lon: -69, name: "March 1989", note: "From the sunspot group that, a week later, blacked out Quebec." },
  { t: Date.UTC(1989, 7, 16, 1, 17), cls: "X20", lat: -15, lon: 85, name: "August 1989", note: "Shared the record until 2003." },
  { t: Date.UTC(2000, 6, 14, 10, 24), cls: "X5.7", lat: 22, lon: 7, name: "Bastille Day", note: "Aimed almost straight at Earth." },
  { t: Date.UTC(2001, 3, 2, 21, 51), cls: "X20", lat: 19, lon: 72, name: "April 2001", note: "Tied the record, from the edge of the Sun." },
  { t: Date.UTC(2003, 9, 28, 11, 10), cls: "X17", lat: -16, lon: -8, name: "Halloween storms", note: "Aurora reached Texas and the Mediterranean." },
  { t: Date.UTC(2003, 10, 4, 19, 50), cls: "X28", est: true, lat: -19, lon: 83, name: "The biggest on record", note: "It overloaded the sensors, so X28 is a floor. Later estimates run to X40 and above." },
  { t: Date.UTC(2005, 8, 7, 17, 40), cls: "X17", lat: -11, lon: -77, name: "September 2005", note: "" },
];

/* A point on the sky, from right ascension and declination in degrees to the plane of Earth's orbit. */
export function eq(ra, dec) { const a = ra * RAD, d = dec * RAD, e = 23.4392911 * RAD, y = Math.cos(d) * Math.sin(a), z = Math.sin(d); return [Math.cos(d) * Math.cos(a), y * Math.cos(e) + z * Math.sin(e), z * Math.cos(e) - y * Math.sin(e)]; }

/* How each world is tilted and turned: north pole (right ascension, declination), prime meridian at J2000 and degrees a day,
   from the International Astronomical Union's working group on cartographic coordinates (2015 report, main terms). */
const SPIN = { Mercury: [281.0103, 61.4155, 329.5988, 6.1385108], Venus: [272.76, 67.16, 160.2, -1.4813688], Earth: [0, 90, 190.147, 360.9856235], Mars: [317.681, 52.886, 176.63, 350.89198226],
  Jupiter: [268.0566, 64.4953, 284.95, 870.536], Saturn: [40.589, 83.537, 38.9, 810.7939024], Uranus: [257.311, -15.175, 203.81, -501.1600928], Neptune: [299.36, 43.46, 249.978, 541.1397757], Pluto: [132.993, -6.163, 302.695, 56.3625225] };
export function spin(name, ms) {
  const [ra, dec, w0, rate] = SPIN[name], W = ((w0 + rate * (jd(ms) - 2451545)) % 360) * RAD, pole = eq(ra, dec), node = eq(ra + 90, 0), q = cross(pole, node);
  return { pole, zero: node.map((x, i) => x * Math.cos(W) + q[i] * Math.sin(W)) };
}

// vectors
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const len = a => Math.hypot(a[0], a[1], a[2]);
const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const POLE = [Math.sin(7.25 * RAD) * Math.sin(75.76 * RAD), -Math.sin(7.25 * RAD) * Math.cos(75.76 * RAD), Math.cos(7.25 * RAD)];   // the Sun's north

/* A place on the Sun, given the way observers give it (degrees north, degrees west of the middle of the disc
   as Earth sees it), as a direction in space. West is the way the planets go round. */
export function aim(lat, lonWest, ms) {
  const e = unit(planet("Earth", ms)), k = dot(e, POLE);
  const X = unit([e[0] - k * POLE[0], e[1] - k * POLE[1], e[2] - k * POLE[2]]), Y = cross(POLE, X);
  const cl = Math.cos(lat * RAD), a = cl * Math.cos(lonWest * RAD), b = cl * Math.sin(lonWest * RAD), c = Math.sin(lat * RAD);
  return [a * X[0] + b * Y[0] + c * POLE[0], a * X[1] + b * Y[1] + c * POLE[1], a * X[2] + b * Y[2] + c * POLE[2]];
}
export const angle = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) / RAD;

/* Flare classes are X-ray brightness at Earth: X1 is 1e-4 watts per square metre, and each letter down is ten times less. */
export function flux(cls) { const m = /^([ABCMX])(\d+(?:\.\d+)?)/.exec(cls); return m ? +m[2] * { A: 1e-8, B: 1e-7, C: 1e-6, M: 1e-5, X: 1e-4 }[m[1]] : 0; }
export function grade(f) {
  for (const [k, v] of [["X", 1e-4], ["M", 1e-5], ["C", 1e-6], ["B", 1e-7]]) if (f >= v) { const n = f / v; return k + (n >= 9.95 ? Math.round(n) : n.toFixed(1)); }
  const n = f / 1e-8; return n >= 0.995 ? "A" + n.toFixed(1) : n >= 0.01 ? "A" + n.toFixed(2) : "under A0.01";
}

/* The plasma cloud: the drag-based model of Vrsnak and others (2013). A cloud faster than the solar wind is slowed
   toward the wind's speed, a slower one is carried up to it. Their typical values: wind 450 km/s, drag 0.2e-7 per km.
   Returns AU from the Sun, `secs` after the cloud was measured at 21.5 solar radii (0.1 AU). */
export const WIND = 450, DRAG = 0.2e-7, START = 21.5 * 695700 / AU;
export function cloudAt(speed, secs) {
  if (secs <= 0) return START;
  const dv = speed - WIND, s = dv < 0 ? -1 : 1;
  return START + (s / DRAG * Math.log(1 + s * DRAG * dv * secs) + WIND * secs) / AU;
}
export function cloudReaches(speed, au) {   // seconds to get that far
  if (au <= START) return 0;
  let lo = 0, hi = (au - START) * AU / Math.min(speed, WIND) * 1.01 + 1;
  for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; cloudAt(speed, mid) < au ? lo = mid : hi = mid; }
  return hi;
}

/* A flare stands a little above the surface, so it stays in view slightly past the edge of the disc. */
export const EDGE = 95;

/* One flare, everywhere. `f` is { t (ms, when Earth saw the peak), cls, lat, lon, cloud }.
   The light left the Sun one Earth-distance earlier, and reaches each world when it has covered that world's distance. */
export function journey(f, now) {
  const dE = len(planet("Earth", f.t)), left = f.t - dE * LIGHT * 1000, F = flux(f.cls);
  const dir = f.lat == null ? null : aim(f.lat, f.lon, f.t);
  const cd = f.cloud ? aim(f.cloud.lat, f.cloud.lon, f.cloud.t) : null;
  const stops = BODIES.map(name => {
    let p = body(name, left), at = left + len(p) * LIGHT * 1000;
    p = body(name, at); at = left + len(p) * LIGHT * 1000;
    const d = len(p), faces = name === "Earth" ? true : dir ? angle(dir, p) < EDGE : null;   // Earth saw it: that is how it got a class
    const stop = { name, au: d, at, faces, flux: F * (dE / d) ** 2, pos: p };
    if (cd && d <= 125) {          // past the edge of the Sun's bubble the cloud is no longer a cloud
      let hit = f.cloud.t + cloudReaches(f.cloud.speed, d) * 1000, q = body(name, hit);
      hit = f.cloud.t + cloudReaches(f.cloud.speed, len(q)) * 1000; q = body(name, hit);
      stop.cloud = { at: hit, inPath: angle(cd, q) <= f.cloud.half, off: angle(cd, q) };
    }
    return stop;
  }).sort((a, b) => a.au - b.au);
  const front = Math.max(0, (now - left) / 1000 / LIGHT);
  const marks = [...MARKS.map(m => ({ ...m, at: left + m.au * LIGHT * 1000, faces: true })),
    ...STARS.map(s => ({ name: s.name, au: s.ly * LY, ly: s.ly, at: left + s.ly * LY * LIGHT * 1000, faces: dir ? dot(dir, s.dir) > 0 : null, star: true }))].sort((a, b) => a.au - b.au);
  return { left, dir, cloudDir: cd, front, stops, marks, earthAu: dE };
}

/* The map is logarithmic, so Mercury and a star 100 light-years off fit in one picture. */
export const squash = au => Math.log10(1 + au / 0.2);
export const unsquash = s => (10 ** s - 1) * 0.2;

// words
export function far(au) {
  if (au < 9.95) return au.toFixed(2) + " AU";
  if (au < 2000) return Math.round(au).toLocaleString("en-US") + " AU";
  const ly = au / LY;
  if (ly < 0.0995) return (au / AU_DAY).toFixed(au / AU_DAY < 9.95 ? 1 : 0) + " light-days";
  return ly.toFixed(ly < 9.95 ? 2 : 1) + " light-years";
}
export function span(ms) {
  const s = Math.abs(ms) / 1000;
  if (s < 90) return Math.round(s) + " s";
  if (s < 5400) return Math.floor(s / 60) + " min " + String(Math.round(s % 60)).padStart(2, "0") + " s";
  if (s < 172800) return (s / 3600).toFixed(1) + " hours";
  if (s < 86400 * 90) return (s / 86400).toFixed(1) + " days";
  if (s < 86400 * 730) return Math.round(s / 86400 / 30.44) + " months";
  return (s / 86400 / 365.25).toFixed(1) + " years";
}
