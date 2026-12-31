// The German army's Enigma I, wheel wirings and all, and a search that breaks it from one guessed phrase, the way the Bombe did.
// Nothing here draws. Letters are numbers 0 to 25.
import TRIPLES from './triples.js';
export const num = s => [...s.toUpperCase()].filter(c => c >= 'A' && c <= 'Z').map(c => c.charCodeAt(0) - 65), abc = a => [...a].map(n => String.fromCharCode(65 + n)).join('');
export const WHEELS = { I: ['EKMFLGDQVZNTOWYHXUSPAIBRCJ', 'Q'], II: ['AJDKSIRUXBLHWTMCQGZNPYFVOE', 'E'], III: ['BDFHJLCPRTXVZNYEIWGAKMUSQO', 'V'], IV: ['ESOVPZJAYQUIRHXLNFTGKDCMWB', 'J'], V: ['VZBRGITYUPSDNHLXAWMJQOFECK', 'Z'] };
const F = {}, B = {}, N = {}; for (const k in WHEELS) { F[k] = num(WHEELS[k][0]); B[k] = []; F[k].forEach((v, i) => { B[k][v] = i; }); N[k] = num(WHEELS[k][1])[0]; }
export const MIRROR = num('YRUHQSLDPXNGOKMIEBFZCWVJAT');
export class Enigma {
  constructor({ order = ['I', 'II', 'III'], at = 'AAA', plugs = '' } = {}) { this.order = order; this.pos = num(at); this.plug = Array.from({ length: 26 }, (_, i) => i); for (const p of plugs.split(' ').filter(Boolean)) { const [a, b] = num(p); this.plug[a] = b; this.plug[b] = a; } }
  /* the wheels turn before the current flows. The middle wheel can step twice in a row: that is how the real one behaved. */
  step() { const p = this.pos, [, m, r] = this.order; if (p[1] === N[m]) { p[0] = (p[0] + 1) % 26; p[1] = (p[1] + 1) % 26; } else if (p[2] === N[r]) p[1] = (p[1] + 1) % 26; p[2] = (p[2] + 1) % 26; return this; }
  /* follow the current: the contact it is on at each gap between wheels, right to left, then back */
  trace(c) { const p = this.pos, o = this.order, t = [c]; c = this.plug[c]; t.push(c); for (let i = 2; i >= 0; i--) { c = (F[o[i]][(c + p[i]) % 26] - p[i] + 26) % 26; t.push(c); } c = MIRROR[c]; t.push(c); for (let i = 0; i < 3; i++) { c = (B[o[i]][(c + p[i]) % 26] - p[i] + 26) % 26; t.push(c); } t.push(this.plug[c]); return t; }
  key(c) { this.step(); const t = this.trace(c); return t[t.length - 1]; }
  type(s) { return [...s.toUpperCase()].map(ch => (ch >= 'A' && ch <= 'Z' ? String.fromCharCode(65 + this.key(ch.charCodeAt(0) - 65)) : ch)).join(''); }
}
/* A letter never becomes itself. So a guessed phrase cannot sit where any letter lines up with the same letter. */
export const clashes = (code, guess, at) => [...guess].map((c, i) => c === code[at + i]);
export const fits = (code, guess, at) => at + guess.length <= code.length && !clashes(code, guess, at).some(Boolean);
/* The more closed loops the letters make, the fewer settings can survive. The codebreakers hunted for messages with plenty of them. */
export function loops(code, guess, at) { const C = num(code), G = num(guess), up = Array.from({ length: 26 }, (_, i) => i), top = a => { while (up[a] !== a) a = up[a]; return a; }, edge = new Array(26).fill(0), size = new Array(26).fill(1); G.forEach((g, i) => { const a = top(g), b = top(C[at + i]); if (a === b) edge[a]++; else { up[b] = a; edge[a] += edge[b] + 1; size[a] += size[b]; } }); return Math.max(...up.map((u, i) => (u === i ? edge[i] - size[i] + 1 : 0))); }
export const ORDERS = (() => { const w = Object.keys(WHEELS), o = []; for (const a of w) for (const b of w) for (const c of w) if (a !== b && b !== c && a !== c) o.push([a, b, c]); return o; })();
/* how much a string looks like English: about 1.4 for real words, about -1.5 for scrambled letters */
const PV = Float32Array.from(TRIPLES, c => (c.charCodeAt(0) - 35) / 91 * 11.2 - 7);
export const english = a => { let s = 0; for (let i = 2; i < a.length; i++) s += PV[a[i - 2] * 676 + a[i - 1] * 26 + a[i]]; return s / Math.max(1, a.length - 2); };
/* every state of three wheels, once */
function table(order) {
  const [L, M, R] = order, T = new Uint8Array(17576 * 26), next = new Uint16Array(17576), f = [F[L], F[M], F[R]], b = [B[L], B[M], B[R]]; let k = 0;
  for (let l = 0; l < 26; l++) for (let m = 0; m < 26; m++) for (let r = 0; r < 26; r++, k++) {
    let a = l, c = m; if (m === N[M]) { a = (l + 1) % 26; c = (m + 1) % 26; } else if (r === N[R]) c = (m + 1) % 26; next[k] = a * 676 + c * 26 + (r + 1) % 26;
    for (let x = 0; x < 26; x++) { let y = (f[2][(x + r) % 26] - r + 26) % 26; y = (f[1][(y + m) % 26] - m + 26) % 26; y = (f[0][(y + l) % 26] - l + 26) % 26; y = MIRROR[y]; y = (b[0][(y + l) % 26] - l + 26) % 26; y = (b[1][(y + m) % 26] - m + 26) % 26; T[k * 26 + x] = (b[2][(y + r) % 26] - r + 26) % 26; } }
  return { T, next };
}
const posOf = k => [Math.floor(k / 676), Math.floor(k / 26) % 26, k % 26];
const reader = (T, next, C, s) => { const n = C.length, off = new Int32Array(n), o = new Uint8Array(n); let x = s; for (let i = 0; i < n; i++) { x = next[x]; off[i] = x * 26; } return p => { for (let i = 0; i < n; i++) o[i] = p[T[off[i] + p[C[i]]]]; return o; }; };
/* The search. For every wheel order and every starting position: suppose one letter is plugged to some other, follow what that forces through the guessed phrase,
   and throw the position out as soon as two things disagree. Almost every position dies in a few steps. The best of what is left goes to finish(). */
