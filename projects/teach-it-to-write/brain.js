// A tiny language model, trained from nothing in the page. It looks at the last few letters and guesses the next one.
// Each letter is three numbers, which is why its mind can be drawn: those three numbers are the letter's place in the room.
// No drawing here, so tests can check the learning.
export const seeded = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/* letters thrown together by chance can spell something you would rather not read out loud. It tries again. */
export const rude = w => /anus|peni|peno|vagi|puss|dick|cock|cunt|fuc?k|shit|piss|porn|rape|rapis|sex|tits|boob|cum(?!u)|nazi|nig+[aeu]|fag|slut|whor|bitch|bast|crap|turd|fart|arse|\bass|asshol|damn|hell(?!e|o)|jap(?!a)|spic|kike|homo|puta|kill|dead|die(?!d)/.test(w);
const bell = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307 * r());
/* words -> [context letters, next letter] pairs. Letter 0 is the edge: it means both start and stop. */
export function lessonsFrom(words, chars, ctx) { const at = Object.fromEntries(chars.map((c, i) => [c, i])), X = [], Y = []; for (const w of words) { let c = new Array(ctx).fill(0); for (const ch of [...w, chars[0]]) { const y = at[ch]; if (y == null) continue; X.push(...c); Y.push(y); c = [...c.slice(1), y]; } } return { X: Uint8Array.from(X), Y: Uint8Array.from(Y), n: Y.length }; }
export class Brain {
  constructor(V, { ctx = 5, dim = 3, hidden = 144, seed = 7 } = {}) {
    Object.assign(this, { V, ctx, dim, hidden, steps: 0, r: seeded(seed) }); const I = this.I = ctx * dim, mk = (n, f) => Float32Array.from({ length: n }, f), r = this.r;
    this.P = { E: mk(V * dim, () => bell(r) * .7), W: mk(I * hidden, () => bell(r) * 1.1 / Math.sqrt(I)), b: mk(hidden, () => 0), U: mk(hidden * V, () => bell(r) * .04), c: mk(V, () => 0) };
    this.M = {}; this.S = {}; this.G = {}; for (const k in this.P) { const n = this.P[k].length; this.M[k] = new Float32Array(n); this.S[k] = new Float32Array(n); this.G[k] = new Float32Array(n); }
    this.x = new Float32Array(I); this.h = new Float32Array(hidden); this.o = new Float32Array(V); this.dh = new Float32Array(hidden); this.dx = new Float32Array(I);
  }
  get size() { return Object.values(this.P).reduce((s, a) => s + a.length, 0); }
  /* chances of each next letter, after these letters */
  look(c, heat = 1) {
    const { E, W, b, U, c: z } = this.P, { x, h, o, I, hidden, V, dim, ctx } = this; for (let i = 0; i < ctx; i++) for (let d = 0; d < dim; d++) x[i * dim + d] = E[c[i] * dim + d];
    for (let j = 0; j < hidden; j++) { let s = b[j]; for (let i = 0, k = j * I; i < I; i++) s += W[k + i] * x[i]; h[j] = Math.tanh(s); } let top = -1e9; for (let v = 0; v < V; v++) { let s = z[v]; for (let j = 0, k = v * hidden; j < hidden; j++) s += U[k + j] * h[j]; s /= heat; o[v] = s; if (s > top) top = s; }
    let t = 0; for (let v = 0; v < V; v++) t += (o[v] = Math.exp(o[v] - top)); for (let v = 0; v < V; v++) o[v] /= t; return o;
  }
  /* one step of learning from a handful of examples. Returns how surprised it was, on average. */
  learn(D, batch = 48, rate = .004) {
    const { P, G, M, S, I, hidden, V, dim, ctx, h, o, dh, dx } = this; for (const k in G) G[k].fill(0); let loss = 0; const c = this.c || (this.c = new Uint8Array(ctx));
    for (let q = 0; q < batch; q++) {
      const i = Math.floor(this.r() * D.n), y = D.Y[i]; for (let k = 0; k < ctx; k++) c[k] = D.X[i * ctx + k]; this.look(c); loss -= Math.log(o[y] + 1e-9); dh.fill(0);
      for (let v = 0; v < V; v++) { const g = (o[v] - (v === y ? 1 : 0)) / batch; if (Math.abs(g) < 1e-8) continue; G.c[v] += g; for (let j = 0, k = v * hidden; j < hidden; j++) { G.U[k + j] += g * h[j]; dh[j] += g * P.U[k + j]; } }
      dx.fill(0); for (let j = 0; j < hidden; j++) { const g = dh[j] * (1 - h[j] * h[j]); G.b[j] += g; for (let a = 0, k = j * I; a < I; a++) { G.W[k + a] += g * this.x[a]; dx[a] += g * P.W[k + a]; } }
      for (let k = 0; k < ctx; k++) for (let d = 0; d < dim; d++) G.E[c[k] * dim + d] += dx[k * dim + d];
    }
    const t = ++this.steps, a = 1 - Math.pow(.9, t), b2 = 1 - Math.pow(.99, t); for (const k in P) { const p = P[k], g = G[k], m = M[k], s = S[k], lr = k === 'E' ? rate * 2.2 : rate; for (let i = 0; i < p.length; i++) { const e = g[i] + (k === 'E' ? p[i] * .0006 : 0); m[i] = .9 * m[i] + .1 * e; s[i] = .99 * s[i] + .01 * e * e; p[i] -= lr * (m[i] / a) / (Math.sqrt(s[i] / b2) + 1e-7); } }
    return loss / batch;
  }
  /* let it write. Returns the letters it picked, as numbers. */
  write(r = this.r, heat = .85, start = [], max = 18) { const c = new Array(this.ctx).fill(0), out = []; for (const s of start) { c.shift(); c.push(s); out.push(s); } while (out.length < max) { const p = this.look(c, heat); let u = r(), v = 0; while (v < this.V - 1 && (u -= p[v]) > 0) v++; if (v === 0) break; out.push(v); c.shift(); c.push(v); } return out; }
}
