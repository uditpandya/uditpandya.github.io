// One dot is one public record. Pick a question and the same dots rearrange into its answer.
// Every arrangement is written once into buffers; the vertex shader flies each dot from the last one to the next.
import * as Play from "/assets/play.js?v=3";
import * as THREE from "../patient-simulator/vendor/three.min.js";

export async function mount({ D, R, yearOf, topic, start, changed }) {
  const [K, LAND] = await Promise.all(["dots.json", "land.json"].map(async f => (await fetch(new URL(f, import.meta.url), { cache: "no-cache" })).json()));
  const $ = id => document.getElementById(id), el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const fmt = n => Math.round(n).toLocaleString("en-US"), money = n => n >= 1e9 ? `${(n / 1e9).toFixed(1)} billion` : n >= 1e6 ? `${(n / 1e6).toFixed(n < 1e7 ? 1 : 0)} million` : fmt(n), pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, Y0 = 2018, NOW = +D.end.slice(0, 4), NY = NOW - Y0 + 1;
  const the = t => /^(United|Netherlands|Philippines|Bahamas)/.test(t) ? "the " + t : t, cap = t => t[0].toUpperCase() + t.slice(1), place = c => LAND.names[c] || c || "No country given";

  /* ---------- the dots ---------- */
  const claims = K.rows.reduce((s, x, i) => s + (i % 5 === 4 ? x : 0), 0), others = R.filter(r => r[0] > 0), N = claims + others.length;
  const kind = new Uint8Array(N), year = new Uint8Array(N), A = { country: Array(N), sector: Array(N), gang: Array(N), vendor: Array(N), harm: Array(N), kind }, rec = Array(N), code = Object.fromEntries(Object.entries(LAND.names).map(([k, v]) => [v, k]));
  code["The Netherlands"] = "NL"; code["Czech Republic"] = "CZ";
  let n = 0;
  for (let i = 0; i < K.rows.length; i += 5) for (let k = 0; k < K.rows[i + 4]; k++, n++) { year[n] = K.rows[i]; A.country[n] = K.countries[K.rows[i + 1]]; A.sector[n] = K.sectors[K.rows[i + 2]]; A.gang[n] = K.gangs[K.rows[i + 3]]; }
  for (const r of others) { kind[n] = r[0]; year[n] = yearOf(r) - Y0; rec[n] = r; if (r[0] === 2) A.vendor[n] = r[5]; if (r[0] === 4) A.country[n] = code[r[5]] || r[5]; if (r[0] === 5) A.harm[n] = r[2]; n++; }
  const rnd = new Float32Array(N); for (let i = 0; i < N; i++) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; rnd[i] = x - Math.floor(x); }
  const ALL = Array.from({ length: N }, (_, i) => i), of = k => ALL.filter(i => kind[i] === k), KIND = [0, 1, 2, 3, 4, 5].map(of);
  const NAMES = ["Ransomware claims", "Data breaches", "Flaws used in attacks", "Hacks reported to investors", "Privacy fines", "AI incidents"], TOPIC = ["ransomware", "breaches", "exploited", "filings", "fines", "ai_incidents"];
  const group = (ids, f) => { const m = new Map(); for (const i of ids) { const k = f(i); if (k == null || k === "") continue; m.has(k) ? m.get(k).push(i) : m.set(k, [i]); } return [...m].sort((a, b) => b[1].length - a[1].length); };
  const inY = (ids, y) => ids.reduce((s, i) => s + (year[i] === y - Y0), 0);

  /* ---------- colour ---------- */
  const isLight = () => false;   // the stage is night in both themes; the page around it follows the reader
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const PINK = rgb("#E5399F"), VIOLET = rgb("#8B5CF6"), BLUE = rgb("#2196F3"), GOLD = rgb("#FFB648"), DEEP = rgb("#37308A"), HUE = [PINK, rgb("#FF7AC0"), rgb("#C2318F"), rgb("#FFB3DA"), VIOLET, BLUE];
  // Older years are deep, newer ones bright, this year gold: growth can be read inside a single tower.
  const aged = (base, i) => year[i] === NY - 1 ? GOLD : mix(mix(base, DEEP, .62), base, year[i] / (NY - 2));

  /* ---------- arrangements ---------- */
  // out: pos (3 per dot), size, col, labels [{t, n: per year, p, pick}]
  const blank = () => ({ pos: new Float32Array(N * 3), size: new Float32Array(N), col: new Float32Array(N * 3), labels: [], pads: [] });
  const put = (o, i, x, y, z, s, c) => { o.pos[i * 3] = x; o.pos[i * 3 + 1] = y; o.pos[i * 3 + 2] = z; o.size[i] = s; o.col.set(c, i * 3); };
  const perYear = ids => { const a = Array(NY).fill(0); for (const i of ids) a[year[i]]++; return a; };
  function tower(o, ids, x, z, w, colour) { if (ids.length) o.pads.push([x, z, w + 1.6, colour(ids[0])]); ids.sort((a, b) => year[a] - year[b]); ids.forEach((i, k) => { const q = k % (w * w), l = Math.floor(k / (w * w)); put(o, i, x + q % w - (w - 1) / 2, l, z + Math.floor(q / w) - (w - 1) / 2, .94, colour(i)); }); return Math.ceil(ids.length / (w * w)); }
  function grid(o, groups, w, cols, gap, colour, field, name = x => x) {
    groups.forEach(([k, ids], g) => { const c = g % cols, r = Math.floor(g / cols), inRow = Math.min(cols, groups.length - r * cols), x = (c - (inRow - 1) / 2) * (w + gap), z = r * (w + gap), h = tower(o, ids, x, z, w, colour); o.labels.push({ t: name(k), n: perYear(ids), p: [x, h + 1.5, z], pick: field && { field, value: k, label: name(k) } }); });
  }
  // Spheres on a floor, largest in the middle. Volume follows the amount.
  function pack(o, ids, amount, colour, words, top) {
    ids = ids.filter(i => amount(i) > 0).sort((a, b) => amount(b) - amount(a)); const m = amount(ids[0]) || 1, big = [], cell = new Map(), G = .16, key = (a, b) => a * 4096 + b; let s = 0, size = -1;   // one walk outward per size class, so thousands of balls place quickly
    ids.forEach((i, k) => {
      const r = Math.max(.012, Math.cbrt(amount(i) / m)), pad = .01 + r * .03, c5 = r >= .2 ? 0 : r >= .1 ? 1 : r >= .05 ? 2 : r >= .025 ? 3 : 4, den = [90, 220, 600, 1100, 1600][c5]; if (c5 !== size) { size = c5; s = 0; } let x = 0, z = 0;
      for (; ; s++) { const d = Math.sqrt(s / den), a = s * 2.399963; x = Math.cos(a) * d; z = Math.sin(a) * d; let ok = true;
        for (const b of big) if ((x - b[0]) ** 2 + (z - b[1]) ** 2 < (r + b[2] + pad) ** 2) { ok = false; break; }
        if (ok && r < G / 2) { const cx = Math.floor(x / G) + 2048, cz = Math.floor(z / G) + 2048; for (let u = -1; ok && u < 2; u++) for (let v = -1; ok && v < 2; v++) for (const b of cell.get(key(cx + u, cz + v)) || []) if ((x - b[0]) ** 2 + (z - b[1]) ** 2 < (r + b[2] + pad) ** 2) { ok = false; break; } }
        if (ok) break; }
      if (r >= G / 2) big.push([x, z, r]); else { const c = key(Math.floor(x / G) + 2048, Math.floor(z / G) + 2048); (cell.get(c) || cell.set(c, []).get(c)).push([x, z, r]); }
      put(o, i, x, r, z, r * 2, colour(i)); if (k < top) { const a = Array(NY).fill(0); a[year[i]] = amount(i); o.labels.push({ t: rec[i][2], n: a, say: words, p: [x, r * 2 + .04, z], dot: i, pick: { dot: i } }); }
    });
  }
  const ball = (la, lo, r) => { la *= Math.PI / 180; lo *= Math.PI / 180; return [Math.cos(la) * Math.sin(lo) * r, Math.sin(la) * r, Math.cos(la) * Math.cos(lo) * r]; };
  function globe(o, ids) {
    const gs = group(ids, i => A.country[i]), H = .0098, Q = .0062;
    for (const [c, list] of gs) {
      const cells = LAND.cells[c]; if (!cells) continue; const m = cells.length / 2, P = m * 4; list.sort((a, b) => year[a] - year[b]); let top = 0, ti = 0;
      list.forEach((i, k) => { const q = k % P, l = Math.floor(k / P), j = (q * 7919) % P, cl = j >> 2, lo = cells[cl * 2], la = cells[cl * 2 + 1], r = 1.006 + l * H, p = ball(la, lo, r), f = Math.cos(lo * Math.PI / 180), g = Math.sin(lo * Math.PI / 180), dx = (j & 1 ? 1 : -1) * Q, dy = (j & 2 ? 1 : -1) * Q, s = Math.sin(la * Math.PI / 180); put(o, i, p[0] + f * dx - g * s * dy, p[1] + Math.cos(la * Math.PI / 180) * dy, p[2] - g * dx - f * s * dy, .0112, aged(PINK, i)); if (l >= top) { top = l; ti = cl; } });
      let x = 0, y = 0, z = 0; for (let k = 0; k < m; k++) { const p = ball(cells[k * 2 + 1], cells[k * 2], 1); x += p[0]; y += p[1]; z += p[2]; } const s = (1.03 + top * H) / Math.hypot(x, y, z);
      o.labels.push({ t: place(c), n: perYear(list), p: [x * s, y * s, z * s], pick: { field: "country", value: c, label: place(c) } });
    }
    const lost = ids.filter(i => !LAND.cells[A.country[i]]).sort((a, b) => year[a] - year[b]); lost.forEach((i, k) => { const a = k * 2.399963, r = 1.62 + rnd[i] * .1; put(o, i, Math.cos(a) * r, (rnd[(i + 7) % N] - .5) * .03, Math.sin(a) * r, .0112, aged(PINK, i)); });
    o.labels.length = Math.min(o.labels.length, 26); o.lost = lost.length; o.globe = true;
  }

  /* ---------- the questions ---------- */
  const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1), rise = (a, b) => b ? a >= b ? `up ${pct(a - b, b)}%` : `down ${pct(b - a, b)}%` : "new";
  const LATE = `${NOW} so far`, VIEWS = [
    { id: "worse", field: "kind", q: "Is it getting worse?", kinds: [0, 1, 2, 3, 4, 5], takes: [], yaw: -.52, pitch: .4, key: [["Attacks", PINK], ["Privacy fines", VIOLET], ["AI incidents", BLUE]],
      build(o) { const w = 12; KIND.forEach((ids, k) => { for (let y = 0; y < NY; y++) { const g = ids.filter(i => year[i] === y), x = y * 18, z = k * 19, h = tower(o, g, x, z, w, i => HUE[k]); if (y === NY - 1) o.labels.push({ t: NAMES[k], n: perYear(g), p: [x + 8, Math.min(h, 40) / 2, z], side: true, pick: { field: "kind", value: k, label: NAMES[k] } }); } }); for (let y = 0; y < NY; y++) o.labels.push({ t: String(Y0 + y), p: [y * 18, -5, 5 * 19 + 10], tick: true }); },
      say() { const a = KIND.map(k => [inY(k, NOW), inY(k, NOW - 1)]); const up = a.filter(x => x[0] > x[1]).length; return [`Ransomware is pulling away from everything else.`, `Gangs have claimed ${fmt(a[0][0])} victims in ${LATE}, against ${fmt(inY(KIND[0], 2020))} in all of 2020. ${up} of the six are already above their ${NOW - 1} total.`, `Every tower uses the same scale, which is why the other five look flat. A taller tower can also mean the source looks harder.`]; } },
    { id: "where", field: "country", q: "Where does ransomware hit?", kinds: [0], takes: ["country", "sector", "gang"], yaw: .75, pitch: .42, year: true,
      build(o, ids) { globe(o, ids); },
      say(ids, o) { const g = group(ids, i => A.country[i]), known = ids.length - o.lost, eu = o.labels.slice(1, 5).map(l => the(l.t)); return [g[0] ? `${cap(the(place(g[0][0])))} takes ${pct(g[0][1].length, known)}% of the hits.` : "No claims match.", `Next come ${list(eu)}.`, `The height of a pile is victims per patch of land, so small, dense countries spike. ${fmt(o.lost)} claims name no country${sel ? "" : ", most of them from 2021 to 2023"}, and circle the globe as a ring.`]; } },
    { id: "who", field: "sector", q: "Which sectors get hit?", kinds: [0], takes: ["country", "sector", "gang"], yaw: -.4, pitch: .42, year: true,
      build(o, ids) { const g = group(ids, i => A.sector[i]), w = g[0]?.[1].length > 2500 ? 10 : g[0]?.[1].length > 500 ? 6 : 4; grid(o, g, w, 4, w * .9, i => aged(PINK, i), "sector"); },
      say(ids) { const g = group(ids, i => A.sector[i]), f = g.map(x => [x[0], inY(x[1], NOW), inY(x[1], NOW - 1)]).filter(x => x[2] >= 30).sort((a, b) => b[1] / b[2] - a[1] / a[2])[0], top = g[0]; return [top ? `${top[0]} leads with ${fmt(top[1].length)} victims.` : "No claims match.", `${f ? `The fastest riser is ${f[0].toLowerCase()}, ${rise(f[1], f[2])} on all of ${NOW - 1}, with ${NOW} not yet over.` : ""}`, `Each tower is stacked by year, with ${NOW} in gold on top.`]; } },
    { id: "gangs", field: "gang", q: "Who is behind it?", kinds: [0], takes: ["country", "sector", "gang"], yaw: -.5, pitch: .5, year: true,
      build(o, ids) { const mean = x => x[1].reduce((s, i) => s + year[i], 0) / x[1].length, g = group(ids, i => A.gang[i]).slice(0, 12).sort((a, b) => mean(a) - mean(b)), m = Math.max(1, ...g.flatMap(x => perYear(x[1]))), w = m > 500 ? 6 : m > 120 ? 4 : 3, p = w * 2; g.forEach(([k, l], r) => { for (let y = 2; y < NY; y++) tower(o, l.filter(i => year[i] === y), y * p * 1.25, r * p, w, i => aged(PINK, i)); o.labels.push({ t: k, n: perYear(l), p: [NY * p * 1.25 - p * .3, 1, r * p], side: true, pick: { field: "gang", value: k, label: k } }); }); for (let y = 2; y < NY; y++) o.labels.push({ t: String(Y0 + y), p: [y * p * 1.25, -2, g.length * p], tick: true }); },
      say(ids) { const best = y => group(ids.filter(i => year[i] === y - Y0), i => A.gang[i])[0], lead = [NOW - 4, NOW - 2, NOW].map(y => [y, best(y)]).filter(x => x[1]), s = D.layers.ransomware.stress; const tops = []; for (let y = 2020; y <= NOW; y++) { const b = best(y); if (b) tops.push(b[0]); } return [`${new Set(tops).size} different gangs have led in ${tops.length} years.`, `${list(lead.map(([y, b]) => `${b[0]} led in ${y}`))}.`, `The twelve busiest are shown, ordered by when they were active, so the wave moves from back to front.${s?.life ? ` The typical gang that has gone quiet lasted about ${Math.round(s.life)} months.` : ""}`]; } },
    { id: "software", field: "vendor", q: "Whose software gets attacked?", kinds: [2], takes: ["vendor"], yaw: -.4, pitch: .42, year: true,
      build(o, ids) { grid(o, group(ids, i => A.vendor[i]).slice(0, 16), 4, 4, 4.4, i => aged(PINK, i), "vendor"); },
      say(ids) { const g = group(ids, i => A.vendor[i]), t = g.slice(0, 5).reduce((s, x) => s + x[1].length, 0); return [`Five vendors account for ${pct(t, ids.length)}% of the flaws.`, `${g[0][0]} has ${fmt(g[0][1].length)} of ${fmt(ids.length)}.`, `More products means more flaws to find, so this is reach, not carelessness. The list began in November 2021, and the 2022 layer is thick because older flaws were loaded in then.`]; } },
    { id: "breaches", q: "How big do breaches get?", kinds: [1], takes: [], yaw: .2, pitch: .8, year: true,
      build(o, ids) { pack(o, ids, i => rec[i][4], i => aged(PINK, i), v => money(v) + " accounts", 9); },
      say(ids) { const s = [...ids].sort((a, b) => rec[b][4] - rec[a][4]), all = s.reduce((x, i) => x + rec[i][4], 0), t = s.slice(0, 10).reduce((x, i) => x + rec[i][4], 0); return [`Ten breaches hold ${pct(t, all)}% of the leaked accounts.`, `The typical breach holds ${money(rec[s[s.length >> 1]][4])}. The largest, ${rec[s[0]][2]}, holds ${money(rec[s[0]][4])}.`, `Each ball is one breach, sized by accounts. Several of the largest are collections of older leaks, not one break-in.`]; } },
    { id: "fines", q: "Where does the fine money go?", kinds: [4], takes: ["country"], yaw: .2, pitch: .8, year: true,
      build(o, ids) { pack(o, ids, i => rec[i][4] || 0, i => aged(VIOLET, i), v => "€" + money(v), 9); },
      say(ids) { const s = ids.filter(i => rec[i][4]).sort((a, b) => rec[b][4] - rec[a][4]), all = s.reduce((x, i) => x + rec[i][4], 0), t = s.slice(0, 10).reduce((x, i) => x + rec[i][4], 0); return [`Ten fines are ${pct(t, all)}% of the money.`, `${fmt(s.length)} fines add up to €${money(all)}, but the typical one is €${money(rec[s[s.length >> 1]][4])}.`, `Each ball is one GDPR fine, sized by its amount. The dust between the big ones is the typical fine. Fines with no public amount are left out.`]; } },
    { id: "ai", field: "harm", q: "What goes wrong with AI?", kinds: [5], takes: ["harm"], yaw: -.4, pitch: .42, year: true, key: [["Done on purpose", PINK], ["Failure or accident", BLUE]],
      build(o, ids) { const mean = i => /Done on purpose/.test(rec[i][3]); grid(o, group(ids, i => A.harm[i] === "Not yet classified" ? "" : A.harm[i]).slice(0, 12), 4, 4, 5, i => mix(mean(i) ? PINK : BLUE, DEEP, .45 * (1 - year[i] / (NY - 1))), "harm"); },
      say(ids) { const g = group(ids, i => A.harm[i]), p = y => { const a = ids.filter(i => year[i] === y - Y0); return pct(a.filter(i => /Done on purpose/.test(rec[i][3])).length, a.length); }; return [p(NOW) > 50 ? `Mostly, someone uses it to do harm.` : `Mostly, the system itself fails.`, `The largest pile is ${g[0][0].toLowerCase()}, ${fmt(g[0][1].length)} of ${fmt(ids.length)}. In 2018, ${p(2018)}% of incidents were someone using AI to cause harm on purpose. In ${NOW} so far it is ${p(NOW)}%.`, `Pink dots were done on purpose, blue ones were failures or accidents. Recent months are still being added.`]; } },
  ];

  /* ---------- the page around the scene ---------- */
  const host = $("dots"), stage = host.closest(".dscene"), asks = $("asks"), chip = $("follow"), slider = $("upto"), play = $("play");
  let view = null, sel = null, now = null, upto = NOW, timer = 0, scene = null;
  VIEWS.forEach((v, k) => { const b = el("button", "", v.q); b.type = "button"; b.onclick = () => go(v.id); v.b = b; asks.append(b); });
  { const b = el("button", "draw", "Draw it yourself"), FULL = NOW - Y0, ASK = ["How many ransomware victims a year?", "How many data breaches a year?", "How many software flaws used in attacks a year?", "How many hacks reported to investors a year?", "How many privacy fines a year?", "How many AI incidents a year?"]; b.type = "button"; b.setAttribute("aria-pressed", "false"); asks.append(b);
    import("./draw.js?v=4").then(m => {
      const base = KIND.map((ids, k) => ({ view: VIEWS.find(v => v.kinds.length === 1 && v.kinds[0] === k)?.id, name: NAMES[k], ask: ASK[k], v: perYear(ids).slice(0, FULL) }));
      const cut = (k, f, n, view, name, askIt) => group(KIND[k], i => A[f][i]).slice(0, n).filter(([c]) => !/unknown|not (given|known|stated)|other|^$/i.test(String(c))).map(([c, ids]) => ({ view, name: name(c), ask: askIt(c), v: perYear(ids).slice(0, FULL) }));
      const more = [...cut(0, "country", 14, "where", c => `Ransomware victims in ${the(place(c))}`, c => `How many ransomware victims a year in ${the(place(c))}?`), ...cut(0, "sector", 9, "who", c => `Ransomware victims in ${String(c).toLowerCase()}`, c => `How many ransomware victims a year in ${String(c).toLowerCase()}?`), ...cut(2, "vendor", 5, "software", c => `${c} flaws used in attacks`, c => `How many ${c} flaws were used in attacks each year?`), ...cut(4, "country", 5, "fines", c => `Privacy fines in ${the(place(c))}`, c => `How many privacy fines a year in ${the(place(c))}?`)];
      let guide = null; const G = m.setup({ stage, open: b, y0: Y0, still, share: (e, t) => guide.share(e, t), go: s => go(s.view || VIEWS[0].id), series: [...base, ...more].filter(s => s.v.slice(0, 3).some(n => n > 0) && Math.max(...s.v) >= 20) });
      guide = Play.mount({ slug: "incident-monitor", name: "Incident monitor", stage: ".dscene", corner: true, about: `${fmt(N)} public records since 2018. One dot is one record.`,
        daily: { ask: "Draw one trend from memory. How close can you get?", run: G.daily },
        back: () => { const K2 = Play.keep("incident-monitor"), was = K2.get("count", 0); K2.set("count", N); return was && N > was ? `${fmt(N - was)} new records since your last visit.` : ""; },
        facts: true, games: [["Draw five lines", G.start]],
        tour: [["#asks", "Ask a question", "Every dot flies into the answer. Towers, a globe, or balls sized by money."], [".asks .draw", "Draw it yourself", "Sketch the trend you expect, then see the real one."], ["#play", "Play the years", "Watch the records pile up from 2018, or drag the slider to any year."], ["#dots", "Click anything", "A tower, a country or a company opens its profile. Drag to turn it."]],
        keys: [["Drag", "Turn the view"], ["Esc", "Close a panel"]] });
      Play.keep("incident-monitor").set("count", N);
    }); }
  slider.min = Y0; slider.max = NOW; slider.value = NOW;
  function go(id, keep) {
    const v = VIEWS.find(x => x.id === id) || VIEWS[0]; if (sel && !v.takes.includes(sel.field)) sel = null; if (sel?.field === "country" && view && view.kinds[0] !== v.kinds[0] && !keep) sel = null; view = v; stop(); upto = NOW;
    let ids = v.kinds.length > 1 ? ALL : KIND[v.kinds[0]]; if (sel) ids = ids.filter(i => A[sel.field][i] === sel.value);
    now = blank(); now.ids = ids; if (ids.length) v.build(now, ids);
    const [a, b, note] = ids.length ? v.say(ids, now) : ["Nothing matches.", "Stop following to see every record again."];
    for (const x of VIEWS) x.b.setAttribute("aria-pressed", x === v);
    const how = el("details", "how2"); how.append(el("summary", "", "How to read this"), el("p", "", `${note || ""} One dot is one record: ${fmt(now.size.reduce((s, x) => s + (x > 0), 0))} are drawn.`));
    $("ans").replaceChildren(el("h2", "", a), el("p", "", b), how); profile(null);
    chip.hidden = !sel; chip.replaceChildren("Following ", el("b", "", sel?.label || ""), el("i", "", "×")); chip.setAttribute("aria-label", `Stop following ${sel?.label}`);
    const k = v.key || [[`${Y0}`, mix(v.kinds[0] === 4 ? VIOLET : PINK, DEEP, .62)], [String(NOW - 1), v.kinds[0] === 4 ? VIOLET : PINK], [LATE, GOLD]]; $("dkey").replaceChildren(...k.map(([t, c]) => { const s = el("span", "", t), d = el("i"); d.style.background = `rgb(${c.map(x => Math.round(x * 255))})`; s.prepend(d); return s; }));
    years(); scene?.show(now, v); changed?.(view.kinds.length > 1 ? null : TOPIC[view.kinds[0]]);
  }
  const follow = (p, id) => { sel = p; go(id || view.id, true); };

  /* ---------- the profile: everything about one thing, on one card ---------- */
  const card = $("card"), WHAT = { country: "Country", sector: "Sector", gang: "Ransomware gang", vendor: "Software vendor", harm: "Kind of AI harm", kind: "Record" };
  const LOW = t => /^[A-Z][a-z&, -]+$/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
  const NEXT = { sector: { where: l => `Where is ${LOW(l)} hit?`, gangs: l => `Which gangs hit ${LOW(l)}?` }, country: { who: l => `Which sectors are hit in ${the(l)}?`, gangs: l => `Which gangs hit ${the(l)}?` }, gang: { where: l => `Where does ${l} hit?`, who: l => `Which sectors does ${l} hit?` } };
  const row = (k, v, u) => { const d = el("div"), b = el("dd"); if (u) { const a = el("a", "", v); a.href = u; a.target = "_blank"; a.rel = "noopener"; b.append(a); } else b.append(v); d.append(el("dt", "", k), b); return d; };
  const btn = (t, f) => { const b = el("button", "", t); b.type = "button"; b.onclick = f; return b; };
  function profile(p) {
    card.hidden = !p; stage.classList.toggle("has-card", !!p); if (!p) { scene?.focus(null); return; }
    scene?.pin(p); const x = btn("×", () => profile(null)), out = [x]; x.className = "x"; x.setAttribute("aria-label", "Close this profile"); let ids;
    if (p.dot != null) {
      const i = p.dot, r = rec[i], k = r[0], money1 = k === 1 || k === 4; ids = [i]; out.push(el("small", "", NAMES[k].replace(/s$/, "").replace("Data breache", "Data breach").replace("Hacks reported", "Hack reported").replace("Flaws used", "Flaw used")), el("h3", "", r[2]));
      if (money1 && r[4]) { const all = KIND[k].filter(j => rec[j][4]), tot = all.reduce((s, j) => s + rec[j][4], 0), rank = 1 + all.filter(j => rec[j][4] > r[4]).length; out.push(el("p", "num", (k === 4 ? "€" : "") + money(r[4])), el("p", "sub", `${k === 1 ? "accounts. " : ""}Number ${fmt(rank)} of ${fmt(all.length)} by size${r[4] / tot >= .005 ? `, and ${pct(r[4], tot)}% of the total` : ""}.`)); }
      const dl = el("dl"), bits = r[3].split(". ").filter(Boolean); dl.append(row(k === 1 ? "Added" : "Date", r[1]));
      if (k === 4) { dl.append(row("Country", r[5])); if (bits[0]) dl.append(row("Reason", bits[0])); if (bits[1]) dl.append(row("Sector", bits[1])); } else if (k === 1) bits.forEach(b => dl.append(/^Breached/.test(b) ? row("Breach happened", b.slice(9)) : row("Exposed", b.replace(/^Exposed: /, "")))); else bits.forEach((b, n) => dl.append(row(n ? "Detail" : "Reference", b)));
      out.push(dl); const go2 = el("div", "next"); if (r[6]) { const a = el("a", "btn", "Open the source"); a.href = r[6]; a.target = "_blank"; a.rel = "noopener"; go2.append(a); } if (k === 4 && !sel) go2.append(btn(`Only fines from ${the(r[5])}`, () => follow({ field: "country", value: A.country[i], label: r[5] }))); out.push(go2);
    } else {
      ids = now.ids.filter(i => A[p.field][i] === p.value); const by = Array(NY).fill(0); for (const i of ids) by[year[i]]++; const m = Math.max(1, ...by), a = by[NY - 1], b = by[NY - 2], isK = p.field === "kind";
      out.push(el("small", "", WHAT[p.field] + (sel ? `, within ${sel.label}` : "")), el("h3", "", p.label), el("p", "num", fmt(ids.length)), el("p", "sub", isK ? "records since 2018" : `${pct(ids.length, now.ids.length) || "under 1"}% of the ${fmt(now.ids.length)} shown here`));
      const ch = el("div", "yr"); by.forEach((n, y) => { const c = el("span"), f = el("i"); f.style.height = Math.max(n ? 3 : 1, n / m * 100) + "%"; if (y === NY - 1) f.className = "now"; c.title = `${Y0 + y}: ${fmt(n)}`; c.append(f, el("em", "", y === 0 || y === NY - 1 ? String(Y0 + y) : "")); ch.append(c); }); ch.setAttribute("role", "img"); ch.setAttribute("aria-label", by.map((n, y) => `${Y0 + y}: ${n}`).join(", ")); out.push(ch);
      out.push(el("p", "sub", b ? `${fmt(a)} in ${NOW} so far, ${a >= b ? "already past" : "against"} ${fmt(b)} in all of ${NOW - 1}.` : `${fmt(a)} in ${NOW} so far, none in ${NOW - 1}.`));
      const top = (t, f, name = v => v) => { const g = group(ids, f).slice(0, 3); if (!g.length) return; const u = el("ul", "top"), tot = ids.filter(i => f(i)).length; for (const [v, l] of g) { const li = el("li"), w = el("i"); w.style.width = l.length / g[0][1].length * 100 + "%"; li.append(el("span", "", name(v)), el("b", "", pct(l.length, tot) + "%"), w); u.append(li); } out.push(el("h4", "", t), u); };
      if (kind[ids[0]] === 0 && !isK) { if (p.field !== "sector") top("Sectors hit most", i => A.sector[i]); if (p.field !== "country") top("Countries hit most", i => A.country[i], place); if (p.field !== "gang") top("Gangs behind it", i => A.gang[i]); }
      if (p.field === "vendor") top("Products named most", i => rec[i][2]); if (p.field === "harm") top("On purpose or not", i => /Done on purpose/.test(rec[i][3]) ? "Done on purpose" : /Not on purpose/.test(rec[i][3]) ? "Failure or accident" : "");
      const last = ids.filter(i => rec[i]).sort((a, b) => rec[a][1] < rec[b][1] ? 1 : -1).slice(0, 3); if (last.length) { const dl = el("dl"); last.forEach(i => dl.append(row(rec[i][1], rec[i][0] === 5 ? rec[i][3].split(".")[0] : rec[i][0] === 2 ? rec[i][3].split(". ").slice(0, 2).join(". ") : rec[i][2], rec[i][6]))); out.push(el("h4", "", "Latest"), dl); }
      const nx = el("div", "next"); if (NEXT[p.field] && !sel) for (const [id, f] of Object.entries(NEXT[p.field])) nx.append(btn(f(p.label), () => follow(p, id)));
      if (isK) { const v = VIEWS.filter(v => v.kinds.length === 1 && v.kinds[0] === p.value); v.slice(0, 2).forEach(v => nx.append(btn(v.q, () => go(v.id)))); nx.append(btn("Full breakdown", () => { topic(TOPIC[p.value]); const down = () => $("closer").scrollIntoView({ behavior: still ? "auto" : "smooth" }); if (document.fullscreenElement) document.addEventListener("fullscreenchange", () => setTimeout(down, 150), { once: true }); big(false); if (!document.fullscreenElement) down(); })); }
      if (nx.children.length) out.push(nx);
    }
    card.replaceChildren(...out); card.scrollTop = 0; scene?.focus(ids);
  }
  const big = v => { if (!v) document.dispatchEvent(new Event("full:exit")); };
  addEventListener("keydown", e => { if (e.key !== "Escape") return; if (!card.hidden) { profile(null); e.preventDefault(); } }, true);
  chip.onclick = () => follow(null);
  const years = () => { slider.value = upto; $("uptot").textContent = upto === NOW ? `All years to ${NOW}` : upto === Y0 ? "2018 only" : `${Y0} to ${upto}`; slider.setAttribute("aria-valuetext", $("uptot").textContent); $("ghost").textContent = upto; $("ghost").classList.toggle("on", upto !== NOW || !!timer); scene?.years(); };
  const stop = () => { clearInterval(timer); timer = 0; play.textContent = "Play the years"; if (upto === NOW) $("ghost").classList.remove("on"); };
  slider.oninput = () => { stop(); upto = +slider.value; years(); };
  play.onclick = () => { if (timer) return stop(); play.textContent = "Pause"; upto = Y0; years(); timer = setInterval(() => { if (upto >= NOW) return stop(); upto++; years(); }, 1000); };
  try { scene = make(); } catch (e) { console.warn("No 3D here, so the answers are drawn as bars.", e); scene = bars(); }
  go(start || "worse"); return { ask: () => view.id === "worse" ? "" : view.id };

  // Without 3D the same groups are listed as bars, and each one still opens its profile.
  function bars() {
    let o = null; stage.classList.add("no3d"); document.querySelector(".dtools").hidden = true;
    const draw = () => { if (!o) return; const l = o.labels.filter(l => l.n).map(l => [l, l.n.slice(0, upto - Y0 + 1).reduce((a, b) => a + b, 0)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 12), m = l[0]?.[1] || 1; host.replaceChildren(...l.map(([x, n]) => { const b = el("button", "line"), i = el("i"); b.type = "button"; b.onclick = () => profile(x.pick); i.style.width = Math.max(1, n / m * 100) + "%"; b.append(el("span", "", x.t), el("b", "", x.say ? x.say(n) : fmt(n)), i); return b; })); };
    return { show: next => { o = next; draw(); }, years: draw, focus() {}, pin() {} };
  }

  /* ---------- the scene ---------- */
  function make() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }), cv = renderer.domElement; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; host.prepend(cv); cv.setAttribute("aria-hidden", "true");
    const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 60), grp = new THREE.Group(); sc.add(grp);
    const at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(N * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }, g = new THREE.BufferGeometry();
    const P = at(3, "position"), Q = at(3, "aTo"), S = at(2, "aS"), C1 = at(3, "aC"), C2 = at(3, "aD"); g.setAttribute("aR", new THREE.BufferAttribute(rnd, 1)); g.setAttribute("aY", new THREE.BufferAttribute(Float32Array.from(year), 1));
    const H1 = at(1, "aH"), U = { uT: { value: 1 }, uY: { value: NY }, uK: { value: 1 }, uBg: { value: new THREE.Vector3() }, uD: { value: 5 }, uL: { value: 0 }, uDim: { value: 0 }, uF: { value: 0 }, uMir: { value: 0 }, uA: { value: 1 } };
    // Each dot is drawn as a lit ball: soft key light from the upper left, a window reflection, a cool rim and a shaded underside.
    const frag = `precision highp float; varying vec3 vC; varying float vF,vP,vM; uniform vec3 uBg; uniform float uL,uMir,uA;
      void main(){ vec2 q=gl_PointCoord*2.-1.; q.y=-q.y; float r=dot(q,q), aa=min(.5,3./max(vP,1.)); if(r>1.) discard; float edge=vP>4.?1.-smoothstep(1.-aa,1.,r):1.; vec3 n=vec3(q,sqrt(max(0.,1.-r)));
      float d=max(dot(n,vec3(-.42,.70,.58)),0.), up=n.y*.5+.5, big=smoothstep(6.,26.,vP), rim=pow(1.-n.z,3.);
      vec3 c=vC*(mix(.20,.40,uL)+.26*up+.74*d); c*=mix(1.,mix(.62,1.,smoothstep(-.95,.25,n.y)),big);
      vec3 R=reflect(vec3(0.,0.,-1.),n); vec2 w=R.xy-vec2(-.52,.62); float box=exp(-dot(w,w)*9.)*step(-.5,R.z);
      c+=big*(box*.42+pow(max(R.x*.55-R.y*.5+R.z*.1,0.),4.)*.10*vec3(.55,.7,1.)); c+=(1.-big)*pow(d,14.)*.28; c+=rim*mix(vec3(.30,.36,.60),vec3(.55),uL)*.42;
      c=mix(c,uBg,vF); float a=uMir>.5?vM*edge*uA:edge; if(a<.01) discard; gl_FragColor=vec4(c,a); }`;
    const vert = `attribute vec3 aTo,aC,aD; attribute vec2 aS; attribute float aR,aY,aH; uniform float uT,uY,uK,uD,uDim,uF,uMir; varying vec3 vC; varying float vF,vP,vM;
      void main(){ float t=clamp(uT*1.7-aR*.7,0.,1.); t=t*t*(3.-2.*t); float w=sin(3.14159*t); vec3 p=mix(position,aTo,t); float a=aR*40.; p+=w*.28*vec3(cos(a),.5+.5*sin(a*1.7),sin(a)); vC=mix(aC,aD,t);
      float dim=uDim*(1.-aH), s=mix(aS.x,aS.y,t)*smoothstep(0.,1.,uY-aY); vM=0.; if(uMir>.5){ float h=p.y-uF; vM=.30*exp(-h*3.4)*step(0.,h); p.y=uF-h; if(vM<.012) s=0.; }
      vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; vP=gl_PointSize=s*uK/-m.z; vF=min(.93,clamp((-m.z-uD)*.2,0.,.4)+dim*.8); if(s<=0.) gl_Position=vec4(2.,2.,2.,1.); else gl_PointSize=max(gl_PointSize,1.6); }`;
    const mat = new THREE.ShaderMaterial({ uniforms: U, fragmentShader: frag, vertexShader: vert, alphaToCoverage: true }), mir = new THREE.ShaderMaterial({ uniforms: { ...U, uMir: { value: 1 }, uA: { value: 1 } }, fragmentShader: frag, vertexShader: vert, transparent: true });
    const pts = new THREE.Points(g, mat); const refl = new THREE.Points(g, mir); refl.frustumCulled = pts.frustumCulled = false; grp.add(pts, refl);
    // plates: a lit square under every tower, so each one stands on something
    const pg = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { uA: { value: 0 } }, vertexShader: "varying vec2 q; varying vec3 c; void main(){ q=uv*2.-1.; c=instanceColor; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }", fragmentShader: "varying vec2 q; varying vec3 c; uniform float uA; void main(){ vec2 a=abs(q)*1.9; float d=length(max(a-.82,0.))-.12, l=1.-smoothstep(0.,.035,abs(d)), g=exp(-max(d,0.)*4.2)*.26; float f=(l*.55+g)*uA*(1.-smoothstep(1.5,1.9,max(a.x,a.y))); gl_FragColor=vec4(mix(c,vec3(1.),l*.25),f); }" });
    pm.defines = { USE_INSTANCING_COLOR: "" }; let plates = null;
    // the globe under the dots: a dark ball and a dot for every patch of land
    const lp = Object.values(LAND.cells).flatMap(c => { const a = []; for (let i = 0; i < c.length; i += 2) a.push(...ball(c[i + 1], c[i], 1)); return a; }), lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
    const earth = new THREE.Group(), sea = new THREE.Mesh(new THREE.SphereGeometry(.992, 72, 48), new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Vector3() }, uE: { value: new THREE.Vector3() } }, vertexShader: "varying vec3 n,v; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }", fragmentShader: "varying vec3 n,v; uniform vec3 uC,uE; void main(){ float f=pow(1.-max(dot(n,v),0.),2.6); gl_FragColor=vec4(mix(uC*(.8+.35*max(dot(n,normalize(vec3(-.45,.75,.6))),0.)),uE,f*.75),1.); }" })),
      land = new THREE.Points(lg, new THREE.PointsMaterial({ size: .013 })); const air = new THREE.Mesh(new THREE.SphereGeometry(1.16, 72, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, uniforms: { uE: sea.material.uniforms.uE, uA: { value: 1 } }, vertexShader: "varying vec3 n,v; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-m.xyz); gl_Position=projectionMatrix*m; }", fragmentShader: "varying vec3 n,v; uniform vec3 uE; uniform float uA; void main(){ float f=max(dot(-n,v),0.); gl_FragColor=vec4(uE*1.15,pow(smoothstep(0.,.62,f),2.6)*.62*uA); }" }));
    const wire = []; for (let la = -60; la <= 60; la += 30) for (let k = 0; k < 96; k++) wire.push(...ball(la, k * 3.75, .996), ...ball(la, (k + 1) * 3.75, .996)); for (let lo = 0; lo < 360; lo += 30) for (let k = 0; k < 48; k++) wire.push(...ball(-90 + k * 3.75, lo, .996), ...ball(-90 + (k + 1) * 3.75, lo, .996));
    const net = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(wire, 3)), new THREE.LineBasicMaterial({ color: "#6F8FD8", transparent: true, opacity: .13, depthWrite: false })); earth.add(sea, net, land, air); grp.add(earth);
    let light; const theme = () => { light = isLight(); U.uL.value = light ? 1 : 0; const b = rgb(light ? "#F3F4F7" : "#080A14"); U.uBg.value.set(...b); sea.material.uniforms.uC.value.set(...rgb(light ? "#DCE1EA" : "#141A28")); sea.material.uniforms.uE.value.set(...rgb(light ? "#9DB4D8" : "#4568B8")); land.material.color.setRGB(...rgb(light ? "#A3AEC0" : "#3A4661"), THREE.LinearSRGBColorSpace); wake(); };

    let W = 1, H = 1, o = null, v = null, box = [], cx = 0, cy = 0, unit = 1, mid = [0, 0, 0], yaw = 0, pitch = .4, toYaw = 0, toPitch = .4, zoom = 1, drag = null, over = false, dim = 0, padL = 0, padR = 0, pr = 0, seen = true, raf = 0, last = 0, tags = [], uy = NY, ge = 0, dist = 5, first = true, spin = 0, hot = -1;
    const tip = host.appendChild(el("div", "tip")), pos = (i, a) => a.array.subarray(i * 3, i * 3 + 3);
    function show(next, vw) {
      const t = U.uT.value; if (o) for (let i = 0; i < N; i++) { let k = Math.max(0, Math.min(1, t * 1.7 - rnd[i] * .7)); k = k * k * (3 - 2 * k); for (let c = 0; c < 3; c++) { const j = i * 3 + c; P.array[j] += (Q.array[j] - P.array[j]) * k; C1.array[j] += (C2.array[j] - C1.array[j]) * k; } S.array[i * 2] += (S.array[i * 2 + 1] - S.array[i * 2]) * k; }
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < N; i++) if (next.size[i]) for (let c = 0; c < 3; c++) { const x = next.pos[i * 3 + c], r = next.size[i] / 2; lo[c] = Math.min(lo[c], x - r); hi[c] = Math.max(hi[c], x + r); }
      if (next.globe || lo[0] > hi[0]) { lo.fill(-1.2); hi.fill(1.2); unit = .92; mid = [0, 0, 0]; } else { unit = 2.2 / Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]); mid = lo.map((x, i) => (x + hi[i]) / 2); } box = []; { const step = Math.max(1, Math.floor(next.ids.length / 500)), add = p => box.push(p.map((x, i) => (x - mid[i]) * unit)); if (!next.globe) { for (let k = 0; k < next.ids.length; k += step) { const i = next.ids[k]; if (next.size[i]) add([...next.pos.subarray(i * 3, i * 3 + 3)]); } next.labels.forEach(l => add(l.p)); } }
      for (let i = 0; i < N; i++) { const s = next.size[i]; if (s) for (let c = 0; c < 3; c++) Q.array[i * 3 + c] = (next.pos[i * 3 + c] - mid[c]) * unit; else for (let c = 0; c < 3; c++) Q.array[i * 3 + c] = P.array[i * 3 + c] * 1.25; S.array[i * 2 + 1] = s * unit; for (let c = 0; c < 3; c++) C2.array[i * 3 + c] = s ? next.col[i * 3 + c] : C1.array[i * 3 + c]; }
      if (first) for (let i = 0; i < N; i++) { const a = rnd[i] * 6283, r = 1.2 + rnd[(i * 7) % N] * 1.3; P.array.set([Math.cos(a) * r, (rnd[(i * 3) % N] - .5) * 2.4, Math.sin(a) * r], i * 3); S.array[i * 2] = S.array[i * 2 + 1] * .5; C1.array.set(next.col.subarray(i * 3, i * 3 + 3), i * 3); }
      if (plates) { grp.remove(plates); plates.dispose(); } plates = null; if (next.pads.length) { plates = new THREE.InstancedMesh(pg, pm, next.pads.length); const M = new THREE.Matrix4(), c = new THREE.Color(); next.pads.forEach(([x, z, w, k], i) => { const q = w * 1.9 * unit; M.makeScale(q, 1, q).setPosition((x - mid[0]) * unit, (-.5 - mid[1]) * unit, (z - mid[2]) * unit); plates.setMatrixAt(i, M); plates.setColorAt(i, c.setRGB(...k, THREE.LinearSRGBColorSpace)); }); plates.frustumCulled = false; grp.add(plates); }
      U.uF.value = next.globe ? -9 : ((next.pads.length ? -.5 : 0) - mid[1]) * unit; refl.visible = !next.globe; dim = 0;
      for (const a of [P, Q, S, C1, C2]) a.needsUpdate = true; o = next; v = vw; U.uT.value = still ? 1 : 0; const slim = innerWidth < 700 && !next.globe && vw.id !== "breaches" && vw.id !== "fines"; toYaw = vw.yaw * (slim ? 1.75 : 1); toPitch = vw.pitch + (slim ? .1 : 0); yaw = ((yaw - toYaw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI + toYaw; if (first) { yaw = toYaw - .5; pitch = toPitch; } first = false; zoom = 1; spin = 0; hot = -1; tip.style.opacity = 0;
      tags.forEach(t => t.e.remove()); tags = next.labels.map(l => { const e = el(l.pick ? "button" : "span", "tag" + (l.tick ? " tk" : "")); if (l.pick) { e.type = "button"; e.title = `Open the profile of ${l.t}`; e.onclick = () => profile(l.pick); } e.append(l.t); const b = el("b"); if (l.n) e.append(b); host.append(e); return { l, e, b, w: 0, p: l.p.map((x, i) => (x - mid[i]) * unit) }; }); count(); wake();
    }
    const count = () => { for (const t of tags) if (t.l.n) { const s = t.l.n.slice(0, upto - Y0 + 1).reduce((a, b) => a + b, 0); t.b.textContent = t.l.say ? t.l.say(s) : fmt(s); t.zero = !s; t.w = 0; } };
    const vec = new THREE.Vector3();
    function frame(t) {
      raf = 0; const dt = still ? 9 : Math.min(.05, (t - last) / 1000 || .016); last = t; let busy = false; const ease = (x, to, k) => { if (Math.abs(to - x) < .0008) return to; busy = true; return x + (to - x) * (1 - Math.exp(-dt * k)); };
      if (U.uT.value < 1) { U.uT.value = Math.min(1, U.uT.value + dt / 1.9); busy = true; }
      if (o.globe && !still && !drag && !over && !timer && U.uT.value === 1) { toYaw += dt * .07; busy = true; }
      yaw = ease(yaw, toYaw, drag ? 30 : 3.2); pitch = ease(pitch, toPitch, drag ? 30 : 3.2); uy = ease(uy, upto - Y0 + 1, 5); U.uY.value = uy; ge = ease(ge, o.globe ? 1 : 0, 4); earth.visible = ge > .01; earth.scale.setScalar(.92 * Math.max(.001, ge));
      U.uDim.value = ease(U.uDim.value, dim, 7); pr = ease(pr, padR, 5); const on = Math.max(0, U.uT.value * 2 - 1); pm.uniforms.uA.value = on * (1 - U.uDim.value * .6) * (light ? 1.3 : 1); mir.uniforms.uA.value = on * (light ? .6 : 1);
      grp.rotation.set(pitch, yaw, 0, "XYZ"); grp.updateMatrixWorld();
      const pb = padL ? 78 : 0, tf = Math.tan(13 * Math.PI / 180), ty = tf * (H - pb) / H, tx = tf * Math.max(200, W - padL - pr) / H, mx = W < 640 ? .9 : .84, my = .88; let d = 0, sx = 0, sy = 0;
      if (o.globe) d = 1.24 / Math.min(ty, tx) + .2; else { const v2 = box.map(p => vec.set(...p).applyEuler(grp.rotation).toArray()); let e = 6; for (let pass = 0; pass < 4; pass++) { let l = 1e9, r = -1e9, b = 1e9, u = -1e9; for (const [x, y, z] of v2) { const q = e - z; l = Math.min(l, x / q); r = Math.max(r, x / q); b = Math.min(b, y / q); u = Math.max(u, y / q); } sx = (l + r) / 2 * e; sy = (b + u) / 2 * e; e *= Math.max((r - l) / 2 / (tx * mx), (u - b) / 2 / (ty * my)); e = Math.max(e, 1.6); } d = e; }
      const f = still ? 1 : 1 - Math.exp(-dt * 5); if (Math.abs(d - dist) + Math.abs(sx - cx) + Math.abs(sy - cy) > .004) busy = true; dist += (d - dist) * f; cx += (sx - cx) * f; cy += (sy - cy) * f; cam.position.set(cx, cy, dist / zoom); cam.setViewOffset(W, H, (pr - padL) / 2, pb / 2, W, H); U.uD.value = dist / zoom; U.uK.value = H * renderer.getPixelRatio() / (2 * tf); renderer.render(sc, cam); label(); if (busy && seen) wake();
    }
    function label() {
      const show = Math.max(0, U.uT.value * 3 - 2), used = [];
      for (const t of tags) { if (!t.w) { t.w = t.e.offsetWidth; t.h = t.e.offsetHeight; } vec.set(...t.p).applyMatrix4(grp.matrixWorld); let on = !t.zero && show > 0; if (o.globe) on = on && vec.z > .12; vec.project(cam); const x = (vec.x * .5 + .5) * W, y = (.5 - vec.y * .5) * H;
        let l = t.l.side ? x + 6 : x - t.w / 2, u = t.l.side || t.l.tick ? y - t.h / 2 : y - t.h; if (padL && l < padL * .97) on = false; l = Math.max(4, Math.min(W - pr - t.w - 6, l)); u = Math.max(4, Math.min(H - t.h - 4, u)); const pad = 1;
        if (on && used.some(r => l < r[2] + pad && l + t.w > r[0] - pad && u < r[3] + pad && u + t.h > r[1] - pad)) on = false; if (on) used.push([l, u, l + t.w, u + t.h]);
        t.e.style.transform = `translate(${l.toFixed(1)}px,${u.toFixed(1)}px)`; t.e.style.opacity = on ? show : 0; t.e.style.visibility = on ? "visible" : "hidden"; }
    }
    const wake = () => { if (!raf && o) { if (performance.now() - last > 200) last = performance.now(); raf = requestAnimationFrame(frame); } };
    new ResizeObserver(() => { W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; const wide = innerWidth > 1000; padL = wide ? 342 + stage.querySelector(".dside").offsetLeft : 0; if (!wide) padR = 0; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); wake(); }).observe(host);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }).observe(host);
    // nearest dot under the pointer
    function hit(px, py) {
      if (!o || U.uT.value < 1) return -1; const m = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, new THREE.Matrix4().multiplyMatrices(cam.matrixWorldInverse, grp.matrixWorld)).elements, a = Q.array; let best = -1, bw = 1e9;
      for (const i of o.ids) { const s = S.array[i * 2 + 1]; if (!s || year[i] > upto - Y0) continue; const x = a[i * 3], y = a[i * 3 + 1], z = a[i * 3 + 2], w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w >= bw) continue; const X = ((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * W, Y = (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5) * H, r = Math.max(3.5, s * H / (4 * Math.tan(13 * Math.PI / 180) * w)); if ((X - px) ** 2 + (Y - py) ** 2 < r * r) { best = i; bw = w; } }
      if (best >= 0 && o.globe) { vec.fromArray(a, best * 3).applyMatrix4(grp.matrixWorld); if (vec.z < 0 && Math.hypot(vec.x, vec.y) < .92) return -1; } return best;
    }
    const words = i => rec[i] ? [rec[i][2], [rec[i][0] === 1 ? money(rec[i][4]) + " accounts" : rec[i][0] === 4 && rec[i][4] ? "€" + money(rec[i][4]) : "", rec[i][0] === 4 ? rec[i][5] : "", rec[i][3]].filter(Boolean).join(". "), rec[i][1]] : [`Claimed by ${A.gang[i] || "a smaller gang"}`, [A.sector[i] || "Sector not stated", place(A.country[i])].join(", "), String(Y0 + year[i])];
    const point = (i, x, y) => { hot = i; cv.style.cursor = i >= 0 ? "pointer" : "grab"; tip.style.opacity = i >= 0 ? 1 : 0; if (i < 0) return; const [a, b, c] = words(i); tip.replaceChildren(el("b", "", a), el("span", "", b), el("small", "", c)); const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.transform = `translate(${Math.max(6, Math.min(W - w - 6, x + 14))}px,${Math.max(6, Math.min(H - h - 6, y - h - 12))}px)`; };
    const xy = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, a: toYaw, b: toPitch, far: false }; cv.setPointerCapture?.(e.pointerId); });
    cv.addEventListener("pointermove", e => { over = true; if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 5) { drag.far = true; point(-1); } if (drag.far) { toYaw = drag.a + dx * .007; toPitch = Math.max(o.globe ? -1.2 : .06, Math.min(1.45, drag.b + dy * .006)); wake(); } } else if (e.pointerType === "mouse") { const [x, y] = xy(e); point(hit(x, y), x, y); } });
    cv.addEventListener("pointerup", e => { if (drag && !drag.far) { const [x, y] = xy(e), i = hit(x, y); point(-1); if (i < 0) profile(null); else if (v.field) { const k = A[v.field][i]; if (k != null && k !== "") profile({ field: v.field, value: k, label: v.field === "country" ? place(k) : v.field === "kind" ? NAMES[k] : k }); } else profile({ dot: i }); } drag = null; });
    cv.addEventListener("pointercancel", () => drag = null); host.addEventListener("pointerleave", () => { over = false; if (!drag) point(-1); wake(); });
    const z = k => { zoom = Math.max(.7, Math.min(4, zoom * k)); wake(); }; $("zin").onclick = () => z(1.35); $("zout").onclick = () => z(1 / 1.35);
    matchMedia("(prefers-color-scheme: light)").addEventListener("change", theme); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); theme();
    const focus = ids => { dim = ids ? 1 : 0; if (ids) { H1.array.fill(0); for (const i of ids) H1.array[i] = 1; H1.needsUpdate = true; } padR = ids && innerWidth > 1000 ? 352 + stage.querySelector(".dside").offsetLeft : 0; wake(); };
    const pin = p => tags.sort((a, b) => hits(b, p) - hits(a, p)), hits = (t, p) => +!!(t.l.pick && (p.dot != null ? t.l.pick.dot === p.dot : t.l.pick.field === p.field && t.l.pick.value === p.value));
    return { show, focus, pin, years: () => { count(); wake(); } };
  }
}