export function crack(code, guess, at, tell = () => {}, orders = ORDERS, cables = 10) {
  const C = num(code), G = num(guess), n = G.length, E = Array.from({ length: 26 }, () => []), deg = new Array(26).fill(0); for (let i = 0; i < n; i++) { const a = G[i], b = C[at + i]; E[a].push(i, b); E[b].push(i, a); deg[a]++; deg[b]++; } const root = deg.indexOf(Math.max(...deg));
  const st = new Int8Array(26), q = new Uint8Array(26), off = new Int32Array(n), keep = []; let tried = 0, left = 0;
  for (let w = 0; w < orders.length; w++) {
    const { T, next } = table(orders[w]);
    for (let s = 0; s < 17576; s++) {
      let k = s; for (let i = 0; i < at; i++) k = next[k]; for (let i = 0; i < n; i++) { k = next[k]; off[i] = k * 26; } tried++;
      for (let h = 0; h < 26; h++) {
        st.fill(-1); let a = 0, z = 0, ok = true; st[root] = h; st[h] = root; q[z++] = root; if (h !== root) q[z++] = h;
        while (ok && a < z) { const u = q[a++], e = E[u], su = st[u]; for (let j = 0; j < e.length; j += 2) { const v = e[j + 1], y = T[off[e[j]] + su]; if (st[v] === y) continue; if (st[v] !== -1 || st[y] !== -1) { ok = false; break; } st[v] = y; st[y] = v; q[z++] = v; if (y !== v) q[z++] = y; } }
        if (!ok) continue; const free = [], plug = Array.from(st, (v, i) => { if (v < 0) free.push(i); return v < 0 ? i : v; }), pairs = plug.filter((v, i) => v > i).length; if (pairs > cables || free.length < (cables - pairs) * 2) continue; left++;
        const score = english(reader(T, next, C, s)(plug)); if (keep.length < 240 || score > keep[keep.length - 1].score) { keep.push({ score, order: orders[w], s, plug, free, need: cables - pairs }); keep.sort((x, y) => y.score - x.score); if (keep.length > 240) keep.pop(); }
      }
    }
    tell({ done: w + 1, of: orders.length, tried, left, order: orders[w] });
  }
  return { ...finish(C, keep, G, at), tried, left };
}
/* The phrase does not touch every letter, so some of the ten cables are still unknown. Guess them, swap them one at a time while the message reads better, and start
   over from new guesses. First quickly for every setting that is left, then hard for the best few. */
