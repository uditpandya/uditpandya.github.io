// How a wave gets from a quake to anywhere else on Earth. No drawing here, only arithmetic, so tests can check it.
// Speeds inside the Earth: the IASP91 model (Kennett and Engdahl, 1991), as published: each shell has a formula in x = radius / 6371.
export const R = 6371, CMB = 3482, ICB = 1217.1;
const L = [ // top radius, push speed, wiggle speed (km/s), as polynomials in x
  [6371, [5.8], [3.36]], [6351, [6.5], [3.75]], [6336, [8.78541, -.74953], [6.706231, -2.248585]], [6251, [25.41389, -17.69722], [5.7502, -1.2742]], [6161, [30.78765, -23.25415], [15.24213, -11.08552]],
  [5961, [29.38896, -21.40656], [17.70732, -13.50652]], [5711, [25.96984, -16.93412], [20.7689, -16.53147]], [5611, [25.1486, -41.1538, 51.9932, -26.6083], [12.9303, -21.259, 27.8988, -14.108]],
  [3631, [14.4947, -1.47089], [8.16616, -1.58206]], [3482, [10.03904, 3.75665, -13.67046], [0]], [1217.1, [11.24094, 0, -4.09689], [3.56454, 0, -3.45241]]];
const poly = (c, x) => c.reduceRight((s, k) => s * x + k, 0);
export function speed(r, kind, below = true) { let i = 0; while (i < L.length - 1 && (below ? r <= L[i + 1][0] : r < L[i + 1][0])) i++; return poly(L[i][kind === 'S' ? 2 : 1], r / R); }
/* thin shells: inside each one, speed is taken as a r^b, which has an exact answer for angle and time */
const shells = kind => { const out = []; for (let i = 0; i < L.length; i++) { const top = L[i][0], bot = L[i + 1]?.[0] ?? 0, n = Math.max(1, Math.round((top - bot) / 22)); for (let k = 0; k < n; k++) { const a = top - (top - bot) * k / n, b = Math.max(1, top - (top - bot) * (k + 1) / n), c = L[i][kind === 'S' ? 2 : 1]; out.push({ a, b, va: poly(c, a / R), vb: poly(c, b / R) }); } } return out; };
const SH = { P: shells('P'), S: shells('S') };
/* one ray, going down from radius r0 with ray parameter p (seconds per radian). Returns points [angle, radius, time] all the way back up to the surface, or to where it dies. */
export function trace(kind, p, r0) {
  const pts = [[0, r0, 0]]; let d = 0, t = 0, turned = false, dead = false;
  for (const s of SH[kind]) {
    if (s.b >= r0) continue; const a = Math.min(s.a, r0); if (s.va <= 0) { dead = true; break; }
    const k = Math.log(s.vb / s.va) / Math.log(s.b / s.a), va = s.va * Math.pow(a / s.a, k), ua = a / va, ub = s.b / s.vb;       // u = r / v
    if (ua <= p) { turned = true; break; }                                                                                        // it grazes this layer and turns back
    const c = 1 / (1 - k), A = Math.acos(Math.min(1, p / ua)), bottoms = ub <= p, B = bottoms ? 0 : Math.acos(Math.min(1, p / ub)), q = u => Math.sqrt(Math.max(0, u * u - p * p));
    d += c * (A - B); t += c * (q(ua) - (bottoms ? 0 : q(ub))); if (bottoms) { const r = a * Math.pow(p / ua, c); pts.push([d, r, t]); turned = true; break; } pts.push([d, s.b, t]);
  }
  if (dead) return { pts, dead: true, p }; if (!turned) pts.push([d, 1, t]);
  const down = pts.length; const D = pts[down - 1][0], Tm = pts[down - 1][2];
  for (let i = down - 2; i >= 0; i--) pts.push([2 * D - pts[i][0], pts[i][1], 2 * Tm - pts[i][2]]);
  /* above the source, if the quake is deep: finish the climb to the surface */
  if (r0 < R - .5) { let [x, , y] = pts[pts.length - 1]; for (const [dx, r, dy] of climb(kind, p, r0)) pts.push([x + dx, r, y + dy]); }
  return { pts, p, end: pts[pts.length - 1] };
}
export function climb(kind, p, r0) { const out = []; let d = 0, t = 0; for (const s of [...SH[kind]].reverse()) { if (s.a <= r0) continue; const b = Math.max(s.b, r0), k = Math.log(s.vb / s.va) / Math.log(s.b / s.a), vb = s.va * Math.pow(b / s.a, k), ua = s.a / s.va, ub = b / vb, c = 1 / (1 - k); if (ua <= p || ub <= p) break; d += c * (Math.acos(p / ua) - Math.acos(p / ub)); t += c * (Math.sqrt(ua * ua - p * p) - Math.sqrt(ub * ub - p * p)); out.push([d, s.a, t]); } return out; }
/* a fan of rays from straight down to nearly flat */
export function fan(kind, depth, n = 420) { const r0 = R - Math.max(.01, depth), v = speed(r0, kind), top = r0 / v, F = []; for (let i = 0; i < n; i++) { const a = (i + .15) / n * Math.PI / 2 * .9995; F.push(trace(kind, top * Math.sin(a), r0)); }
  if (depth > 1) for (let i = n - 1; i >= 0; i -= 4) { const p = top * Math.sin((i + .15) / n * Math.PI / 2 * .9995), c = climb(kind, p, r0); if (c.length) F.push({ pts: [[0, r0, 0], ...c], end: c[c.length - 1], p, up: true }); } return F; }
