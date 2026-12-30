// The cost of an hour: 239 conditions as rows, treatment delay as columns, harm added as height. Data: delay.json (tools/build_delay.js).
import * as THREE from "./vendor/three.min.js"; import * as Play from "/assets/play.js?v=1";
const $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const D = await (await fetch(new URL("delay.json", import.meta.url), { cache: "no-cache" }).catch(e => { Play.fail(document.getElementById("board"), "The simulator results"); throw e; })).json();
const DL = D.delays, ND = DL.length, sys = Object.fromEntries(D.systems.map(s => [s.id, s.label]));
const dur = h => h < 1 ? Math.round(h * 60) + " min" : (h % 1 ? h.toFixed(1) : h) + " h", long = h => h < 1 ? Math.round(h * 60) + " minutes" : h === 1 ? "an hour" : (h % 1 ? h.toFixed(1) : h) + " hours";
const pts = x => { const v = x * 100; return v < 1 ? "under 1" : String(Math.round(v)); }, unit = x => Math.round(x * 100) === 1 ? "point" : "points";
const cost = (r, i) => r.g[i] - r.g[0], val = (r, x) => { const i = Math.min(ND - 2, Math.floor(x)); return r.g[i] + (r.g[i + 1] - r.g[i]) * (x - i) - r.g[0]; };
// Order: how soon 30 points are lost, then how much is lost in a day.
const turn = r => { for (let x = 0; x <= ND - 1; x += .02) if (val(r, x) >= .3) return x; return ND + 1 - cost(r, ND - 1); };
const R = D.rows.map(r => ({ ...r, o: turn(r) })).sort((a, b) => a.o - b.o), byId = Object.fromEntries(R.map((r, i) => [r.id, i]));
const KIND = ["Every minute", "Quiet, then a cliff", "A steady climb", "Slow to turn"];
let dl = DL.indexOf(1), tx = dl, cur = byId["postpartum-hemorrhage"] ?? 0, area = "", redraw = () => {};
const shown = r => !area || r.s === area;