function finish(C, keep, G, at) {
  const tables = {}, worth = o => { let m = 0; for (let i = 0; i < G.length; i++) if (o[at + i] === G[i]) m++; return english(o.subarray(at)) /* what comes before is only filler */ - 4 * (1 - m / G.length); }; let r = 1; const rnd = n => { r = (r * 1664525 + 1013904223) >>> 0; return Math.floor(r / 4294967296 * n); };
  const climb = (c, starts) => {
    const { T, next } = tables[c.order] ??= table(c.order), read = reader(T, next, C, c.s), f = c.free; c.read = read; if (!c.need) { c.win = c.plug; c.top = worth(read(c.plug)); return c; }
    for (let k = 0; k < starts; k++) {
      let p = [...c.plug]; const L = [...f]; for (let i = L.length - 1; i > 0; i--) { const j = rnd(i + 1); [L[i], L[j]] = [L[j], L[i]]; } for (let i = 0; i < c.need; i++) { p[L[2 * i]] = L[2 * i + 1]; p[L[2 * i + 1]] = L[2 * i]; } let v = worth(read(p));
      for (let up = true; up;) { up = false; let hit = null; for (let i = 0; i < f.length; i++) for (let j = i + 1; j < f.length; j++) { const a = f[i], b = f[j], x = p[a], y = p[b]; if (x === b || (x === a && y === b)) continue; /* a takes b's cable end and b takes a's, or a joins b and their old partners join each other */
        const ways = x !== a && y !== b ? [[a, y, b, x], [a, b, x, y]] : x !== a ? [[b, x], [a, b]] : y !== b ? [[a, y], [a, b]] : [];
        for (const w of ways) { const q = [...p]; for (const z of [a, b, x, y]) q[z] = z; for (let g = 0; g < w.length; g += 2) { q[w[g]] = w[g + 1]; q[w[g + 1]] = w[g]; } const s = worth(read(q)); if (s > v + 1e-7) { v = s; hit = q; } } } if (hit) { p = hit; up = true; } }
      if (c.top == null || v > c.top) { c.top = v; c.win = p; }
    }
    return c;
  };
  for (const c of keep) climb(c, keep.length > 60 ? 2 : 6); keep.sort((a, b) => b.top - a.top); for (const c of keep.slice(0, 5)) climb(c, 60);
  const c = keep.sort((a, b) => b.top - a.top)[0]; if (!c) return {}; const text = c.read(c.win), rest = english([...text].slice(at + G.length)); /* the guessed words always read well, so judge it by the words nobody guessed */
  return c.top > .1 && rest > .35 ? { score: c.top, rest, order: c.order, at: abc(posOf(c.s)), plugs: c.win.map((v, i) => (v > i ? abc([i, v]) : '')).filter(Boolean).join(' '), text: abc(text) } : { score: c.top, rest };
}