/* first arrival, in seconds, of each kind of wave at an angle (radians) from the quake. null means no direct wave gets there. */
export function arrivals(delta, P, S) {
  const first = F => { let best = null; for (let i = 1; i < F.length; i++) { const a = F[i - 1], b = F[i]; if (!a.end || !b.end || a.up !== b.up) continue; const lo = Math.min(a.end[0], b.end[0]), hi = Math.max(a.end[0], b.end[0]); if (hi - lo > .35 || delta < lo || delta > hi) continue; const k = hi === lo ? 0 : (delta - a.end[0]) / (b.end[0] - a.end[0]), t = a.end[2] + k * (b.end[2] - a.end[2]); if (best == null || t < best) best = t; } return best; };
  return { P: first(P), S: first(S), roll: delta * R / 3.7 };
}
/* a map of when a wave reaches every point of the cut face: W columns of angle from 0 to 180 degrees, H rows of radius from 0 to the surface. -1 where it never does. */
export function field(F, W = 240, H = 160) {
  const T = new Float32Array(W * H).fill(-1), X = d => d / Math.PI * (W - 1), Y = r => r / R * (H - 1);
  const tri = (a, b, c) => { const x = [a, b, c].map(q => X(q[0])), y = [a, b, c].map(q => Y(q[1])), x0 = Math.max(0, Math.ceil(Math.min(...x) - .5)), x1 = Math.min(W - 1, Math.floor(Math.max(...x) + .5)), y0 = Math.max(0, Math.ceil(Math.min(...y) - .5)), y1 = Math.min(H - 1, Math.floor(Math.max(...y) + .5)), D = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2]); if (Math.abs(D) < 1e-9) return;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const u = ((y[1] - y[2]) * (i - x[2]) + (x[2] - x[1]) * (j - y[2])) / D, v = ((y[2] - y[0]) * (i - x[2]) + (x[0] - x[2]) * (j - y[2])) / D, w = 1 - u - v, e = -.6; if (u < e || v < e || w < e || Math.min(u, 0) + Math.min(v, 0) + Math.min(w, 0) < -.7) continue; const t = Math.max(0, u * a[2] + v * b[2] + w * c[2]), k = j * W + i; if (T[k] < 0 || t < T[k]) T[k] = t; } };
  for (let i = 1; i < F.length; i++) { const a = F[i - 1], b = F[i]; if (a.up !== b.up) continue; const n = Math.min(a.pts.length, b.pts.length); if (Math.abs((a.end?.[0] ?? 0) - (b.end?.[0] ?? 0)) > .3 && a.end && b.end) { /* one of the two turned at a boundary the other went through: they part ways there */ let m = 1; while (m < n && Math.abs(a.pts[m][0] - b.pts[m][0]) < .05 && Math.abs(a.pts[m][1] - b.pts[m][1]) < 60) { tri(a.pts[m - 1], b.pts[m - 1], a.pts[m]); tri(b.pts[m - 1], a.pts[m], b.pts[m]); m++; } continue; }
    /* the two paths can have different lengths: pair the way down, then the way up, from each end */
    const A = a.pts, B = b.pts, ha = a.dead || a.up ? A.length : (A.length + 1) >> 1, hb = b.dead || b.up ? B.length : (B.length + 1) >> 1, strip = (P, Q) => { const m = Math.max(P.length, Q.length); for (let k = 1; k < m; k++) { const p0 = P[Math.min(k - 1, P.length - 1)], p1 = P[Math.min(k, P.length - 1)], q0 = Q[Math.min(k - 1, Q.length - 1)], q1 = Q[Math.min(k, Q.length - 1)]; tri(p0, q0, p1); tri(q0, p1, q1); } };
    strip(A.slice(0, ha), B.slice(0, hb)); if (a.end && b.end && !a.up) strip(A.slice(ha - 1).reverse(), B.slice(hb - 1).reverse()); }
  return { T, W, H };
}
/* places on a globe */
export const vec = (lat, lon) => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return [Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b)]; };
export const apart = (a, b) => { const p = vec(...a), q = vec(...b); return Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]))); };
export const clock = s => (s == null ? 'never directly' : `${Math.floor(Math.round(s) / 60)} min ${String(Math.round(s) % 60).padStart(2, '0')} s`);