/* ---------- words, lists and charts: these work without 3D ---------- */
const X = i => 34 + i / (ND - 1) * 268, Y = v => 128 - v * 112;
const spark = r => `<svg viewBox="0 0 120 36" aria-hidden="true"><path d="M${r.g.map((v, i) => `${(i / (ND - 1) * 118 + 1).toFixed(1)} ${(34 - (v - r.g[0]) * 32).toFixed(1)}`).join("L")}" fill="none" stroke="var(--magenta)" stroke-width="2"/></svg>`;
function panel() {
  const r = R[cur], c = cost(r, dl), b = $("card"); b.replaceChildren();
  b.append(el("h2", "", r.l), el("p", "", `${sys[r.s]}. ${KIND[r.k]}.`));
  const big = el("p", "big"); big.append(`+${pts(c)} `, el("small", "", `${unit(c)} of harm for waiting ${long(DL[dl])}`)); if (c * 100 < 1) big.firstChild.textContent = "Under 1 ", big.lastChild.textContent = `point of harm for waiting ${long(DL[dl])}`; b.append(big);
  const ticks = [[0, "0"], [DL.indexOf(.5), "30 min"], [DL.indexOf(2), "2 h"], [DL.indexOf(6), "6 h"], [ND - 1, "24 h"]];
  b.insertAdjacentHTML("beforeend", `<svg class="ln" viewBox="0 0 310 152" role="img" aria-label="Final harm against treatment delay, from ${Math.round(r.g[0] * 100)} with no delay to ${Math.round(r.g[ND - 1] * 100)} at 24 hours">${[0, .5, 1].map(v => `<line x1="34" x2="302" y1="${Y(v)}" y2="${Y(v)}" class="gr"/><text x="28" y="${Y(v) + 4}" text-anchor="end">${v * 100}</text>`).join("")}${ticks.map(([i, t]) => `<text x="${X(i)}" y="147" text-anchor="${i ? i === ND - 1 ? "end" : "middle" : "start"}">${t}</text>`).join("")}<path d="M${r.g.map((v, i) => X(i).toFixed(1) + " " + Y(v).toFixed(1)).join("L")}" class="cv"/><line x1="${X(dl)}" x2="${X(dl)}" y1="${Y(1)}" y2="${Y(0)}" class="me"/><circle cx="${X(dl)}" cy="${Y(r.g[dl])}" r="5" class="dot"/></svg>`);
  const dlst = el("dl"), row = (a, v) => dlst.append(el("dt", "", a), el("dd", "", v));
  row("Measured as", r.m); row("Treatment", r.tx); row("Fastest benchmark", dur(+r.T.toFixed(2)) + " after onset");
  row("If timings are off", `An hour costs ${pts(r.lo)} to ${pts(r.hi)} points in 8 of 10 tests. It stays in this group in ${Math.round(r.st * 100)}%.`); b.append(dlst);
  const a = el("a", "", "Play this case in the simulator"); a.href = "index.html#" + r.id; b.append(a); $("find").value = r.l;
}
function list() {
  $("listH").textContent = `What waiting ${long(DL[dl])} costs`; 
  const t = R.filter(shown).sort((a, b) => cost(b, dl) - cost(a, dl)).slice(0, 14); $("top").replaceChildren(...t.map(r => {
    const li = el("li"), b = el("button"), c = cost(r, dl); b.type = "button"; b.append(el("span", "nm", r.l), el("span", "vl", pts(c)), el("i")); b.lastChild.style.width = Math.max(.5, c * 100) + "%"; b.onclick = () => pick(byId[r.id], true); li.append(b); return li;
  }));
}
// The clock: how late treatment is, and how many conditions have already lost half.
const tell = () => { $("dlab").textContent = long(DL[dl]); $("half").textContent = R.filter(r => val(r, Math.min(ND - 1.001, tx)) >= .5).length; };
let run = 0; const stop = () => { if (!run) return; cancelAnimationFrame(run); run = 0; $("play").textContent = "Let the clock run"; $("card").setAttribute("aria-live", "polite"); };
$("play").onclick = () => {
  if (run) return stop(); shut(); if (tx > ND - 1.2) tx = 0; else if (dl === DL.indexOf(1)) tx = 0; $("play").textContent = "Pause"; $("card").setAttribute("aria-live", "off"); let t0 = performance.now();
  const go = t => { tx = Math.min(ND - 1, tx + Math.min(.1, (t - t0) / 1000) * 1.9); t0 = t; const n = Math.max(1, Math.round(tx)); if (n !== dl) { dl = n; $("delay").value = dl; panel(); list(); } tell(); redraw(); run = requestAnimationFrame(go); if (tx >= ND - 1) stop(); }; run = requestAnimationFrame(go);
};
// Test your instinct: two conditions an hour late. Which has lost more, in this model?
let game = null, other = -9; const shut = () => { if (!game) return; game = null; other = -9; $("qz").hidden = true; redraw(); };
$("quiz").onclick = () => {
  if (game) return shut(); stop(); game = {}; const q = $("qz"), two = el("div", "pair"); q.className = "quiz"; q.hidden = false;
  [["Run a shift", "Five patients, one team. You choose who goes first.", () => { game = { shift: 1 }; shift(); }], ["Test your instinct", "Two conditions, an hour late. Which has lost more?", () => { game = { n: 0, ok: 0, used: new Set() }; ask(); }]].forEach(([t, d, f]) => { const b = el("button", "", t); b.type = "button"; b.append(el("small", "", d)); b.onclick = f; two.append(b); });
  q.replaceChildren(el("h2", "", "Pick a challenge"), two, closer()); two.firstChild.focus({ preventScroll: true });
};
const closer = t => { const r = el("div", "qrow"), x = el("button", "", "Close"); x.type = "button"; x.onclick = shut; r.append(el("p", "", t || ""), x); return r; };
// Run a shift: five patients, one team, 45 minutes each. Every order is worked out (there are 120), so the score is against the best one there is.
const SLOT = .75, atH = h => { let i = 0; while (i < ND - 2 && DL[i + 1] < h) i++; return i + Math.min(1, Math.max(0, (h - DL[i]) / (DL[i + 1] - DL[i]))); }, loss = (r, h) => h <= 0 ? 0 : val(r, Math.min(ND - 1.001, atH(h)));
const orders = a => a.length < 2 ? [a] : a.flatMap((x, i) => orders([...a.slice(0, i), ...a.slice(i + 1)]).map(o => [x, ...o])), total = o => o.reduce((s, i, k) => s + loss(R[i], k * SLOT), 0);
let guide = null;
function shift(day) {
  const rand = day ? Play.rng("shift" + day) : Math.random, byName = R.map((r, i) => i).sort((a, b) => R[a].id < R[b].id ? -1 : 1), any = a => a.splice(Math.floor(rand() * a.length), 1)[0], is = f => byName.filter(i => f(loss(R[i], 1), loss(R[i], 3))); let P, best, worst, n = 0;
  do { const fast = is((a, b) => a >= .3), quiet = is((a, b) => a < .12 && b >= .3), mid = is((a, b) => a >= .1 && a < .3), slow = is((a, b) => b < .08); P = [any(fast), any(quiet), any(quiet), any(mid), any(slow)].filter(i => i != null); P = Play.shuffle(P, rand); const all = orders(P).map(o => [total(o), o]).sort((a, b) => a[0] - b[0]); best = all[0]; worst = all.at(-1); } while (worst[0] - best[0] < .5 && ++n < 40);
  const q = $("qz"), pickd = [], ol = el("div", "beds"), go = el("button", "go", "Start the shift"); q.className = "quiz shift"; q.hidden = false; go.type = "button"; go.disabled = true;
  const rows = P.map(i => { const b = el("button", "bed"); b.type = "button"; b.append(el("i", "", ""), el("span", "", R[i].l), el("em", "", sys[R[i].s]), el("b")); b.onclick = () => { const k = pickd.indexOf(i); if (k >= 0) pickd.splice(k, 1); else pickd.push(i); mark(); }; ol.append(b); return b; });
  const mark = () => { rows.forEach((b, k) => { const n = pickd.indexOf(P[k]); b.firstChild.textContent = n < 0 ? "" : n + 1; b.setAttribute("aria-pressed", n >= 0); b.setAttribute("aria-label", `${R[P[k]].l}, ${sys[R[P[k]].s]}${n < 0 ? "" : `, treated number ${n + 1}`}`); }); go.disabled = pickd.length < P.length; };
  const row = closer("Tap them in the order you would treat."); row.append(go); mark(); q.replaceChildren(el("h2", "", day ? "Today’s shift. Five patients, one team." : "Five patients. One team."), el("p", "", "Each treatment takes 45 minutes, so the last one waits three hours. Who goes first?"), ol, row); rows[0].focus({ preventScroll: true });
  go.onclick = () => {
    rows.forEach(b => b.disabled = true); go.disabled = true; const mine = total(pickd), t0 = performance.now(), T = still ? 1 : 5200, end = (P.length - 1) * SLOT, me = game;
    const step = t => {
      if (game !== me) return; const h = Math.max(0, Math.min(1, (t - t0) / T)) * end, k = Math.min(P.length - 1, Math.floor(h / SLOT + 1e-6)); tx = Math.max(.02, atH(h)); const d = Math.max(1, Math.round(tx)); if (d !== dl || cur !== pickd[k]) { dl = d; $("delay").value = dl; cur = pickd[k]; panel(); list(); } tell(); redraw();
      q.querySelector("h2").textContent = h < .05 ? "The shift starts" : `${long(Math.round(h * 4) / 4).replace(/^an hour$/, "1 hour")} in`; rows.forEach((b, j) => { const n = pickd.indexOf(P[j]), v = loss(R[P[j]], Math.min(h, n * SLOT)); b.style.setProperty("--v", v); b.lastChild.textContent = h >= n * SLOT ? (v < .01 && n ? "<1" : "+" + Math.round(v * 100)) : Math.round(v * 100) || ""; b.classList.toggle("in", h >= n * SLOT); });
      if (h < end) requestAnimationFrame(step); else done();
    }; requestAnimationFrame(step);
    function done() {
      const gap = Math.round((mine - best[0]) * 100), good = gap <= 2, b1 = best[1], w = pickd.map((i, k) => [i, loss(R[i], k * SLOT) - loss(R[i], b1.indexOf(i) * SLOT)]).sort((a, b) => b[1] - a[1])[0], pct = Math.round(100 * (worst[0] - mine) / (worst[0] - best[0]));
      q.querySelector("h2").textContent = good ? "Nobody could have ordered it better." : pct >= 80 ? "A good night." : pct >= 45 ? "It could have gone better." : "A hard night."; q.querySelector("p").textContent = `You lost ${Math.round(mine * 100)} points across the five. The best order loses ${Math.round(best[0] * 100)}, the worst ${Math.round(worst[0] * 100)}.${good ? "" : ` The costly wait was ${R[w[0]].l}: ${KIND[R[w[0]].k].toLowerCase()}.`}`;
      const text = `ran an emergency shift and scored ${pct} out of 100`, K = Play.keep("cost-of-an-hour"); if (day) Play.done("cost-of-an-hour", { score: pct, text }, day); K.set("best", Math.max(K.get("best", 0), pct));
      const o = el("p", "best"); o.append(el("b", "", "Best order: "), b1.map(i => R[i].l).join(", then ") + "."); ol.after(o); const r = closer("Points are on each condition's own scale, in this teaching model."), a = el("button", "go", "Another shift"); a.type = "button"; a.onclick = () => { game = { shift: 1 }; shift(); }; if (day) { const s = el("button", "", "Share"); s.type = "button"; s.onclick = () => guide.share(s, text); r.append(s); } r.append(a); q.querySelector(".qrow").replaceWith(r); a.focus({ preventScroll: true });
    }
  };
}
function ask() {
  const one = DL.indexOf(1), pool = R.map((r, i) => ({ i, c: cost(r, one) })).filter(o => !game.used.has(o.i)), hi = pool.filter(o => o.c >= .25), lo = pool.filter(o => o.c < .1 && cost(R[o.i], DL.indexOf(6)) >= .4), any = a => a[Math.floor(Math.random() * a.length)], p = [any(hi), any(lo)]; if (Math.random() < .5) p.reverse(); p.forEach(o => game.used.add(o.i)); game.p = p; game.n++;
  const q = $("qz"); q.className = "quiz"; q.hidden = false; const pair = el("div", "pair"); p.forEach((o, k) => { const b = el("button", "", R[o.i].l); b.type = "button"; b.onclick = () => answer(k); pair.append(b); });
  const row = el("div", "qrow"), x = el("button", "", "Close"); x.type = "button"; x.onclick = shut; row.append(el("p", "", `Round ${game.n} of 5`), x); q.replaceChildren(el("h2", "", "Both are an hour late. Which has lost more?"), el("p", "", "Judged by this teaching model, not by real patients."), pair, row); pair.firstChild.focus({ preventScroll: true });
}
function answer(k) {
  const one = DL.indexOf(1), six = DL.indexOf(6), { p } = game, w = p[0].c > p[1].c ? 0 : 1, ok = k === w; if (ok) game.ok++; tx = dl = one; $("delay").value = dl; cur = p[w].i; other = p[1 - w].i; panel(); list(); tell(); redraw();
  const q = $("qz"); q.className = "quiz after"; const bs = [...q.querySelectorAll(".pair button")]; bs.forEach((b, i) => { b.disabled = true; if (i === w) b.classList.add("win"); const v = el("span"); v.append(el("b", "", "+" + pts(p[i].c)), el("small", "", "points in the first hour")); if (p[i].c < .01) v.firstChild.textContent = "Under 1"; b.append(v); });
  const L = R[p[1 - w].i]; q.querySelector("h2").textContent = ok ? "Right." : "The other one."; q.querySelector("p").textContent = `${L.l} barely moves in the first hour here, then has lost ${pts(cost(L, six))} points by the sixth. Neither is safe to wait on.`;
  const row = q.querySelector(".qrow"), n = el("button", "go", game.n < 5 ? "Next pair" : "See how you did"); n.type = "button"; row.firstChild.textContent = `${game.ok} of ${game.n} so far`; row.append(n); n.focus({ preventScroll: true });
  n.onclick = () => { if (game.n < 5) return ask(); const s = game.ok; q.className = "quiz"; const r2 = el("div", "qrow"), a = el("button", "go", "Play again"), x = el("button", "", "Close"); a.type = x.type = "button"; a.onclick = () => { game = { n: 0, ok: 0, used: new Set() }; ask(); }; x.onclick = shut; r2.append(x, a); r2.style.marginTop = "18px"; q.replaceChildren(el("h2", "", `${s} of 5`), el("p", "", (s === 5 ? "You saw through every quiet one. " : s >= 3 ? "The quiet ones got past you now and then. " : "The quiet ones are built to do that. ") + "Conditions that look calm at one hour are the easiest to misjudge, which is why they sit behind the steep ridge in the landscape."), r2); a.focus({ preventScroll: true }); };
}
document.addEventListener("keydown", e => { if (e.key === "Escape") shut(); });
const pick = (i, scroll) => { cur = i; panel(); redraw(); if (scroll) $("board").scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" }); };
{
  const i1 = DL.indexOf(1), i6 = DL.indexOf(6), s = R.map(r => cost(r, i1)).sort((a, b) => b - a), share = Math.round(sum(s.slice(0, 20)) / sum(s) * 100), quiet = R.filter(r => r.k === 1).sort((a, b) => cost(b, i6) - cost(a, i6));
  function sum(a) { return a.reduce((x, y) => x + y, 0); }
  $("finding").replaceChildren("In this simulator, ", el("b", "", `20 of ${R.length} emergencies`), ` carry ${share}% of the harm from a one-hour delay. Another ${quiet.length} `, el("b", "", "look calm at one hour"), ", then take half of everything by six.");
  $("quiet").replaceChildren(...quiet.map(r => { const li = el("li"), b = el("button"); b.type = "button"; b.append(el("span", "nm", r.l)); b.insertAdjacentHTML("beforeend", spark(r)); b.append(el("span", "vl", `${pts(cost(r, i1))} at 1 h, ${pts(cost(r, i6))} at 6 h`)); b.onclick = () => pick(byId[r.id], true); li.append(b); return li; }));
  $("frag").textContent = `Which conditions land here depends heavily on the timings: only ${quiet.filter(r => r.st >= .7).length} of the ${quiet.length} held their place in 70% of tests. But about ${Math.round(R.reduce((x, r) => x + r.q, 0))} conditions fit the pattern in any one test, so trust the pattern more than the list.`;
  $("names").replaceChildren(...R.map(r => { const o = el("option"); o.value = r.l; return o; }));
  $("area").append(...D.systems.map(s => { const o = el("option", "", s.label); o.value = s.id; return o; }));
  $("find").addEventListener("change", e => { const q = e.target.value.trim().toLowerCase(), i = R.findIndex(r => r.l.toLowerCase() === q), j = i < 0 ? R.findIndex(r => r.l.toLowerCase().includes(q)) : i; if (q && j >= 0) pick(j); else e.target.value = R[cur].l; });
  $("find").addEventListener("focus", e => e.target.select());
  $("area").addEventListener("change", e => { area = e.target.value; list(); redraw(); });
  $("delay").max = ND - 1; $("delay").min = 1; $("delay").value = dl; const set = () => { stop(); tx = dl = +$("delay").value; $("delay").setAttribute("aria-valuetext", long(DL[dl])); panel(); list(); tell(); redraw(); }; $("delay").addEventListener("input", set); set();
  $("tk").replaceChildren(...[[.25, "15 min"], [1, "1 hour"], [3, "3"], [6, "6"], [24, "24"]].map(([h, t]) => { const e = el("span", "", t), f = (DL.indexOf(h) - 1) / (ND - 2); e.style.left = f * 100 + "%"; if (f === 1) e.style.transform = "translateX(-100%)"; return e; }));
  const k = D.checks, p = x => Math.round(x * 100); $("ck1").textContent = `${(k.septicPerHour * 100).toFixed(1)}`; $("ck2").textContent = `${(k.strokePerHour * 100).toFixed(1)} points of brain tissue an hour`; $("ck3").textContent = k.torsion.map(p).join("%, ") + "%"; $("ck4").textContent = p(k.dissection48) + "% dead at 48 hours, untreated"; 
  const EV = D.evidence.filter(e => !e.why), NO = D.evidence.filter(e => e.why), fixed = new Set(EV.filter(e => e.was).map(e => e.id));
  $("cover").replaceChildren("The treated outcome of ", el("b", "", `${new Set(EV.map(e => e.id)).size} of ${R.length} conditions`), ` is held against published patient data: ${EV.length} comparisons across ${new Set(EV.map(e => e.s)).size} body systems. `, el("b", "", `${fixed.size} were out by more than a factor of two`), ", every one of them because the simulator was too kind to a treated patient. None was more than twice too harsh. A further ", el("b", "", `${new Set([...NO, ...D.unmatched].map(e => e.id).filter(id => !EV.some(e => e.id === id))).size} conditions were searched`), " and produced nothing that could judge the model.");
  $("ev").replaceChildren(...EV.slice().sort((x, y) => (fixed.has(y.id) - fixed.has(x.id)) || y.pct - x.pct).map(e => {
    const tr = el("tr"), n = el("td", "", e.l), who = el("td", "", e.who), st = el("td", "", `${e.pct}% `), was = el("td", "", e.was == null ? "Not changed" : p(e.was / 100) + "%"), now = el("td", "", p(e.now / 100) + "%"), a = el("a", "", "Source");
    n.append(el("span", "sys", sys[e.s] || "")); a.href = e.src; st.append(a);
    who.dataset.l = "Study"; st.dataset.l = "They had"; was.dataset.l = "Before"; now.dataset.l = "Now";
    tr.append(n, who, st, was, now); return tr;
  }));
  $("gap").replaceChildren(...D.unmatched.map(u => { const li = el("li"); li.append(el("b", "", u.l + ". "), u.why); return li; }));
  $("nope").replaceChildren(...NO.map(e => { const li = el("li"); li.append(el("b", "", `${e.l}: ${e.who}, ${e.pct}%`), e.why + " "); const a = el("a", "", "Source"); a.href = e.src; li.append(a); return li; }));
}

guide = Play.mount({ slug: "cost-of-an-hour", name: "The cost of an hour", stage: "#board .show", corner: true, about: "239 simulated emergencies, and what waiting does to each. A teaching model, not medical advice.",
  daily: { ask: "Five patients, one team. Who goes first?", run: d => { stop(); game = { shift: 1 }; shift(d); } },
  back: () => { const b = Play.keep("cost-of-an-hour").get("best", 0); return b ? `Welcome back. Your best shift is ${b} out of 100.` : ""; },
  games: [["Run a shift", () => { stop(); game = { shift: 1 }; shift(); }], ["Test your instinct", () => { stop(); game = { n: 0, ok: 0, used: new Set() }; ask(); }]],
  tour: [["#view", "The landscape", "Each row is one emergency. Left to right, treatment starts later. Height is the harm that delay adds."], ["#play", "Let the clock run", "Watch which ones cannot wait, and which look calm and then collapse."], ["#sidebar", "Any condition, up close", "Pick a row or search for one to see its own curve."], ["#quiz", "Challenges", "Run a shift with five patients, or test your instinct on pairs."]],
  keys: [["Drag", "Turn the view"], ["Esc", "Close a panel"]] });

/* ---------- the coast ---------- */
try { scene(); } catch (e) { console.warn("3D view unavailable; the rest of the page still works.", e); $("view").remove(); document.querySelector(".seg").remove(); }
function scene() {
  const view = $("view"), renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  view.prepend(renderer.domElement); renderer.domElement.setAttribute("aria-hidden", "true");
    const NC = (ND - 1) * 2 + 1, NR = R.length, PX = .4, PZ = .054, HI = 3.1, wx = c => (c - (NC - 1) / 2) * PX, wz = r => (r - (NR - 1) / 2) * PZ;
  const a = [], h = []; R.forEach((r, i) => { for (let c = 0; c < NC; c++) { a.push(wx(c), wz(i), i, c); h.push(Math.max(0, val(r, Math.min(ND - 1.0001, c / 2)))); } });
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), g = new THREE.InstancedBufferGeometry(); g.index = box.index; g.attributes.position = box.attributes.position; g.attributes.normal = box.attributes.normal;
  g.setAttribute("aA", new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.setAttribute("aH", new THREE.InstancedBufferAttribute(new Float32Array(h), 1)); const vis = new THREE.InstancedBufferAttribute(new Float32Array(h.length).fill(1), 1); g.setAttribute("aV", vis); g.instanceCount = h.length;
  const U = { uSel: { value: cur }, uHov: { value: -9 }, uCol: { value: 0 }, uIn: { value: still ? 1 : 0 }, uGold: { value: new THREE.Color() }, uFloor: { value: new THREE.Color() }, uLift: { value: .2 } };
  const head = `attribute vec4 aA; attribute float aH,aV; uniform float uSel,uHov,uCol,uIn; uniform vec3 uGold,uFloor; varying vec3 vC;
  vec3 place(vec3 p){ float s=clamp(uIn*2.4-aA.w/${NC}.*.6-aA.z/${NR}.*.8,0.,1.); s=1.-pow(1.-s,3.); float hh=aH*aV*s;
    vec3 a=vec3(.013,.305,.896),b=vec3(.258,.107,.922),c=vec3(.783,.040,.347); vec3 k=hh<.5?mix(a,b,hh*2.):mix(b,c,hh*2.-1.); k=mix(uFloor,k,smoothstep(.004,.07,hh));
    float row=1.-step(.5,abs(aA.z-uSel)), hov=1.-step(.5,abs(aA.z-uHov)), past=smoothstep(.9,-.6,aA.w-uCol), col=exp(-abs(aA.w-uCol)*1.1); k=mix(k,uGold,row); k=mix(k,vec3(1.),hov*(1.-row)*.65); k*=mix(.36+.3*max(row,hov),1.,past); vC=k+uGold*col*.55*smoothstep(.0,.05,hh+.02);
    float wide=max(row,hov); return vec3(aA.x+p.x*${(PX * .93).toFixed(3)}, p.y*(hh*${HI.toFixed(1)}+.03+wide*.05), aA.y+p.z*(${(PZ * .86).toFixed(4)}+wide*.06)); }`;
  const patch = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\n" + head).replace("#include <begin_vertex>", "vec3 transformed=place(position);"); };
  const mat = new THREE.MeshStandardMaterial({ roughness: .42, metalness: .1 }); mat.onBeforeCompile = sh => { patch(sh); sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vC; uniform float uLift;").replace("#include <color_fragment>", "diffuseColor.rgb=vC;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=vC*uLift;"); };
  const dep = new THREE.MeshDepthMaterial(); dep.onBeforeCompile = patch; const mesh = new THREE.Mesh(g, mat); mesh.customDepthMaterial = dep; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  const sc = new THREE.Scene(), grp = new THREE.Group(); grp.add(mesh); sc.add(grp); const cam = new THREE.PerspectiveCamera(30, 1, 1, 140), DIST = 30.74; cam.position.z = DIST; cam.updateMatrixWorld();
  const key = new THREE.DirectionalLight("#fff", 2.3); key.position.set(-9, 14, 12); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.001; key.shadow.normalBias = .03; Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 }); sc.add(key);
  { const e = new THREE.Scene(), add = (col, k, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new THREE.Color("#0C0814"); add("#fff", 8, 8, 2.4, 0, 7, 3); add("#2F7BFF", 4, 4, 6, -8, 0, 1); add("#FF3E9E", 5, 4, 5, 7, 1, -5); const pm = new THREE.PMREMGenerator(renderer); sc.environment = pm.fromScene(e, .04).texture; pm.dispose(); sc.environmentIntensity = .7;
    U.uGold.value.set("#FFB02E"); U.uFloor.value.set("#1C1530"); U.uLift.value = .34; key.intensity = 2.1; const rim = new THREE.DirectionalLight("#FF5CB4", 1.6); rim.position.set(10, 5, -12); sc.add(rim); }
  // Polished ground under the range, fading into the dark, and a sheet of light where the clock stands.
  const pic = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d")); return new THREE.CanvasTexture(c); };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(46, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#150E22", roughness: .38, metalness: .5, transparent: true, alphaMap: pic(256, 256, x => { const r = x.createRadialGradient(128, 128, 30, 128, 128, 128); r.addColorStop(0, "#fff"); r.addColorStop(.45, "#999"); r.addColorStop(1, "#000"); x.fillStyle = r; x.fillRect(0, 0, 256, 256); }) })); ground.position.y = -.06; ground.receiveShadow = true; grp.add(ground);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(NR * PZ + 1.2, HI * 1.25).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#FFB545", map: pic(8, 128, x => { const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,1)"); x.fillStyle = g; x.fillRect(0, 0, 8, 128); }), transparent: true, opacity: .3, side: 2, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); sheet.position.y = HI * .625; grp.add(sheet);
  const lab = (t, c) => view.appendChild(el("span", c || "", t)), ticks = [[0, "No delay"], [DL.indexOf(.25), "15 min"], [DL.indexOf(1), "1 h"], [DL.indexOf(3), "3 h"], [DL.indexOf(6), "6 h"], [ND - 1, "24 h"]].map(([i, t]) => ({ i, s: lab(t, "tick") })), ends = [lab("Turns fastest", "tick"), lab("Turns slowest", "tick")], tip = view.appendChild(el("div", "tip"));
  let W, H, phone, mode = 0, flat = 0, yaw = innerWidth < 720 ? .92 : .6, tilt = innerWidth < 720 ? .62 : .5, at0 = still ? tx * 2 : 0, hov = null, raf = 0, last = 0; const v = new THREE.Vector3(), proj = (x, y, z) => { v.set(x, y, z).applyMatrix4(grp.matrixWorld).project(cam); return [(v.x * .5 + .5) * W, (.5 - v.y * .5) * H]; };
  function layout() {
    const e = flat * flat * (3 - 2 * flat), vh = 2 * DIST * Math.tan(15 * Math.PI / 180), vw = vh * cam.aspect, wX = NC * PX, wZ = NR * PZ;
    const sideW = W > 1000 ? W - $("sidebar").offsetLeft + 16 : 0, aw = vw * (1 - sideW / W); grp.rotation.set(tilt + (Math.PI / 2 - tilt) * e, yaw * (1 - e), 0); const kl = phone ? Math.min(vw / 13.2, vh / 21) : Math.min(aw / 20.5, vh / (H < 740 ? 17 : 14.6)); grp.scale.set(kl + (aw * (phone ? .93 : .80) / wX - kl) * e, kl + (.12 - kl) * e, kl + (vh * (phone ? .42 : .44) / wZ - kl) * e); grp.position.set(-sideW / W * vw / 2 + (phone ? 0 : aw * .045 * (1 - e)), (phone ? -.02 : (H < 740 && !phone ? -.09 : -.055) + (H < 740 ? .08 : .045) * e) * vh, 0); sheet.material.opacity = .3 * (1 - e); ground.material.opacity = 1 - e; ground.visible = e < .98; grp.updateMatrixWorld();
    const zf = wZ / 2 + .35; ticks.forEach(t => { const p = e > .5 ? proj(wx(t.i * 2), 0, -wZ / 2 - .2) : proj(wx(t.i * 2), 0, zf), q = t.s.offsetWidth / 2 + 6; t.s.style.transform = `translate(${Math.max(q, Math.min(W - q, p[0]))}px,${p[1]}px) translate(-50%,${e > .5 ? "-190%" : "20%"})`; t.s.style.opacity = phone && t.i === DL.indexOf(.25) || (e > .5 ? 0 : p[1] > H - (phone ? 215 : 150)) ? 0 : 1; });
    [[-wZ / 2, 0], [wZ / 2, 1]].forEach(([z, i]) => { const s = ends[i], p = i ? proj(wx(NC - 1) + .5, 0, z) : proj(wx(0) - .3, 0, z); s.style.transform = e > .5 ? `translate(${proj(wx(NC - 1), 0, 0)[0] - s.offsetWidth - 8}px,${proj(0, 0, z)[1] + (i ? -28 : 8)}px)` : `translate(${Math.max(s.offsetWidth * .5 + 4, Math.min(W - s.offsetWidth - 8, p[0]))}px,${p[1]}px) translate(${i ? "0,-50%" : "-45%,70%"})`; if (i && e <= .5) s.style.opacity = !phone && p[0] + s.offsetWidth + 8 > W - sideW ? 0 : 1; else s.style.opacity = 1; });
  }
  function frame(now) {
    const dt = still ? 9 : Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; let busy = false; if (Math.abs(mode - flat) > .002) { flat += (mode - flat) * (1 - Math.exp(-dt * 6)); busy = true; } else flat = mode;
    if (U.uIn.value < 1) { U.uIn.value = Math.min(1, U.uIn.value + dt / 1.7); busy = true; }
    let ch = false; R.forEach((r, i) => { const to = shown(r) ? 1 : 0, x = vis.array[i * NC]; if (Math.abs(to - x) > .003 || (x !== to)) { const n = Math.abs(to - x) < .01 ? to : x + (to - x) * (1 - Math.exp(-dt * 8)); vis.array.fill(n, i * NC, i * NC + NC); ch = true; if (n !== to) busy = true; } }); if (ch) vis.needsUpdate = true;
    const goal = tx * 2; if (Math.abs(goal - at0) > .01) { at0 += (goal - at0) * (1 - Math.exp(-dt * (U.uIn.value < 1 ? 2.2 : 9))); busy = true; } else at0 = goal; U.uCol.value = at0; sheet.position.x = wx(at0); U.uSel.value = cur; if (other >= 0) U.uHov.value = other; else if (!hov) U.uHov.value = -9; layout(); renderer.render(sc, cam); raf = busy ? requestAnimationFrame(frame) : 0;
  }
  redraw = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new ResizeObserver(() => { W = view.clientWidth; H = view.clientHeight; phone = W < 640; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); redraw(); }).observe(view);
  const hit = (px, py) => { let best = null, bd = 13; R.forEach((r, i) => { if (!shown(r)) return; for (let c = 0; c < NC; c++) { const p = proj(wx(c), h[i * NC + c] * HI, wz(i)), d = Math.hypot((px - p[0]) * .45, py - p[1]) - i * .004; if (d < bd) { bd = d; best = { i, c, x: p[0], y: p[1] }; } } }); return best; };
  const show = q => { hov = q; U.uHov.value = q ? q.i : -9; tip.style.opacity = q ? 1 : 0; if (q) { const r = R[q.i], x = q.c / 2, d = DL[Math.floor(x)] + (DL[Math.min(ND - 1, Math.floor(x) + 1)] - DL[Math.floor(x)]) * (x % 1); tip.replaceChildren(el("b", "", r.l), `${pts(h[q.i * NC + q.c])} points lost at a delay of ${dur(d >= 1 ? Math.round(d * 10) / 10 : d)}`); const tw = tip.offsetWidth, th = tip.offsetHeight; tip.style.transform = `translate(${Math.max(8, Math.min(W - tw - 8, q.x - tw / 2))}px,${q.y - th - 14 < 6 ? q.y + 18 : q.y - th - 14}px)`; } redraw(); };
  let drag = null; const cv = renderer.domElement, at = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, y0: yaw, t0: tilt, moved: false }; try { cv.setPointerCapture(e.pointerId); } catch {} });
  cv.addEventListener("pointermove", e => { if (drag) { const d = e.clientX - drag.x; if (Math.abs(d) > 5) drag.moved = true; if (drag.moved && !mode) { yaw = Math.max(-.3, Math.min(1.45, drag.y0 + d * .004)); if (e.pointerType === "mouse") tilt = Math.max(.18, Math.min(1.2, drag.t0 + (e.clientY - drag.y) * .003)); show(null); } } else show(hit(...at(e))); });
  cv.addEventListener("pointerup", e => { if (drag && !drag.moved) { const q = hit(...at(e)); if (q) { show(q); pick(q.i); } } drag = null; }); cv.addEventListener("pointercancel", () => drag = null); cv.addEventListener("pointerleave", () => { if (!drag) show(null); });
  const seg = [$("land"), $("side")], press = () => seg.forEach((b, i) => b.setAttribute("aria-pressed", mode === i)); press(); seg.forEach((b, i) => b.onclick = () => { mode = i; press(); show(null); });
}
