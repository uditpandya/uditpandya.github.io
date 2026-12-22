/*
 * Synthetic Patient Simulator: the one-screen library page.
 * Every registered condition can be played as a case (examine, test, treat against the clock), explored freely,
 * or exported as a synthetic cohort. Rules only: no server, no model calls.
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 */
(function () {
  "use strict";
  var S = window.SimCore, E = window.LibEngine, Ph = window.Physio, Chem = window.Chem, Drugs = window.Drugs, RES = window.RESEARCH || {}, DSRC = window.DRUGSRC || { meta: {}, d: {} }, SRC = window.SOURCES || { meta: {}, mesh: {}, isrctn: {}, papers: {}, icd: {} };
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  function press(group, attr, val) { Array.prototype.forEach.call(group.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute(attr) === val)); }); }
  function sysLabel(id) { var x = (S.SYSTEMS || []).filter(function (s) { return s.id === id; })[0]; return x ? x.label : id; }
  function pct(v) { return Math.round(v * 100) + "%"; }

  var app = $("app"), NEED = { wide: [1100, 660], mid: [640, 720], phone: [360, 740] };
  var ui = { id: null, m: null, P: null, mode: "play", mystery: false, game: null, view: "body", scen: null, t: 0, run: null, body: null, bodyReady: false,
    node: null, pick: { sys: "all", q: "", page: 0, per: 21 }, logPage: 0, exp: { scope: "condition", kind: "patients", list: null }, never: null, curves: {}, ref: null, graph: null, dl: undefined, v: { kidney: 0, liver: 0, anemia: 0, low: 0 }, paths: {}, pin: null, custom: null, wear: false, lead: null };

  // ---------- fit: pick a layout, then scale the whole page down if the frame is smaller than the design ----------
  function fit() {
    var w = window.innerWidth, h = window.innerHeight, lay = w >= 1100 ? "wide" : (w >= 640 ? "mid" : "phone"), n = NEED[lay], k = Math.min(1, w / n[0], h / n[1]);
    app.dataset.layout = lay;
    app.style.width = (w / k) + "px"; app.style.height = (h / k) + "px";
    app.style.transform = k < 1 ? "scale(" + k + ")" : "";
    if (ui.m) { render(); }
  }

  // ---------- time axis shared by the slider and the chart ----------
  function axis() { var P = ui.P, a = P.log ? Math.max(P.tMin, 1e-3) : P.tMin; return { a: a, b: P.tMax, log: P.log }; }
  function tOf(x) { var A = axis(); x = Math.max(0, Math.min(1, x)); return A.log ? A.a * Math.pow(A.b / A.a, x) : A.a + (A.b - A.a) * x; }
  function xOf(t) { var A = axis(); t = Math.max(A.a, Math.min(A.b, t)); return A.log ? Math.log(t / A.a) / Math.log(A.b / A.a) : (t - A.a) / (A.b - A.a); }

  // ---------- current state, whichever mode ----------
  function cur() {
    var L = ui.m.lab;
    var s, g = ui.game;
    if (ui.mode === "play" && g) { s = g.state(); return { s: s, t: g.t, tau: g.tau, sc: { treatAt: g.tauTreat }, wallTreat: g.treatAt, treated: g.tauTreat != null, p: g.physio(), p0: g.physio(g.tau, Ph.NONE), sup: g.sup, speed: g.speed() }; }
    // Explore runs on the wall clock. A changed patient's disease clock runs ahead of it until the cause is treated.
    if (wearOn(ui.scen)) {                                // the lead drug is left to wear off: the engine blends the two courses
      var wp = wearFor(ui.scen), dm = wp.dom(ui.t); s = wp.state(ui.t);
      var pw = Ph.compute(ui.pf, ui.pt, s, ui.ref, Ph.NONE, { bad: ui.P.bad(s) });
      return { s: s, t: ui.t, tau: dm.tau, sc: dm.sc, wallTreat: ui.scen.treatAt, treated: dm.treated, p: pw, p0: pw, sup: Ph.NONE, speed: dm.treated ? 1 : pw.speed, hold: ui.t >= ui.scen.treatAt ? wp.at(ui.t).w : null };
    }
    var pa = pathFor(ui.scen), tau = pa.tau(ui.t), dsc = pa.changed ? { treatAt: pa.tauTreat } : ui.scen, done = ui.scen.treatAt != null && ui.t >= ui.scen.treatAt;
    s = L.state(tau, dsc);
    var p = Ph.compute(ui.pf, ui.pt, s, ui.ref, Ph.NONE, { bad: ui.P.bad(s) });
    return { s: s, t: ui.t, tau: tau, sc: dsc, wallTreat: ui.scen.treatAt, treated: done, p: p, p0: p, sup: Ph.NONE, speed: done ? 1 : p.speed };
  }
  // ---------- a changed patient, and the paths that follow from it ----------
  function pathFor(sc) {
    var k = sc.treatAt == null ? "none" : String(sc.treatAt);
    if (!ui.paths[k]) ui.paths[k] = E.path(ui.m, ui.pf, ui.P.watchOnly ? null : ui.pt, ui.ref, sc.treatAt);
    return ui.paths[k];
  }
  function stateOn(sc, t) { if (wearOn(sc)) return wearFor(sc).state(t); var pa = pathFor(sc); return ui.m.lab.state(pa.tau(t), pa.changed ? { treatAt: pa.tauTreat } : sc); }
  // ---------- a drug that only holds the problem, left to wear off (Explore, the path in view) ----------
  function wearOn(sc) { return !!(ui.wear && ui.lead && ui.mode === "explore" && sc === ui.scen && sc.treatAt != null); }
  function leadLevel() { var org = Drugs.organOf(ui.lead.d); return org ? (ui.v[org] || 0) : 0; }
  function wearFor(sc) {
    var lv = leadLevel(), k = "w:" + sc.treatAt + ":" + lv;
    if (!ui.paths[k]) ui.paths[k] = E.wear(ui.m, ui.pf, ui.pt, ui.ref, Drugs.effect(ui.lead.d, lv), ui.lead.word, pathFor(sc), sc.treatAt);
    return ui.paths[k];
  }
  function wearWord() { return ui.lead.d.mode === "infusion" ? "stopped early" : "one dose only"; }
  function varKey() { var v = ui.v; return "k" + v.kidney + "l" + v.liver + "a" + v.anemia + "r" + v.low; }
  function varWords() {
    var v = ui.v, w = [];
    if (v.kidney) w.push(v.kidney === 2 ? "failed kidneys" : "reduced kidneys"); if (v.liver) w.push(v.liver === 2 ? "failed liver" : "reduced liver");
    if (v.anemia) w.push("anemic"); if (v.low) w.push("low reserve");
    return w.join(", ");
  }
  function setVariant(v) {
    ui.v = { kidney: Math.max(0, Math.min(2, +v.kidney || 0)), liver: Math.max(0, Math.min(2, +v.liver || 0)), anemia: +v.anemia ? 1 : 0, low: +v.low ? 1 : 0 };
    ui.pt = Ph.vary(ui.pt0, ui.v); ui.curves = {}; ui.paths = {};
    if (ui.game) ui.game.setPatient(ui.pt);
  }
  function customScen(t) {
    var first = ui.m.lab.scenarios[0].label, i = first.indexOf(" at "), t3 = Math.round(t * 1000) / 1000;
    return { id: "c" + t3, label: (i > 0 ? first.slice(0, i) : "Treated") + " at " + E.fmtT(t3), treatAt: t3, custom: true };
  }
  function scenById(id) {
    var sc = ui.m.lab.scenarios.filter(function (x) { return x.id === id; })[0], t;
    if (!sc && /^c\d/.test(String(id))) { t = parseFloat(String(id).slice(1)); if (isFinite(t) && t > 0 && t < ui.P.tMax) sc = customScen(Math.max(ui.P.tMin, t)); }
    return sc || null;
  }
  function hidden() { return ui.mode === "play" && ui.game && ui.game.mystery && !ui.game.solved && !ui.game.over; }
  function examined() { return !(ui.mode === "play" && ui.game && ui.game.mystery && ui.game.did.exam == null && !ui.game.solved && !ui.game.over); }

  // ---------- choose a condition ----------
  function setCondition(id, opts) {
    opts = opts || {};
    var m = S.MODELS[id]; if (!m) return;
    stopRun();
    ui.id = id; ui.m = m; ui.P = E.plan(m); ui.curves = {}; ui.node = null; ui.graph = null; ui.micro = null; ui.phySel = null; ui.drug = null;
    var L = m.lab, nevers = L.scenarios.filter(function (s) { return s.treatAt == null; });
    ui.never = nevers[nevers.length - 1] || L.scenarios[L.scenarios.length - 1];
    ui.scen = L.scenarios.filter(function (s) { return s.id === L.defaultScenario; })[0] || L.scenarios[0];
    ui.ref = ui.P.watchOnly ? L.state(L.clock.min || 0, L.scenarios[0]).vitals : L.state(ui.P.tMax, { treatAt: ui.P.bench[0].treatAt }).vitals;
    ui.pf = Ph.profile(id); ui.pt0 = Ph.patient(L.patient); ui.v = { kidney: 0, liver: 0, anemia: 0, low: 0 }; ui.pt = Ph.vary(ui.pt0, ui.v); ui.paths = {}; ui.pin = null; ui.custom = null;
    ui.wear = false; ui.lead = ui.P.watchOnly ? null : Drugs.lead(m);
    ui.t = ui.P.watchOnly ? tOf(0) : ui.P.t0;
    ui.mystery = !!opts.mystery && !ui.P.watchOnly;
    if (ui.P.watchOnly) ui.mode = "explore"; else if (opts.mode) ui.mode = opts.mode;
    ui.game = ui.P.watchOnly ? null : E.create(m, S, { mystery: ui.mystery, seed: Math.floor(Math.random() * 1e6), patient: ui.pt });
    ui.hash = null;
    buildStatic(); applyBody(true); render();
  }
  function restart() { setCondition(ui.id, { mystery: ui.mystery, mode: "play" }); }
  function setMode(mode) {
    if (ui.P.watchOnly) mode = "explore";
    if (mode === "explore" && hidden()) { ui.game.solved = true; ui.mystery = false; }
    stopRun(); ui.mode = mode;
    if (mode === "explore" && ui.game) ui.t = Math.max(ui.game.t, tOf(0));
    buildStatic(); applyBody(false); render();
  }

  // ---------- things that change only with the condition or the mode ----------
  function buildStatic() {
    var m = ui.m, L = m.lab, hide = hidden();
    press($("modes"), "data-mode", ui.mode);
    $("modes").querySelector('[data-mode="play"]').disabled = ui.P.watchOnly;
    $("playCard").hidden = ui.mode !== "play"; $("exploreCard").hidden = ui.mode !== "explore";
    $("deepCard").hidden = !(m.id === "dka" && !hide);
    $("clockLabel").textContent = "Since it began";
    var box = clear($("scens"));
    $("forkRow").hidden = ui.P.watchOnly; $("ptBtn").hidden = ui.P.watchOnly;
    var mine = []; if (ui.pin && ui.pin.custom && ui.pin !== ui.custom) mine.push(ui.pin); if (ui.custom) mine.push(ui.custom);       // your own paths: the pinned one stays in view
    L.scenarios.concat(mine).forEach(function (s) {
      var b = el("button", "chip", s.label); b.type = "button"; b.setAttribute("aria-pressed", String(s === ui.scen)); b.setAttribute("data-scen", s.id);
      b.addEventListener("click", function () { ui.scen = s; buildStatic(); render(); });
      box.appendChild(b);
    });
    buildMap();
  }

  // ---------- 3D body ----------
  function meshList() { return examined() ? E.meshesFor(ui.m.regions) : []; }
  function applyBody(fly) {
    if (!ui.body) return;
    var sex = ui.m.sex === "f" ? "f" : "m";
    if (ui.body.sex() !== sex) { ui.bodyReady = false; $("loading").hidden = false; $("loading").textContent = "Loading the body model"; ui.body.load(sex); return; }
    if (!ui.bodyReady) return;
    ui.body.select(null, false);
    ui.body.focus(meshList(), fly);
    regionChips();
  }
  function regionChips() {
    var box = clear($("regions"));
    if (!examined()) return;
    ui.m.regions.forEach(function (r) {
      var keys = (E.REGION_KEYS[r] || []).filter(function (k) { return k.charAt(0) !== "@" && k !== "skin" && ui.body && ui.body.has(k); });
      var b = el("button", "chip", E.REGION_NAMES[r] || r); b.type = "button"; b.setAttribute("aria-pressed", "false");
      if (!keys.length) { b.disabled = true; b.title = "Shown as a tint on the whole body"; }
      b.addEventListener("click", function () {
        var on = b.getAttribute("aria-pressed") === "true";
        Array.prototype.forEach.call(box.children, function (c) { c.setAttribute("aria-pressed", "false"); });
        if (on) { ui.body.select(null, false); ui.body.focus(meshList(), true); } else { b.setAttribute("aria-pressed", "true"); ui.body.select(keys[0], true); }
      });
      box.appendChild(b);
    });
  }
  function paintBody(c) {
    if (!ui.body || !ui.bodyReady) return;
    var bad = ui.P.bad(c.s), organs = {}, color = c.treated ? "ok" : (bad > 0.5 ? "harm" : "warn"), v = c.treated ? 0.25 + 0.5 * bad : 0.25 + 0.75 * bad;
    meshList().forEach(function (k) { organs[k] = { v: v, color: color }; });
    var vt = c.p && !c.p.arrest ? c.p : (c.s.vitals || {});
    ui.body.update({ hr: vt.hr == null ? 70 : vt.hr, rr: vt.rr == null ? 14 : vt.rr, depth: Math.min(1, bad), organs: organs });
  }
  function attachBody() {
    if (ui.body || !window.Body3D) return;
    ui.body = window.Body3D.create($("gl"), {
      sex: ui.m && ui.m.sex === "f" ? "f" : "m",
      onReady: function () { ui.bodyReady = true; $("loading").hidden = true; applyBody(true); paintBody(cur()); },
      onProgress: function (p) { $("loading").textContent = "Loading the body model " + Math.round(p * 100) + "%"; },
      onError: function (msg) { $("loading").hidden = false; $("loading").textContent = msg; },
      onHover: function (name, ev) {
        var tip = $("tip");
        if (!name || !ev) { tip.hidden = true; return; }
        var r = $("bodyView").getBoundingClientRect(), k = r.width / $("bodyView").offsetWidth || 1;
        tip.textContent = window.Body3D.pretty(name); tip.style.left = ((ev.clientX - r.left) / k) + "px"; tip.style.top = ((ev.clientY - r.top) / k) + "px"; tip.hidden = false;
      },
      onSelect: function () { Array.prototype.forEach.call($("regions").children, function (c) { c.setAttribute("aria-pressed", "false"); }); }
    });
    if (!ui.body) { $("loading").textContent = "This browser could not start 3D. The cause chain and the case still work."; }
  }

  // ---------- cause chain ----------
  function wrap(text, n, max) {
    var words = String(text).split(/\s+/), lines = [], line = "";
    words.forEach(function (w) { if ((line + " " + w).trim().length > n && line) { lines.push(line); line = w; } else line = (line + " " + w).trim(); });
    if (line) lines.push(line);
    if (lines.length > max) { lines = lines.slice(0, max); lines[max - 1] = lines[max - 1].replace(/.{0,2}$/, "") + "…"; }
    return lines;
  }
  function svg(tag, attrs) { var e = document.createElementNS("http://www.w3.org/2000/svg", tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); return e; }
  // ---------- chain view: the pathway, step by step, with when each step starts and what care prevents ----------
  function chainTimes(treatAt) {
    var key = "chain:" + (treatAt == null ? "none" : treatAt);
    if (ui.curves[key]) return ui.curves[key];
    var L = ui.m.lab, ck = L.clock, N = 220, out = {}, i, t, st;
    L.graph.nodes.forEach(function (n) { out[n.id] = null; });
    for (i = 0; i <= N; i++) {
      t = ck.log ? ck.min * Math.pow(ck.max / ck.min, i / N) : ck.min + (ck.max - ck.min) * i / N;
      try { st = L.state(t, { treatAt: treatAt }); } catch (e) { continue; }
      L.graph.nodes.forEach(function (n) { var v = 0; try { v = +n.lvl(st, t) || 0; } catch (e2) { v = 0; } if (out[n.id] == null && v > 0.5) out[n.id] = i === 0 ? 0 : t; });
    }
    return (ui.curves[key] = out);
  }
  function buildMap() {
    var rows = clear($("pwRows")), G = ui.m.lab.graph, hide = hidden();
    ui.graph = { hide: hide, items: [], byId: {} };
    $("pw").classList.toggle("locked", hide);
    $("pw").classList.toggle("dense", G.nodes.length > 8);
    if (hide) { $("pwSum").textContent = "Solve the case to see the chain of cause and effect."; return; }
    var cols = {}, order = [];
    G.nodes.forEach(function (n) { if (!cols[n.col]) { cols[n.col] = []; order.push(n.col); } cols[n.col].push(n); });
    order.sort(function (a, b) { return a - b; });
    var base = chainTimes(null);
    order.forEach(function (c, ri) {
      var li = el("li", "pwrow"), when = el("span", "pwwhen num"), dot = el("i", "pwdot"), cards = el("div", "pwcards");
      var t0 = null; cols[c].forEach(function (n) { var v = base[n.id]; if (v != null && (t0 == null || v < t0)) t0 = v; });
      when.textContent = t0 == null ? "" : (t0 === 0 ? "start" : S.formatTime(t0));
      li.appendChild(when); li.appendChild(dot); li.appendChild(cards);
      cols[c].forEach(function (n) {
        var b = el("button", "pwstep"); b.type = "button";
        var into = G.links.filter(function (l) { return l[1] === n.id; });
        b.appendChild(el("b", null, n.label));
        var why = cols[c].length === 1 && into[0] && into[0][2] ? el("small", null, into[0][2] + ".") : null; if (why) b.appendChild(why);
        var st = el("span", "pwstate"); b.appendChild(st);
        var bar = el("i", "pwbar"); b.appendChild(bar);
        b.addEventListener("click", function () { ui.node = n.id; paintMap(cur()); });
        cards.appendChild(b);
        var it = { n: n, btn: b, bar: bar, st: st, why: why, row: li, dot: dot, into: into, out: G.links.filter(function (l) { return l[0] === n.id; }) };
        ui.graph.items.push(it); ui.graph.byId[n.id] = it;
      });
      rows.appendChild(li);
    });
    ui.graph.rows = [].slice.call(rows.children);
    // rows with several steps wrap two to a line and get proportionally more height
    rows.style.gridTemplateRows = order.map(function (c) { return "minmax(0, " + Math.ceil(cols[c].length / 2) + "fr)"; }).join(" ");
    ui.graph.rows.forEach(function (li, i) { li.querySelector(".pwcards").style.gridTemplateColumns = "repeat(" + Math.min(2, cols[order[i]].length) + ", minmax(0, 1fr))"; });
    fitSteps();
  }
  // A step never clips its text: drop the inline reason, then the state word, then step the label down.
  function fitSteps() {
    if (!ui.graph || ui.graph.hide) return;
    var steps = ["nowhy", "nostate", "small", "tiny"], items = ui.graph.items, level = 0, pw = $("pw");
    var over = function () { return items.some(function (it) { var b = it.btn; return b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1; }); };
    var apply = function (n) { items.forEach(function (it) { steps.forEach(function (c, i) { it.btn.classList.toggle(c, i < n); }); }); };
    pw.classList.remove("noside"); apply(0); while (level < steps.length && over()) apply(++level);
    if (over()) { pw.classList.add("noside"); level = 0; apply(0); while (level < steps.length && over()) apply(++level); }   // last resort: the steps take the full width
  }
  function stepState(it, c, tNow, path, base, wallOf) {
    var v = 0; try { v = Math.max(0, Math.min(1, +it.n.lvl(c.s, c.t) || 0)); } catch (e) { v = 0; }
    var onPath = path[it.n.id], un = base[it.n.id], treatSet = c.sc && c.sc.treatAt != null, k, label;
    if (v > 0.5) { k = c.treated ? "easing" : "on"; label = c.treated ? "Easing" : "Under way"; }
    else if (onPath != null && onPath > tNow) { k = "next"; label = "Expected at " + S.formatTime(wallOf ? wallOf(onPath) : onPath); }
    else if (onPath != null) { k = "done"; label = "Settled"; }
    else if (un != null && treatSet) { k = "saved"; label = "Prevented"; }
    else { k = "off"; label = "Not reached"; }
    return { v: v, k: k, label: label, onPath: onPath, un: un };
  }
  function paintMap(c) {
    if (!ui.graph || ui.graph.hide !== hidden()) buildMap();
    var G = ui.graph; if (G.hide) return;
    var play = ui.mode === "play" && ui.game, tNow = c.tau, treatAt = c.sc ? c.sc.treatAt : null, wallOf = play ? null : pathFor(ui.scen).wall, shown = c.wallTreat != null ? c.wallTreat : treatAt;
    var path = chainTimes(treatAt), base = chainTimes(null), front = null, on = 0, saved = 0, states = {};
    G.items.forEach(function (it) {
      var st = stepState(it, c, tNow, path, base, wallOf); states[it.n.id] = st;
      if (st.v > 0.5) { on++; front = it.n.id; } if (st.k === "saved") saved++;
      it.btn.dataset.k = st.k; it.bar.style.width = Math.round(st.v * 100) + "%"; it.st.textContent = st.label; it.btn.title = st.label;
    });
    fitSteps();
    G.rows.forEach(function (li) { var ks = [].map.call(li.querySelectorAll(".pwstep"), function (b) { return b.dataset.k; }); li.dataset.k = ks.indexOf("on") >= 0 ? "on" : (ks.indexOf("easing") >= 0 ? "easing" : (ks.indexOf("saved") >= 0 ? "saved" : (ks.indexOf("done") >= 0 ? "done" : "off"))); });
    var n = G.items.length;
    $("pwSum").textContent = on + " of " + n + " steps under way" + (treatAt != null ? (saved ? " · " + saved + " prevented by treating at " + S.formatTime(shown) : " · treated at " + S.formatTime(shown)) : " · no treatment yet") + ". Times show when a step starts if nothing is done.";
    var selId = ui.node && G.byId[ui.node] ? ui.node : (front || G.items[0].n.id), sel = G.byId[selId], st = states[selId];
    G.items.forEach(function (it) { var rel = it === sel ? "sel" : (sel.into.some(function (l) { return l[0] === it.n.id; }) ? "cause" : (sel.out.some(function (l) { return l[1] === it.n.id; }) ? "effect" : "")); it.btn.dataset.rel = rel; it.btn.setAttribute("aria-pressed", it === sel ? "true" : "false"); });
    $("pwName").textContent = sel.n.label;
    var pill = $("pwPill"); pill.textContent = st.label; pill.className = "pill " + (st.k === "on" ? "bad" : (st.k === "easing" || st.k === "next" ? "warn" : (st.k === "saved" || st.k === "done" ? "good" : "calm")));
    $("pwWhen").textContent = st.un == null ? "Not reached in this model even without treatment." : (st.un === 0 ? "Present from the start." : "Starts about " + S.formatTime(st.un) + " after onset if nothing is done.");
    var why = clear($("pwWhy"));
    if (sel.into.length) sel.into.forEach(function (l) { var li = el("li"); li.appendChild(el("span", null, G.byId[l[0]].n.label)); li.appendChild(document.createTextNode(l[2] ? l[2] + "." : "")); why.appendChild(li); });
    else why.appendChild(el("li", null, ui.m.mechanism));
    $("pwWhyH").textContent = sel.into.length ? "Caused by" : "How it begins";
    var next = clear($("pwNext")); $("pwNextH").hidden = !sel.out.length;
    sel.out.forEach(function (l) { var b = el("button", "chip", G.byId[l[1]].n.label); b.type = "button"; b.addEventListener("click", function () { ui.node = l[1]; paintMap(cur()); }); next.appendChild(b); });
    $("pwCare").textContent = ui.m.lab.treatment || ui.m.diff.treatment || "";
    fitSide();
  }
  // The side panel never scrolls: drop the least important block until it fits.
  function fitSide() {
    var side = $("pwSide"), blocks = ["pwCareBox", "pwNextBox"]; blocks.forEach(function (id) { $(id).hidden = false; }); $("pwNextBox").hidden = $("pwNextH").hidden;
    for (var i = 0; i < blocks.length && side.scrollHeight > side.clientHeight + 1; i++) $(blocks[i]).hidden = true;
  }

  // ---------- physiology view ----------
  function gauge(label, value, unit, frac, mark, cls, was, key) {
    var g = el(key ? "button" : "div", "gauge " + (cls || "")), r1 = el("div", "row1"), b = el("b", "num", value);
    if (key) { g.type = "button"; g.setAttribute("data-k", key); g.setAttribute("aria-pressed", ui.phySel === key ? "true" : "false"); }
    if (unit) b.appendChild(el("i", null, unit)); if (was != null) b.appendChild(el("i", null, "was " + was));
    r1.appendChild(el("small", null, label)); r1.appendChild(b); g.appendChild(r1);
    var tr = el("div", "track"), i = el("i"), u = el("u"); i.style.width = Math.max(2, Math.min(100, frac * 100)) + "%"; u.style.left = Math.min(100, mark * 100) + "%"; tr.appendChild(i); tr.appendChild(u); g.appendChild(tr);
    return g;
  }
  // "Why this number" for the circulation and gas values.
  var FLOWWHY = {
    map: "Mean pressure is heart output times vessel tone. Organs need roughly 65 mmHg to stay supplied.",
    spo2: "The share of hemoglobin carrying oxygen. It falls when blood passes lung that takes up no oxygen, or when too little air is moved.",
    co: "Blood pumped each minute: heart rate times the volume of each beat. Filling, pump strength and a clear passage through the chest set it.",
    pao2: "Oxygen dissolved in arterial blood. Extra inspired oxygen raises it, unless blood is bypassing the lung altogether.",
    vol: "The blood volume filling the heart. Too little and each beat empties; too much and fluid backs up into the lungs.",
    paco2: "Carbon dioxide is cleared by moving air. It rises when breathing is slow, shallow or blocked, and falls with fast breathing.",
    tone: "How tightly the small arteries are squeezed. Infection and allergy relax them; blood loss and a failing pump tighten them.",
    shunt: "Blood passing through lung that adds no oxygen. Extra oxygen cannot reach it; reopening lung with pressure can.",
    pump: "How well the heart ejects and how freely blood crosses the chest. Dead muscle, a clot or fluid around the heart lowers it.",
    do2: "Oxygen reaching the tissues each minute: heart output times hemoglobin times saturation. Lactate rises when it falls too far."
  };
  // ---------- drugs: what the treatment is made of, as objects with a level curve ----------
  var SVGNS = "http://www.w3.org/2000/svg";
  function sv(tag, attrs, text) { var e = document.createElementNS(SVGNS, tag), k; for (k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function renderDrugs(c, hide, sp) {
    var chips = clear($("drugChips")), facts = clear($("drugFacts")), organ = clear($("drugOrgan")), wearSeg = clear($("drugWear")), svg = clear($("drugSvg")), say = $("phySay"), note = $("phyNote"), srcLine = clear($("drugSrc"));
    srcLine.hidden = true;
    var reg = hide ? [] : Drugs.regimen(ui.m), top = say.parentNode, tail = " Typical adult values, as a share of the peak. Not doses or dosing guidance.";
    sp.className = "speed clamp3"; note.hidden = false; wearSeg.hidden = true;
    note.textContent = tail.slice(1);
    if (!reg.length) {
      say.classList.remove("why"); top.classList.remove("sel"); $("drugBox").hidden = true; $("phyGrid").hidden = false;
      clear($("phyGrid")).appendChild(el("div", "none", hide ? "Solve the case to see the drugs in its treatment." : "This condition is treated with a procedure or with support such as oxygen, fluid and blood. No drug in its treatment has a profile here yet."));
      say.textContent = hide ? "The drugs are part of the answer." : ui.P.treatment; return;
    }
    var d = reg.filter(function (x) { return x.id === ui.drug; })[0] || reg[0], org = Drugs.organOf(d), lv = org ? (ui.v[org] || 0) : 0, cv = Drugs.curve(d, lv), h0 = Drugs.halfLife(d, 0), fx = Drugs.effect(d, lv), fx0 = lv ? Drugs.effect(d, 0) : fx;
    var inf = d.mode === "infusion", explore = ui.mode === "explore", isLead = !!(ui.lead && ui.lead.d.id === d.id), worn = isLead && wearOn(ui.scen), wp = worn ? wearFor(ui.scen) : null;
    reg.forEach(function (x) { var b = el("button", "chip", x.name); b.type = "button"; b.setAttribute("data-drug", x.id); b.setAttribute("aria-pressed", x.id === d.id ? "true" : "false"); chips.appendChild(b); });
    organ.hidden = !org;
    if (org) ["Normal " + (org === "kidney" ? "kidneys" : "liver"), "Reduced", "Failed"].forEach(function (t, i) { var b = el("button", null, t); b.type = "button"; b.setAttribute("data-organ", i); b.setAttribute("aria-pressed", i === lv ? "true" : "false"); organ.appendChild(b); });
    // the drug that leads the treatment and only holds the problem can be left to wear off, in Explore
    if (isLead && explore) {
      wearSeg.hidden = false;
      [[inf ? "Kept running" : "Kept up", "0"], [inf ? "Stopped early" : "One dose only", "1"]].forEach(function (x) {
        var b = el("button", null, x[0]); b.type = "button"; b.setAttribute("data-wear", x[1]); b.setAttribute("aria-pressed", String((ui.wear ? "1" : "0") === x[1]));
        if (ui.scen.treatAt == null) { b.disabled = true; b.title = "Pick a treated path first"; }
        wearSeg.appendChild(b);
      });
      note.textContent = (worn ? "This path assumes the cause is still there when the " + ui.lead.word + " wears off, and that nobody " + (inf ? "restarts" : "repeats") + " it." : (ui.scen.treatAt == null ? "Pick a treated path, then choose " : "Choose ") + (inf ? "Stopped early" : "One dose only") + " to see what follows when this drug is not kept up.") + tail;
    } else if (isLead) note.textContent = "This drug only holds the problem. Explore shows what follows if it is not kept up." + tail;
    // when was it given: the wall-clock time since treatment started
    var g = ui.game, given = ui.mode === "play" && g ? (g.treatAt != null ? g.t - g.treatAt : null) : (c.wallTreat != null && c.t >= c.wallTreat ? c.t - c.wallTreat : null);
    // the level curve; an infusion stopped early rises, then falls from the moment it stops
    var pts = cv.pts, span = cv.T, levelAt = cv.at, stopRel = null;
    if (worn && inf) {
      stopRel = wp.stopAt - wp.T; span = stopRel + 6 * cv.h; pts = [];
      levelAt = function (x) { if (x == null || x < 0) return null; var run = 1 - Math.exp(-0.693 * Math.min(x, stopRel) / cv.h); return x <= stopRel ? run : run * Math.exp(-0.693 * (x - stopRel) / cv.h); };
      for (var q = 0; q <= 160; q++) pts.push([span * q / 160, levelAt(span * q / 160)]);
    }
    var now = levelAt(given);
    [["Starts working", "in " + E.fmtT(d.on)], [inf ? "Steady level after" : "Half-life", E.fmtT(inf ? 4 * cv.h : cv.h) + (lv ? " (normally " + E.fmtT(inf ? 4 * h0 : h0) + ")" : "")],
     inf ? ["After it is stopped", "halves every " + E.fmtT(cv.h)] : (d.kind === "fix" ? ["After the drug has gone", "the benefit stays"] : ["One dose works for", "about " + E.fmtT(fx.works) + (lv && fx.works > fx0.works * 1.05 ? " (normally " + E.fmtT(fx0.works) + ")" : "")]),
     ["Cleared by", d.by]
    ].forEach(function (f) { var x = el("div"); x.appendChild(el("small", null, f[0])); var b = el("b", null, f[1]); b.title = f[1]; x.appendChild(b); facts.appendChild(x); });
    // a value that wraps past its two lines loses its aside: the half-life fact already carries the comparison
    [].forEach.call(facts.querySelectorAll("b"), function (b) {
      if (b.scrollHeight <= b.clientHeight + 1) return;
      var t = b.textContent.replace(/\s*\(normally [^)]*\)/, "").replace(/^about /, "");
      if (t !== b.textContent) { b.textContent = t; }
    });
    say.textContent = d.acts + (d.note ? " " + d.note : "") + " " + Drugs.KIND_SAYS[d.kind]; say.classList.add("why"); top.classList.add("sel");
    fitPhyLead(false); if (say.scrollHeight > say.clientHeight + 1) say.textContent = d.acts + " " + Drugs.KIND_SAYS[d.kind];       // no room for the aside
    sp.appendChild(el("b", null, "Watch for: ")); sp.appendChild(document.createTextNode(d.watch));
    facts.style.gridTemplateColumns = $("phyView").clientWidth < 540 ? "repeat(2, minmax(0, 1fr))" : "";
    // cramped frames: the note goes first, then two of the four facts
    if (svg.parentNode.clientHeight < 56) note.hidden = true;
    if (svg.parentNode.clientHeight < 47) { facts.children[0].hidden = true; facts.children[3].hidden = true; }
    if (svg.parentNode.clientHeight < 47 && !isLead) organ.hidden = true;
    // the curve
    var box = svg.parentNode, W = Math.max(120, box.clientWidth), H = Math.max(40, box.clientHeight), L = 8, R = 8, T = 14, B = 16, x = function (t) { return L + (W - L - R) * t / span; }, y = function (v) { return T + (H - T - B) * (1 - v); };
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    function trace(list) { return list.map(function (p, i) { return (i ? "L" : "M") + x(p[0]).toFixed(1) + " " + y(p[1]).toFixed(1); }).join(""); }
    var path = trace(pts), holds = !inf && d.kind !== "fix" && !fx.outlasts && fx.works < span;
    svg.appendChild(sv("path", { d: path + "L" + x(span).toFixed(1) + " " + y(0) + "L" + x(0) + " " + y(0) + "Z", fill: "var(--accent)", "fill-opacity": "0.12" }));
    if (holds) { var early = pts.filter(function (p) { return p[0] <= fx.works; }); early.push([fx.works, levelAt(fx.works)]); svg.appendChild(sv("path", { d: trace(early) + "L" + x(fx.works).toFixed(1) + " " + y(0) + "L" + x(0) + " " + y(0) + "Z", fill: "var(--accent)", "fill-opacity": "0.16" })); }     // the stretch in which one dose still works
    svg.appendChild(sv("line", { x1: L, x2: W - R, y1: y(0), y2: y(0), stroke: "var(--line-2)" }));
    if (stopRel != null) { svg.appendChild(sv("line", { x1: x(stopRel), x2: x(stopRel), y1: T, y2: y(0), stroke: "var(--line-2)", "stroke-dasharray": "2 3" })); svg.appendChild(sv("text", { x: x(stopRel) - 4, y: T + 9, "text-anchor": "end" }, "stopped")); }
    else {
      var marks = inf ? [1, 2, 3] : [1, 2, 3, 4], t0 = inf ? 0 : cv.tPeak;
      marks.forEach(function (n) { var t = t0 + n * cv.h; if (t >= span) return; svg.appendChild(sv("line", { x1: x(t), x2: x(t), y1: T, y2: y(0), stroke: "var(--line-2)", "stroke-dasharray": "2 3" })); if (H > 70 && (n < 3 || W > 420)) svg.appendChild(sv("text", { x: x(t) + 3, y: T + 9 }, inf ? Math.round(100 * (1 - Math.pow(0.5, n))) + "%" : Math.round(100 * Math.pow(0.5, n)) + "%" + (n === 1 && holds && W > 460 ? ", works until here" : ""))); });
    }
    svg.appendChild(sv("path", { d: path, fill: "none", stroke: "var(--accent)", "stroke-width": "2", "stroke-linejoin": "round" }));
    if (fx.outlasts && !inf) {                       // the effect outlasts the level: draw it too
      var eff = []; for (var e = 0; e <= 60; e++) eff.push([span * e / 60, fx.at(span * e / 60)]);
      svg.appendChild(sv("path", { d: trace(eff), fill: "none", stroke: "var(--ok)", "stroke-width": "1.6", "stroke-dasharray": "5 3" }));
      if (H > 60) svg.appendChild(sv("text", { x: W - R - 2, y: Math.min(y(0) - 4, y(eff[60][1]) + 12), "text-anchor": "end", style: "fill: var(--ok)" }, "effect"));
    }
    svg.appendChild(sv("text", { x: L, y: H - 4 }, inf ? "infusion starts" : "dose given")); svg.appendChild(sv("text", { x: W - R, y: H - 4, "text-anchor": "end" }, E.fmtT(span) + " later"));
    if (given != null && given >= 0) {
      var gx = x(Math.min(given, span)), gv = now == null ? 0 : now;
      svg.appendChild(sv("line", { x1: gx, x2: gx, y1: T, y2: y(0), stroke: "var(--text-1)", "stroke-width": "1" })); svg.appendChild(sv("circle", { cx: gx, cy: y(gv), r: 4, fill: "var(--text-1)" }));
      svg.appendChild(sv("text", { x: gx > W - 90 ? gx - 5 : gx + 5, y: T - 3, "text-anchor": gx > W - 90 ? "end" : "start", style: "fill: var(--text-1)" }, "now: " + (gv < 0.01 ? "under 1%" : Math.round(gv * 100) + "%")));
    }
    renderDrugSrc(srcLine, d, box);
    svg.setAttribute("aria-label", d.name + " level over time. " + (inf ? "Reaches a steady level after about " + E.fmtT(4 * cv.h) : "Half-life " + E.fmtT(cv.h) + (d.kind === "fix" ? "" : ". One dose works for about " + E.fmtT(fx.works))) + (given != null ? ". Now " + Math.round((now || 0) * 100) + " percent of peak." : ". Not given yet."));
  }
  // Where the profile comes from: the FDA label it is drawn from, and what that label and the public records say about it.
  // Shortened a step at a time, the label's own half-life last of all, so the line is never cut in the middle of a sentence.
  function drugSrcAt(line, r, level) {
    var L = r.lab, bits = [], lead = level >= 3 ? "FDA label: " : "Drawn from the FDA label for ";
    clear(line);
    line.appendChild(document.createTextNode(lead));
    var a = el("a", null, L.brand || L.gen || r.q);
    a.href = "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=" + encodeURIComponent(L.id); a.target = "_blank"; a.rel = "noopener noreferrer";
    a.title = r.half || ""; line.appendChild(a);
    if (r.eg && level < 3) line.appendChild(document.createTextNode(", one example of this class"));
    if (L.by && level < 1) bits.push(L.by);
    if (L.eff && level < 3) bits.push("effective " + L.eff);
    if (L.boxed) bits.push("boxed warning");
    if (r.ae && level < 4) bits.push(r.ae.toLocaleString() + " adverse event reports");
    if (r.short && r.short.cur) bits.push(r.short.cur + " of its products in shortage");
    if (bits.length) { var t = bits.join(", "); line.appendChild(document.createTextNode(". " + t.charAt(0).toUpperCase() + t.slice(1) + ".")); }
    else line.appendChild(document.createTextNode("."));
    if (r.half && level < 2) { line.appendChild(document.createTextNode(" ")); line.appendChild(el("b", null, "The label says: ")); line.appendChild(document.createTextNode(r.half)); }
    line.hidden = false;
  }
  function renderDrugSrc(line, d, plot) {
    var r = DSRC.d[d.id]; if (!r || !r.lab) return;
    var cut = function () { return line.scrollHeight > line.clientHeight + 1 || plot.getBoundingClientRect().height < 48; }, k;
    for (k = 0; k < 5; k++) { line.className = "note clamp3"; drugSrcAt(line, r, k); if (!cut()) return; line.className = "note clamp2"; drugSrcAt(line, r, k); if (!cut()) return; }
    line.hidden = true; clear(line);                                            // no room for even the shortest form, or it would squeeze the curve
  }
  function renderPhy(c) {
    var p = c.p, q = c.p0, grid = clear($("phyGrid")), hide = hidden(), any = c.sup.o2 || c.sup.vent || c.sup.fluid || c.sup.press || c.sup.blood;
    var tab = ui.phyTab === "chem" || ui.phyTab === "drug" || ui.phyTab === "pt" ? ui.phyTab : "flow", play = ui.mode === "play" && ui.game, sel = ui.phySel, selText = null, lead, sp = clear($("phySpeed"));
    $("phyGrid").hidden = tab === "drug" || tab === "pt"; $("drugBox").hidden = tab !== "drug"; $("ptBox").hidden = tab !== "pt"; $("phySay").hidden = false;
    $("phySeg").querySelector('[data-phy="pt"]').textContent = ui.pt.changed ? "Patient \u2022" : "Patient";
    if (tab === "pt") { [].forEach.call($("phySeg").children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-phy") === tab ? "true" : "false"); }); renderPatient(c, sp); fitPhyLead(false); return; }
    if (tab === "drug") { [].forEach.call($("phySeg").children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-phy") === tab ? "true" : "false"); }); renderDrugs(c, hide, sp); fitPhyLead(false); return; }
    [].forEach.call($("phySeg").children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-phy") === tab ? "true" : "false"); });
    function was(a, b) { return any && a !== b ? b : null; }
    function lvl(x, warn, bad, low) { return low ? (x < bad ? "bad" : (x < warn ? "warn" : "")) : (x > bad ? "bad" : (x > warn ? "warn" : "")); }
    if (tab === "chem") {
      $("phyNote").textContent = "Values this condition scripts are kept as written; the rest are computed from them with standard acid-base equations. Select a value to see what drives it.";
      sp.className = "speed clamp2";
      if (play && ui.game.did.bloods == null) {
        grid.appendChild(el("div", "none", "Blood tests not sent yet. Order them and the blood gas and chemistry appear here."));
        $("phySay").textContent = "The chemistry shows what the tissues are doing: acid, lactate, sugar and salts."; $("phySay").classList.remove("why"); $("phySay").parentNode.classList.remove("sel"); $("phyNote").hidden = false; fitPhyLead(false); return;
      }
      var bad = ui.P.bad(c.s), ch = Chem.compute(ui.pf, ui.pt, c.s, p, { bad: bad }), pan = Chem.panel(ch), pan0 = any ? Chem.panel(Chem.compute(ui.pf, ui.pt, c.s, q, { bad: bad })) : pan;
      var shown = hide ? Object.assign({}, ch, { acid: "an acid the routine panel does not measure" }) : ch;
      pan.forEach(function (x, i) {
        grid.appendChild(gauge(x.label, String(x.value), x.unit, x.frac, x.mark, x.flag, any && String(pan0[i].value) !== String(x.value) ? pan0[i].value : null, x.key));
        if (sel === x.key) selText = Chem.why(x.key, shown) + (x.src === "scripted" ? " Scripted for this condition." : " Computed from the other values.");
      });
      lead = hide ? "Read the gas: is the acid coming from the tissues, or is carbon dioxide not being cleared?" : ch.read;
      sp.appendChild(document.createTextNode(hide ? "Reading: " : "Check: ")); sp.appendChild(el("b", null, hide ? "hidden until the case is solved." : Chem.check(ch).replace(/^[A-Z]/, function (x) { return x.toLowerCase(); })));
    } else {
      $("phyNote").textContent = "Computed, not measured: textbook equations for pressure, flow and gas exchange, fitted to this condition's scripted vital signs. Select a value to see what drives it.";
      var mapRef = Math.round(0.675 * (ui.ref.sbp || 120) + 12), coPct = Math.round(100 * p.co / (p.coRef || ui.pt.co));
      [
        ["map", "Mean pressure", p.map, "mmHg", p.map / (mapRef * 1.6), 1 / 1.6, p.map > mapRef * 1.3 ? "warn" : lvl(p.map / mapRef, 0.86, 0.7, true), was(p.map, q.map)],
        ["spo2", "Oxygen saturation", p.spo2, "%", (p.spo2 - 50) / 50, 0.88, lvl(p.spo2, 94, 88, true), was(p.spo2, q.spo2)],
        ["co", "Heart output", p.co.toFixed(1), "L/min", coPct / 200, 0.5, lvl(coPct, 75, 50, true), null],
        ["pao2", "Oxygen in arterial blood", p.pao2, "mmHg", p.pao2 / 160, 80 / 160, lvl(p.pao2, 75, 55, true), was(p.pao2, q.pao2)],
        ["vol", "Circulating volume", p.vol, "% of normal", p.vol / 150, 100 / 150, p.vol > 122 ? "warn" : lvl(p.vol, 85, 65, true), was(p.vol, q.vol)],
        ["paco2", "Carbon dioxide", p.paco2, "mmHg", p.paco2 / 110, 40 / 110, p.paco2 < 28 ? "warn" : lvl(p.paco2, 48, 65, false), was(p.paco2, q.paco2)],
        ["tone", "Vessel tone", p.tone, "% of normal", p.tone / 250, 100 / 250, p.tone > 170 ? "warn" : lvl(p.tone, 80, 55, true), was(p.tone, q.tone)],
        ["shunt", "Blood bypassing lung", p.shunt, "%", p.shunt / 60, 5 / 60, lvl(p.shunt, 12, 30, false), was(p.shunt, q.shunt)],
        ["pump", "Pump and passage", p.pump, "% of normal", p.pump / 130, 100 / 130, lvl(p.pump, 80, 50, true), null],
        ["do2", "Oxygen delivery", p.do2, "% of normal", p.do2 / 150, 100 / 150, lvl(p.do2, 75, 50, true), was(p.do2, q.do2)]
      ].forEach(function (x) { grid.appendChild(gauge(x[1], String(x[2]), x[3], x[4], x[5], x[6], x[7], x[0])); if (sel === x[0]) selText = FLOWWHY[x[0]]; });
      lead = hide ? "Work out what is failing from the numbers: volume, tone, pump, passage or lung." : ui.pf.say;
      var speed = c.speed;
      sp.className = "speed clamp2" + (speed < 0.97 ? " good" : (speed > 1.03 ? " bad" : ""));
      sp.appendChild(document.createTextNode("Disease clock: ")); sp.appendChild(el("b", null, Math.round(speed * 100) + "%"));
      var burden = c.treated ? 0 : (p.burden || 0), eff = speed - 1 - burden, lesser = ". This patient has less reserve, so the condition moves faster.";
      sp.appendChild(document.createTextNode(ui.mode !== "play" ? (burden > 0.03 ? lesser : ". Support is tried in Play.") : (c.treated ? ". The cause is treated; recovery runs its own course." : (eff < -0.03 ? ". Support is buying time." : (eff > 0.03 ? ". This support is doing harm." : (burden > 0.03 ? lesser : (any ? ". This support is not what the patient lacks." : ". No support running.")))))));
    }
    $("phySay").textContent = selText || lead; $("phySay").classList.toggle("why", !!selText); $("phySay").parentNode.classList.toggle("sel", !!selText); $("phyNote").hidden = !!selText;
    fitPhyLead(!!selText);
  }
  // The account beside the tabs gets its own full row when it would otherwise be cut; if that squeezes the gauges, the footnote gives way.
  function fitPhyLead(selected) {
    var say = $("phySay"), top = say.parentNode, g = $("phyGrid").querySelector("button.gauge");
    top.classList.remove("stack"); $("phyGrid").classList.remove("tight");
    if (!selected && say.scrollHeight > say.clientHeight + 1) top.classList.add("stack");
    function tightFit() { return g && [].some.call($("phyGrid").querySelectorAll("button.gauge"), function (x) { return x.scrollHeight > x.clientHeight || x.getBoundingClientRect().height < 26; }); }
    if (tightFit() && !$("phyNote").hidden) $("phyNote").hidden = true;
    if (tightFit()) $("phyGrid").classList.add("tight");
  }

  // ---------- cell view: the common injury sequence, drawn ----------
  var CAUSE = { card: "a blocked or failing blood supply", edema: "too little oxygen reaching the blood", arr: "a rhythm that moves no blood", obst: "blood that cannot get through the chest", local: "a cut-off blood supply", neuro: "pressure or a blocked vessel inside the skull or spine",
    lung: "too little oxygen in the blood", airflow: "too little oxygen in the blood", airway: "too little oxygen in the blood", drive: "too little oxygen in the blood", co: "hemoglobin that cannot carry oxygen", hemo: "too little blood reaching the tissue", hypo: "too little flow reaching the tissue",
    dist: "inflammation and too little flow", ana: "a sudden release of histamine and too little flow", tox: "a toxin acting inside the cell", metab: "a fuel or salt imbalance", heme: "blocked small vessels", htn: "pressure the vessel wall cannot hold", duct: "too little flow to the lower body" };
  // Real micrographs where an openly licensed one exists for this lesion or tissue; the drawn cell is the fallback.
  var MIC = window.MICRO || { images: {}, cell: {}, cond: {} };
  // Before and after: healthy tissue beside a real micrograph of the lesion. Both are always shown; nothing depends on the clock.
  function microFor() {
    var T = MIC.tissue || {}, tis = ui.id in T ? T[ui.id] : MIC.cell[ui.pf.cellKey], normal = MIC.images[tis] ? tis : null;
    var seq = (MIC.cond[ui.id] || []).filter(function (e) { return MIC.images[e.k]; });
    return { normal: normal, seq: seq };
  }
  function setFig(img, tag, cred, im, prefix) {
    if (img.getAttribute("src") !== im.src) { img.src = im.src; img.alt = im.alt; }
    tag.textContent = prefix + im.tag; tag.title = prefix + im.tag;
    cred.textContent = im.credit + " · " + im.lic + (im.changed ? " · " + im.changed : ""); cred.href = im.href;
  }
  function renderMicro(hide) {
    var m = microFor(), box = $("micro"), has = !hide && (m.normal || m.seq.length);
    box.hidden = !has; $("cellCv").style.visibility = has ? "hidden" : "visible"; $("cellText").hidden = false;
    if (!has) { $("microCap").textContent = ""; $("microCapB").textContent = ""; $("cellNote").textContent = hide ? "" : "Illustration of the common cell-injury sequence, driven by the harm value. Not a micrograph."; return false; }
    var two = !!(m.normal && m.seq.length), step = Math.max(0, Math.min(m.seq.length - 1, ui.micro || 0));
    var first = m.normal ? MIC.images[m.normal] : MIC.images[m.seq[step].k], les = two ? MIC.images[m.seq[step].k] : null;
    box.classList.toggle("two", two); box.classList.toggle("stack", two && $("cellView").clientWidth < 520);
    setFig($("microImg"), $("microTag"), $("microCred"), first, two ? "Before · " : "");
    $("microB").hidden = !two; var st = clear($("microStages"));
    if (two) {
      setFig($("microImgB"), $("microTagB"), $("microCredB"), les, "After · ");
      if (m.seq.length > 1) m.seq.forEach(function (e, i) { var b = el("button", null, e.l || String(i + 1)); b.type = "button"; b.setAttribute("aria-pressed", i === step ? "true" : "false"); b.addEventListener("click", function () { ui.micro = i; render(); }); st.appendChild(b); });
    }
    $("microCap").textContent = (two ? "Before: " : "In the image: ") + first.shows;
    $("microCapB").textContent = two ? "After: " + les.shows : "";
    $("cellNote").textContent = two ? "Real micrographs of other cases, for comparison. Neither is this patient, who is synthetic." : (!m.normal ? "A real micrograph from another person. Not this patient, who is synthetic."
      : (MIC.nolesion || []).indexOf(ui.id) >= 0 ? "Healthy tissue only. This emergency is mechanical, electrical or chemical: it shows in signs and tests and leaves no defining change under the microscope. Not this patient, who is synthetic."
      : (MIC.notfound || []).indexOf(ui.id) >= 0 ? "Healthy tissue only. No openly licensed micrograph of this lesion was found. Not this patient, who is synthetic."
      : "Healthy tissue only. A lesion image has not been added for this condition yet. Not this patient, who is synthetic.");
    return true;
  }
  function renderCell(c) {
    var hideM = hidden(), real = renderMicro(hideM);
    var cv = $("cellCv"), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var x = cv.getContext("2d"), hide = hidden(), cell = ui.pf.cell, inj = hide ? 0 : ui.P.bad(c.s), stage = inj < 0.15 ? 0 : (inj < 0.45 ? 1 : (inj < 0.8 ? 2 : 3));
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    var names = ["Stressed", "Reversible injury", "Membrane failing", "Cell death"], cls = ["calm", "warn", "bad", "bad"];
    $("cellName").textContent = hide ? "Injured cell" : cell.name; $("cellStage").textContent = hide ? "Hidden" : (c.treated && stage < 2 ? "Recovering" : names[stage]); $("cellStage").className = "pill " + (hide ? "calm" : (c.treated && stage < 2 ? "good" : cls[stage]));
    if (hide) { x.fillStyle = "#8D97A5"; x.font = "14px Hanken Grotesk, sans-serif"; x.textAlign = "center"; x.fillText("Solve the case to see the cell.", w / 2, h / 2); $("cellText").textContent = ""; return; }
    $("cellText").textContent = "Here the injury starts with " + (ui.pf.cause || CAUSE[ui.pf.arch] || "loss of supply") + ". " + [
      "Oxygen and fuel still arrive. Mitochondria keep ATP up and the membrane pumps hold sodium out.",
      "ATP is falling. The sodium pump slows, sodium and water enter and the cell swells. This stage can still reverse.",
      "Calcium floods in and switches on enzymes that cut the membrane and the mitochondria." + (cell.leak ? " The membrane leaks " + cell.leak + " into the blood." : "") + " Recovery is no longer certain.",
      "The membrane has ruptured and the nucleus has condensed. The cell is dead and its spilled contents draw inflammation."][stage];
    // cramped frames: keep the images usable; the credits and the not-this-patient note always stay
    var mh = function () { return Math.min($("microImg").clientHeight, $("microB").hidden ? 999 : $("microImgB").clientHeight); };
    $("microCap").hidden = false; $("microCapB").hidden = false;
    if (real && mh() < 110) $("cellText").hidden = true;
    if (real && mh() < 110) { $("microCap").hidden = true; $("microCapB").hidden = true; }
    var cx = w / 2, cy = h * 0.58, swell = 1 + 0.22 * Math.min(1, inj / 0.6), long = cell.shape === "long" || cell.shape === "flat";
    var rx = Math.min(w * (long ? 0.36 : 0.26), 220) * swell, ry = Math.min(h * (cell.shape === "flat" ? 0.16 : (long ? 0.2 : 0.3)), 120) * swell;
    // capillary: red cells carry less oxygen as saturation and flow fall
    var capY = Math.max(16, cy - ry - 34), satv = Math.max(0, Math.min(1, (c.p.spo2 - 60) / 40)), flow = Math.max(0.15, Math.min(1, c.p.do2 / 100)), n = Math.max(2, Math.round(9 * flow)), i;
    x.fillStyle = "rgba(196,51,47,0.16)"; x.fillRect(0, capY - 11, w, 22); x.strokeStyle = "rgba(255,255,255,0.14)"; x.lineWidth = 1; x.strokeRect(-1, capY - 11, w + 2, 22);
    for (i = 0; i < n; i++) { var bx = (i + 0.5) * w / n; x.fillStyle = "rgb(" + Math.round(90 + 130 * satv) + "," + Math.round(40 + 10 * satv) + "," + Math.round(110 - 60 * satv) + ")"; x.beginPath(); x.ellipse(bx, capY, 9, 5.5, 0, 0, 6.283); x.fill(); }
    x.fillStyle = "#8D97A5"; x.font = "11px Hanken Grotesk, sans-serif"; x.textAlign = "left"; x.fillText("capillary: oxygen delivery " + c.p.do2 + "% of normal", 8, capY - 16 < 10 ? capY + 24 : capY - 16);
    // membrane
    function outline() { x.beginPath(); if (cell.shape === "disc") x.ellipse(cx, cy, rx * 0.8, ry * 0.55, 0, 0, 6.283); else if (long) { var r = Math.min(ry, 40); x.moveTo(cx - rx + r, cy - ry); x.lineTo(cx + rx - r, cy - ry); x.quadraticCurveTo(cx + rx, cy - ry, cx + rx, cy); x.quadraticCurveTo(cx + rx, cy + ry, cx + rx - r, cy + ry); x.lineTo(cx - rx + r, cy + ry); x.quadraticCurveTo(cx - rx, cy + ry, cx - rx, cy); x.quadraticCurveTo(cx - rx, cy - ry, cx - rx + r, cy - ry); } else x.ellipse(cx, cy, rx, ry, 0, 0, 6.283); }
    if (cell.shape === "neuron") { x.strokeStyle = "rgba(160,170,190,0.5)"; x.lineWidth = 5; x.beginPath(); x.moveTo(cx + rx * 0.9, cy); x.lineTo(w - 6, cy + 8); x.stroke(); x.lineWidth = 3; [[-1, -1], [-1, 1], [-0.3, -1.25]].forEach(function (d) { x.beginPath(); x.moveTo(cx + d[0] * rx * 0.7, cy + d[1] * ry * 0.7); x.lineTo(cx + d[0] * rx * 1.5, cy + d[1] * ry * 1.35); x.stroke(); }); }
    outline(); x.fillStyle = stage === 3 ? "rgba(90,70,74,0.5)" : "rgba(" + Math.round(70 + 60 * inj) + ",96,130,0.42)"; x.fill();
    x.lineWidth = 3; x.strokeStyle = stage >= 2 ? "#FF6A6A" : (stage === 1 ? "#ffb340" : "#9fb4d8"); x.setLineDash(stage === 3 ? [7, 9] : (stage === 2 ? [16, 6] : [])); outline(); x.stroke(); x.setLineDash([]);
    if (stage >= 1 && cell.shape !== "disc") for (i = 0; i < 3 + stage * 2; i++) { var a = 0.6 + i * 1.07; x.beginPath(); x.arc(cx + Math.cos(a) * rx * 0.98, cy + Math.sin(a) * ry * 0.98, 6 + stage * 2, 0, 6.283); x.fillStyle = "rgba(120,140,180,0.35)"; x.fill(); }   // blebs
    // nucleus and mitochondria
    if (cell.shape !== "disc") {
      var nr = Math.min(rx, ry) * (stage === 3 ? 0.2 : (stage === 2 ? 0.3 : 0.36)); x.fillStyle = stage >= 2 ? "#2a2440" : "#5b4f9a"; x.beginPath(); x.ellipse(cx - rx * 0.25, cy, nr * 1.2, nr, 0, 0, 6.283); x.fill();
      if (stage === 3) { x.beginPath(); x.arc(cx - rx * 0.25 + nr * 1.6, cy - nr, nr * 0.35, 0, 6.283); x.fill(); x.beginPath(); x.arc(cx - rx * 0.25 - nr * 1.2, cy + nr * 1.1, nr * 0.3, 0, 6.283); x.fill(); }
      for (i = 0; i < 5; i++) { var mx = cx + rx * (0.18 + 0.13 * i) * (i % 2 ? 1 : 0.9), my = cy + ry * (i % 2 ? 0.42 : -0.42) * (0.6 + 0.08 * i), ms = 1 + (stage >= 1 ? 0.35 : 0); x.fillStyle = stage >= 2 ? "#6b6b74" : (stage === 1 ? "#c9a04a" : "#4cc7a2"); x.beginPath(); x.ellipse(mx, my, 11 * ms, 5.5 * ms, 0.4 * (i - 2), 0, 6.283); x.fill(); }
    }
    // readouts
    var atp = Math.round(100 * Math.max(0.03, 1 - inj * 1.05));
    x.fillStyle = "#EEF1F6"; x.font = "600 12px Hanken Grotesk, sans-serif"; x.textAlign = "center"; x.fillText("ATP " + atp + "%", cx + rx * 0.3, cy + 4);
    x.font = "11px Hanken Grotesk, sans-serif"; x.fillStyle = stage === 0 ? "#3CCB7F" : "#ffb340"; x.textAlign = "left";
    x.fillText(stage === 0 ? "Na⁺ pump holding" : (stage === 1 ? "Na⁺ and water entering" : "Ca²⁺ entering"), Math.max(6, cx - rx - 8), Math.min(h - 6, cy + ry + 18));
    if (stage >= 2 && cell.leak) { x.fillStyle = "#FF6A6A"; x.textAlign = "right"; x.fillText(cell.leak + " leaking out", Math.min(w - 6, cx + rx + 8), Math.min(h - 6, cy + ry + 18)); for (i = 0; i < 6; i++) { x.beginPath(); x.arc(cx + rx + 8 + i * 9 % 40, cy - ry * 0.5 + (i * 17) % (ry * 1.2), 2.4, 0, 6.283); x.fill(); } }
  }

  // ---------- evidence view ----------
  function evCard(href, title, kind, strong, bits, oa) {
    var liE = el("li"), a = el("a", "clamp2", title); a.href = href; a.target = "_blank"; a.rel = "noopener noreferrer"; liE.appendChild(a);
    var sm = el("small"); sm.appendChild(el("span", "kind" + (strong ? " k1" : ""), kind)); sm.appendChild(document.createTextNode(bits.filter(Boolean).join(" · ")));
    if (oa) { sm.appendChild(document.createTextNode(" · ")); sm.appendChild(el("span", "oa", "free full text")); }
    liE.appendChild(sm); return liE;
  }
  function trimList(list) { while (list.children.length > 1 && list.scrollHeight > list.clientHeight + 1) list.removeChild(list.lastChild); }
  var PHASE = { EARLY_PHASE1: "Early phase 1", PHASE1: "Phase 1", PHASE2: "Phase 2", PHASE3: "Phase 3", PHASE4: "Phase 4" };
  // Both catalogue terms where they fit the two lines, else the MeSH label, then the MeSH term, gives way.
  function catLine(e, md, msh) {
    var forms = [], k;
    if (md && msh) forms = ["Catalogue terms: " + md.id + ", " + md.label + " \u00b7 MeSH " + msh.id + ", " + msh.l, "Catalogue terms: " + md.id + ", " + md.label + " \u00b7 MeSH " + msh.id, "Catalogue term: " + md.id + ", " + md.label];
    else if (md) forms = ["Nearest catalogue term: " + md.id + ", " + md.label, "Catalogue term: " + md.id];
    else if (msh) forms = ["Catalogue term: MeSH " + msh.id + ", " + msh.l, "Catalogue term: MeSH " + msh.id];
    else { e.textContent = ""; return; }
    for (k = 0; k < forms.length; k++) { e.textContent = forms[k]; if (e.scrollHeight <= e.clientHeight + 1) return; }
  }
  // The second registry, in the longest form that fits its two lines.
  function regLine(rl, reg) {
    var n = reg.n.toLocaleString() + " stud" + (reg.n === 1 ? "y" : "ies"), k;
    for (k = 0; k < 3; k++) {
      clear(rl);
      rl.appendChild(document.createTextNode(k === 0 ? "ISRCTN, the other registry searched, lists " + n : "ISRCTN lists " + n));
      if (reg.top && k < 2) { rl.appendChild(document.createTextNode(", among them ")); var a = el("a", null, reg.top.id); a.href = "https://www.isrctn.com/" + reg.top.id; a.target = "_blank"; a.rel = "noopener noreferrer"; rl.appendChild(a); }
      rl.appendChild(document.createTextNode("."));
      if (rl.scrollHeight <= rl.clientHeight + 1) return;
    }
  }
  function renderEv() {
    var view = $("evView"), list = clear($("evList")), tl = clear($("evTrials")), hide = hidden();
    var rows = hide ? [] : (RES[ui.id] || []), meta = RES._meta || null, n = (RES._counts || {})[ui.id], md = (RES._mondo || {})[ui.id], trials = hide ? [] : ((RES._trials || {})[ui.id] || []);
    view.classList.toggle("locked", hide); view.dataset.narrow = view.clientWidth < 520 ? "1" : "0"; view.dataset.stack = "0";
    [].forEach.call(view.querySelectorAll(".evseg button"), function (b) { b.setAttribute("aria-pressed", b.dataset.evtab === view.dataset.evtab ? "true" : "false"); });
    $("evLead").textContent = hide ? "Solve the case to see its reading list." : ui.m.label;
    var num = function (v) { return v == null ? "?" : v.toLocaleString(); };
    $("evStats").hidden = hide || !n;
    if (!hide && n) { $("evP").textContent = num(n.p); $("evT").textContent = num(n.t); $("evPP").textContent = num(n.pp); $("evPP").parentNode.hidden = n.pp == null; $("evStats").style.gridTemplateColumns = n.pp == null ? "repeat(2, minmax(0, 1fr))" : ""; }
    $("evTopic").textContent = hide || !n ? "" : "Searched \u201c" + n.q + "\u201d on " + (n.d || (meta ? meta.pulled : "the pull date")) + ": " + (n.src || "Europe PMC") + " titles, ClinicalTrials.gov conditions.";
    var msh = SRC.mesh[ui.id];
    catLine($("evCat"), hide ? null : md, hide ? null : msh);
    rows.slice(0, 6).forEach(function (r) {
      var x = SRC.papers[r.pmid] || {}, cites = r.c != null ? r.c : x.c, oa = r.oa != null ? r.oa : !!x.oa;
      list.appendChild(evCard(r.doi ? "https://doi.org/" + r.doi : "https://pubmed.ncbi.nlm.nih.gov/" + r.pmid + "/", r.t, r.kind, r.tier === 1, [r.y, cites ? "cited " + cites.toLocaleString() + " times" : "", r.j], oa));
    });
    if (!rows.length && !hide) list.appendChild(el("li", "none", "No reading list for this condition yet."));
    trials.forEach(function (t) {
      tl.appendChild(evCard("https://clinicaltrials.gov/study/" + t.nct, t.t, (t.phase || []).map(function (p) { return PHASE[p] || p; }).join("/") || "Trial", false, [t.n ? t.n.toLocaleString() + " people" : "", t.nct]));
    });
    if (!trials.length && !hide) tl.appendChild(el("li", "none", "No recruiting interventional study names this condition in its title or conditions."));
    var reg = hide ? null : SRC.isrctn[ui.id], rl = clear($("evReg"));
    rl.hidden = !reg;
    if (reg) regLine(rl, reg);
    // narrow frames: show reading and research together when both fit, otherwise as two tabs
    if (view.dataset.narrow === "1" && !hide) { view.dataset.stack = "1"; var box = $("ev"); if (box.scrollHeight > box.clientHeight + 1) view.dataset.stack = "0"; }
    // cramped frames: give the lists room before anything is cut
    var extras = [$("evReg"), $("evProv"), $("evCat"), $("evTopic")], clipped = function () { return [list, tl].some(function (l) { return l.offsetParent && l.firstChild && l.scrollHeight > l.clientHeight + 1 && l.children.length === 1; }); };
    extras.forEach(function (e) { if (e.id !== "evReg" || reg) e.hidden = false; }); $("evTrH").hidden = false; tl.hidden = false;
    trimList(list); trimList(tl);
    for (var i = 0; i < extras.length && clipped(); i++) extras[i].hidden = true;
    if (clipped() && tl.offsetParent && tl.scrollHeight > tl.clientHeight + 1) { tl.hidden = true; $("evTrH").hidden = true; }
    // a long condition name gets a third line rather than being cut
    var lead = $("evLead"); lead.className = "lead clamp2";
    if (lead.scrollHeight > lead.clientHeight + 1) lead.className = "lead clamp3";
  }

  // ---------- left column ----------
  function vclass(key, v) {
    var r = ui.ref && ui.ref[key]; if (v == null || r == null) return "";
    if (v === 0 && key !== "temp") return "bad";
    var d = Math.abs(v - r);
    if (key === "spo2") return v < r - 8 ? "bad" : (v < r - 3 ? "warn" : "");
    if (key === "temp") return d > 2 ? "bad" : (d > 1 ? "warn" : "");
    return d / r > 0.3 ? "bad" : (d / r > 0.14 ? "warn" : "");
  }
  function renderStatus(c) {
    var m = ui.m, L = m.lab, s = c.s, hide = hidden(), bad = ui.P.bad(s), g = ui.game, play = ui.mode === "play" && g;
    $("condName").textContent = hide ? "Mystery patient" : m.label;
    document.title = (hide ? "Mystery patient" : m.label) + " | Synthetic Patient Simulator";
    $("whoP").textContent = L.patient + "."; $("ptBtn").textContent = ui.pt.changed ? "Changed patient: " + varWords() : "Change patient"; $("ptBtn").classList.toggle("changed", !!ui.pt.changed);
    $("whoW").textContent = hide ? "Find out what this is, then treat it." : (m.region || "");
    $("harmLabel").textContent = hide ? "Harm so far" : (L.metric.label.length > 44 ? L.metric.label.replace(/\s*\([^)]*\)\s*$/, "") : L.metric.label); $("harmLabel").title = hide ? "" : L.metric.label;   // a note in brackets moves to the facts
    $("harmVal").textContent = hide ? pct(bad) : s.metric + (L.metric.unit || "");
    $("harmNote").textContent = c.treated ? (c.hold != null && c.hold < 0.999 ? "the drug is wearing off" : "treated") : (c.hold != null ? "the drug has worn off" : (ui.P.invert ? "falls as harm grows" : "rises until treated"));
    $("harmBar").style.width = Math.max(2, bad * 100) + "%";
    $("harmBar").style.background = bad > 0.66 ? "var(--harm)" : (bad > 0.33 ? "var(--warn)" : "var(--ok)");
    $("stageText").textContent = hide ? "The condition keeps moving while you work." : s.stage;
    var v = Object.assign({}, s.vitals || {}), box = clear($("vitals"));
    if (c.p && !c.p.arrest) { v.hr = c.p.hr; v.sbp = c.p.sbp; v.rr = c.p.rr; if (v.spo2 != null || c.sup.o2 || c.sup.vent) v.spo2 = c.p.spo2; }
    [["hr", "Pulse", v.hr], ["sbp", "Systolic", v.sbp], ["rr", "Breaths", v.rr], ["spo2", "Oxygen", v.spo2 == null ? null : v.spo2 + "%"], ["temp", "Temp", v.temp]].forEach(function (x) {
      var d = el("div", "vital " + vclass(x[0], v[x[0]])); d.appendChild(el("small", null, x[1])); d.appendChild(el("b", "num", x[2] == null ? "–" : String(x[2]))); box.appendChild(d);
    });
    var labs = clear($("labs")), shown = !play || g.did.bloods != null;
    if (!shown) labs.appendChild(el("div", "none", "Blood tests and ECG not done yet"));
    else {
      Chem.markers(s.markers || [], ui.pt, ui.pt.changed ? Chem.compute(ui.pf, ui.pt, s, c.p0, { bad: bad }) : null).slice(0, 3).forEach(function (k) { var d = el("div"); d.appendChild(el("span", null, k.label)); d.appendChild(el("b", "num", k.value)); labs.appendChild(d); });
      if (s.ecg) { var d = el("div"); d.appendChild(el("span", null, "ECG")); d.appendChild(el("b", null, E.ecgLabel(s.ecg))); labs.appendChild(d); }
    }
    function fillFacts() {
      var dl = clear($("facts"));
      if (hide) { dl.appendChild(el("dd", null, "Solve the case to see the clock, the cost of delay and the classic pitfall.")); }
      else [["The clock", m.diff.clock], ["If delayed", m.diff.ifDelayed], [m.diff.mimics ? "Pitfall" : "Treatment", m.diff.mimics || m.diff.treatment]].forEach(function (f) {
        if (!f[1]) return; dl.appendChild(el("dt", null, f[0])); dl.appendChild(el("dd", "clamp3", f[1]));
      });
      fitFacts();
    }
    var card = $("facts").parentNode; $("whoW").className = "clamp3"; fillFacts();
    if (card.offsetParent && card.scrollHeight > card.clientHeight + 1) { $("whoW").className = "clamp1"; fillFacts(); }      // the facts card has no room for its own heading: shorten the line above
    var pill = $("pill"), dead = s.view && s.view.dead === true;
    var fading = c.treated && c.hold != null && c.hold < 0.999;
    pill.className = "pill " + (dead ? "bad" : (fading ? "warn" : (c.treated ? "good" : (bad > 0.66 ? "bad" : (bad > 0.33 ? "warn" : "calm")))));
    pill.textContent = dead ? "Died" : (fading ? "Wearing off" : (c.treated ? "Treated" : (bad > 0.66 ? "Critical" : (bad > 0.33 ? "Worsening" : "Early"))));
    $("capText").textContent = hide ? (examined() ? "The exam points here. Confirm it and treat." : "Examine the patient to see where the problem is.") : s.stage;
  }

  function openFacts(page) {
    var d = ui.m.diff, hide = hidden(), all = hide ? [] : [["The clock", d.clock], ["If delayed", d.ifDelayed], ["Pitfall", d.mimics], ["Telltale sign", d.sign], ["Key test", d.test], ["Treatment", d.treatment], ["Who gets it", d.who], ["How it starts", d.onset], ["Symptoms", d.symptoms], ["On examination", d.exam]].filter(function (f) { return f[1]; });
    var note = hide || ui.m.lab.metric.label.length <= 44 ? null : /\(([^)]*)\)\s*$/.exec(ui.m.lab.metric.label); if (note) all.push(["Also at stake", note[1].charAt(0).toUpperCase() + note[1].slice(1)]);
    var narrow = window.innerWidth < 640, per = narrow ? 3 : 6, pages = Math.max(1, Math.ceil(all.length / per));
    ui.factsPage = Math.max(0, Math.min(pages - 1, page || 0));
    $("factsTitle").textContent = hide ? "Mystery patient" : ui.m.label;
    var dl = clear($("factsAll")); dl.classList.toggle("one", narrow);
    if (hide) { var w0 = el("div"); w0.appendChild(el("dd", null, "Solve the case to see its facts.")); dl.appendChild(w0); }
    all.slice(ui.factsPage * per, ui.factsPage * per + per).forEach(function (f) { var w = el("div"); w.appendChild(el("dt", null, f[0])); w.appendChild(el("dd", null, f[1])); dl.appendChild(w); });
    $("factsFoot").hidden = pages < 2; $("factsInfo").textContent = "Page " + (ui.factsPage + 1) + " of " + pages; $("factsPrev").disabled = ui.factsPage === 0; $("factsNext").disabled = ui.factsPage >= pages - 1;
    if (!$("factsDlg").open) $("factsDlg").showModal();
  }
  // The facts card takes whatever height is left, so shorten its text until nothing is cut mid-line.
  function fitFacts() {
    var dl = $("facts"), dds = Array.prototype.slice.call(dl.querySelectorAll("dd")), lines = dds.map(function () { return 3; }), i;
    function over() { return dl.scrollHeight > dl.clientHeight + 1; }
    function apply() { dds.forEach(function (d, k) { d.className = "clamp" + lines[k]; }); }
    apply();
    for (var pass = 0; pass < 2 && over(); pass++) for (i = dds.length - 1; i >= 0 && over(); i--) { lines[i]--; apply(); }      // shorten from the last fact up, one line at a time
    while (over() && dl.children.length > 2) { dl.removeChild(dl.lastChild); dl.removeChild(dl.lastChild); }
    if (over()) { lines[0] = 1; apply(); if (over()) clear(dl); }                      // too little room for even one fact: leave the card to the All facts button
  }

  // ---------- right column: play ----------
  function renderPlay() {
    var g = ui.game, m = ui.m, P = ui.P, hide = hidden(), co = g.coach(), box = clear($("acts"));
    $("coach").textContent = co.text;
    $("moveTitle").textContent = g.over ? "Case over" : (g.treatAt != null ? "Treatment running" : "Your move");
    var marks = hide ? "Vital labs and ECG" : ((m.lab.state(g.t, { treatAt: g.treatAt }).markers || []).map(function (k) { return k.label; }).join(", ") || "Bedside tests");
    var rows = [
      ["exam", "Examine the patient", "Look, listen and feel", P.dur.exam],
      ["bloods", "Bedside tests and bloods", marks, P.dur.bloods],
      ["key", "Confirming test", hide ? "The test that names the finding" : m.diff.test, P.dur.key],
      ["treat", hide ? "Diagnose and treat" : "Treat: " + P.short, hide ? "Choose what this is; treatment follows" : P.treatment, P.dur.prep]
    ];
    rows.forEach(function (r, i) {
      var done = r[0] === "treat" ? g.treatAt != null : g.did[r[0]] != null, b = el("button", "act" + (done ? " done" : (co.step === r[0] ? " next" : "")));
      b.type = "button"; b.disabled = done || !!g.over || (g.treatAt != null);
      b.appendChild(el("i", null, done ? "✓" : String(i + 1)));
      var mid = el("span"); mid.appendChild(el("b", null, r[1])); mid.appendChild(el("small", null, r[2])); b.appendChild(mid);
      b.appendChild(el("em", "num", done ? "done" : E.fmtT(r[3])));
      b.addEventListener("click", function () { doAct(r[0]); });
      box.appendChild(b);
    });
    var sup = clear($("sup")), anyOn = false;
    Ph.SUPPORTS.forEach(function (d) {
      var lvl = g.sup[d.key], b = el("button", "chip" + (lvl ? " on" : (co.step === "support" && co.key === d.key ? " next" : ""))); b.type = "button"; if (lvl) anyOn = true;
      b.appendChild(document.createTextNode(d.label + ": ")); b.appendChild(el("b", null, d.levels[lvl].toLowerCase()));
      b.title = "Click to step up. At the top level the next click turns it off."; b.disabled = !!g.over;
      b.setAttribute("aria-label", d.label + ", now " + d.levels[lvl] + ". Activate to change.");
      b.addEventListener("click", function () { doSupport(d.key, (lvl + 1) % d.levels.length); });
      sup.appendChild(b);
    });
    var sp = g.speed();
    $("supNote").textContent = g.tauTreat != null || !anyOn ? "each start costs " + E.fmtT(P.dur.support) : (sp < 0.97 ? "disease slowed to " + Math.round(sp * 100) + "%" : (sp > 1.03 ? "disease running at " + Math.round(sp * 100) + "%" : "no effect on the disease yet"));
    $("supNote").style.color = !anyOn || g.tauTreat != null ? "" : (sp < 0.97 ? "var(--ok)" : (sp > 1.03 ? "var(--harm)" : ""));
    $("waitBtn").textContent = g.treatAt != null ? "Next event" : "Wait and watch"; $("waitBtn").disabled = !!g.over;
    $("endBtn").textContent = g.over ? "Open the debrief" : (g.treatAt != null ? "See the outcome" : "Skip to outcome");
    $("endBtn").className = "btn" + (g.over || g.treatAt != null ? " go" : "");
  }
  function doAct(kind) {
    var g = ui.game; if (!g) return;
    if (kind === "treat" && g.mystery && !g.solved) { openDx(); return; }
    var was = examined(); g.act(kind);
    if (kind === "treat" && !g.mystery) buildStatic();
    if (!was && examined()) applyBody(true);
    render();
    if (g.over) openDebrief();
  }
  function doSupport(key, level) {
    var g = ui.game; if (!g || g.over) return;
    g.act("support", { key: key, level: level }); render();
    if (g.over) openDebrief();
  }
  function openDx() {
    var g = ui.game, box = clear($("dxList"));
    g.choices.forEach(function (id) {
      var x = S.MODELS[id], b = el("button", "cond"); b.type = "button";
      b.appendChild(el("b", null, x.label)); b.appendChild(el("small", null, sysLabel(x.system)));
      if (g.wrong.indexOf(id) >= 0) { b.disabled = true; b.style.opacity = 0.4; }
      b.addEventListener("click", function () {
        $("dxDlg").close();
        var res = g.act("treat", id);
        if (!res.wrong) { ui.mystery = true; buildStatic(); applyBody(true); }
        render();
        if (res.wrong && !g.over) $("coach").textContent = "Not " + x.label.toLowerCase() + ". Time lost. Look again at the findings.";
        if (g.over) openDebrief();
      });
      box.appendChild(b);
    });
    $("dxDlg").showModal();
  }

  // ---------- right column: explore ----------
  function renderExplore(c) {
    $("scrub").value = Math.round(xOf(ui.t) * 1000); $("scrubT").textContent = E.fmtT(ui.t);
    $("runBtn").textContent = ui.run ? "Pause" : "Run";
    var hint = clear($("exploreHint")), L = ui.m.lab;
    if (ui.P.watchOnly) { hint.textContent = "This condition unfolds over years, so it is explore only. Pick a course, then drag the slider or the chart."; return; }
    $("forkBtn").textContent = "Treat at " + E.fmtT(ui.t); $("forkBtn").disabled = ui.t >= ui.P.tMax * 0.999;
    $("pinBtn").textContent = ui.pin ? "Unpin" : "Pin to compare"; $("pinBtn").title = ui.pin ? "Pinned: " + ui.pin.label : "Keep this path on the chart while you look at another"; $("pinBtn").setAttribute("aria-pressed", ui.pin ? "true" : "false");
    [].forEach.call($("scens").children, function (ch) { if (ui.pin && ch.getAttribute("data-scen") === ui.pin.id) ch.setAttribute("data-pin", "1"); else ch.removeAttribute("data-pin"); });
    function val(s) { return s.metric + (L.metric.unit || ""); }
    if (wearOn(ui.scen)) {
      var wp = wearFor(ui.scen), inf = wp.infusion, from = inf ? wp.stopAt : wp.tWear;
      hint.appendChild(el("b", null, inf ? "Stopped early. " : "One dose only. "));
      hint.appendChild(document.createTextNode(from == null || from >= ui.P.tMax * 0.999 ? "The " + wp.word + " lasts to the end of this clock, so nothing changes." : (inf ? "The " + wp.word + " infusion stops at " + E.fmtT(from) : "The " + wp.word + " starts to wear off at " + E.fmtT(from)) + " and the condition returns. The green dashes show it kept up."));
    } else if (ui.pin) {
      hint.appendChild(document.createTextNode("At " + E.fmtT(ui.t) + ": ")); hint.appendChild(el("b", null, val(c.s))); hint.appendChild(document.createTextNode(" on this path, "));
      hint.appendChild(el("b", null, val(stateOn(ui.pin, ui.t)))); hint.appendChild(document.createTextNode(" on the pinned path, ")); hint.appendChild(el("b", null, val(stateOn(ui.never, ui.t)))); hint.appendChild(document.createTextNode(" untreated."));
    } else hint.textContent = "Drag the slider or the chart to move through time. Treat at any moment to make your own path, and pin a path to compare it with another.";
  }
  function fork() { if (ui.P.watchOnly) return; stopRun(); ui.custom = customScen(Math.max(ui.P.tMin, ui.t)); ui.scen = ui.custom; buildStatic(); render(); }
  function togglePin() { if (ui.P.watchOnly) return; ui.pin = ui.pin ? null : ui.scen; buildStatic(); render(); }
  // ---------- the Patient tab ----------
  function renderPatient(c, sp) {
    var say = $("phySay"), top = say.parentNode, note = $("phyNote"), b = c.treated ? 0 : (c.p.burden || 0);
    say.classList.remove("why"); top.classList.remove("sel"); note.hidden = false; $("ptBox").classList.remove("tight");
    say.textContent = "Change the patient. The physiology, chemistry, drug levels and disease clock follow."; say.hidden = false;
    [].forEach.call($("ptBox").querySelectorAll(".seg"), function (g) { var k = g.getAttribute("data-var"); [].forEach.call(g.children, function (x) { x.setAttribute("aria-pressed", String(+x.getAttribute("data-val") === (ui.v[k] || 0))); }); });
    sp.className = "speed clamp2" + (b > 0.03 ? " bad" : "");
    if (!ui.pt.changed) sp.appendChild(document.createTextNode("This is the typical patient for the condition. Nothing is changed."));
    else { sp.appendChild(document.createTextNode("Disease clock for this patient: ")); sp.appendChild(el("b", null, Math.round((1 + b) * 100) + "%")); sp.appendChild(document.createTextNode(c.treated ? ". The cause is treated; recovery runs its own course." : (b > 0.03 ? " of the typical pace at this moment, until the cause is treated." : ". The pace is the typical one; the chemistry and drug levels differ."))); }
    note.textContent = "Simulator settings, not patient data. The course written for this condition stays that of the typical patient.";
    function cramped() { return [].some.call($("ptBox").querySelectorAll(".ptrow"), function (r) { var sm = r.querySelector("small"); return r.scrollHeight > r.clientHeight + 1 || (sm.offsetParent && sm.scrollHeight > sm.clientHeight + 1) || r.querySelector("b").getBoundingClientRect().right > r.querySelector(".seg").getBoundingClientRect().left; }); }
    fitPhyLead(false);
    if (cramped()) { $("ptBox").classList.add("tight"); if (cramped()) { note.hidden = true; if (cramped()) say.hidden = true; } }
  }
  function stopRun() { if (ui.run) { cancelAnimationFrame(ui.run); ui.run = null; } }
  function toggleRun() {
    if (ui.run) { stopRun(); render(); return; }
    var x0 = xOf(ui.t); if (x0 > 0.995) x0 = 0;
    var start = performance.now(), span = 14000 * (1 - x0);
    (function step(now) {
      var k = Math.min(1, (now - start) / span); ui.t = tOf(x0 + (1 - x0) * k); render();
      ui.run = k < 1 ? requestAnimationFrame(step) : null; if (!ui.run) render();
    })(start);
  }

  // ---------- feed and log ----------
  function entries() {
    if (ui.mode === "play" && ui.game) return ui.game.feed.slice();
    if (wearOn(ui.scen)) return wearFor(ui.scen).events().filter(function (e) { return e.t <= ui.t; });
    var pa = pathFor(ui.scen), tau = pa.tau(ui.t);
    return ui.m.lab.events(pa.changed ? { treatAt: pa.tauTreat } : ui.scen).filter(function (e) { return e.t <= tau; }).map(function (e) { return pa.changed ? { t: pa.wall(e.t), kind: e.kind, text: e.text } : e; }).sort(function (a, b) { return a.t - b.t; });
  }
  function li(e) { var x = el("li", e.kind); x.appendChild(el("time", "num", E.fmtT(e.t))); x.appendChild(el("span", null, e.text)); return x; }
  function renderFeed() {
    var ol = clear($("feed")), list = entries().reverse().slice(0, 10);
    if (!list.length) ol.appendChild(li({ t: ui.t, kind: "milestone", text: "Nothing has happened yet at this point." }));
    list.forEach(function (e) { ol.appendChild(li(e)); });
    trimFeed();
  }
  function trimFeed() { var ol = $("feed"); while (ol.children.length > 1 && ol.scrollHeight > ol.clientHeight + 1) ol.removeChild(ol.lastChild); }
  function openLog(page) {
    var all = entries(), per = 11, pages = Math.max(1, Math.ceil(all.length / per));
    ui.logPage = page == null ? pages - 1 : Math.max(0, Math.min(pages - 1, page));
    var ol = clear($("logList"));
    all.slice(ui.logPage * per, ui.logPage * per + per).forEach(function (e) { var x = li(e); x.lastChild.className = "clamp2"; ol.appendChild(x); });
    $("logInfo").textContent = "Page " + (ui.logPage + 1) + " of " + pages; $("logPrev").disabled = ui.logPage === 0; $("logNext").disabled = ui.logPage >= pages - 1;
    if (!$("logDlg").open) $("logDlg").showModal();
  }

  // ---------- bottom: harm over time ----------
  function curveFor(sc, key, kept) {
    var wr = !kept && wearOn(sc); if (wr) key += ":w";
    if (ui.curves[key]) return ui.curves[key];
    var pa = pathFor(sc), out, i, t;
    if (wr) { var wp = wearFor(sc); out = []; for (i = 0; i <= 180; i++) { t = tOf(i / 180); out.push({ t: t, v: ui.P.bad(wp.state(t)) }); } }
    else if (!pa.changed) out = E.curve(ui.m, sc, 90);
    else { out = []; for (i = 0; i <= 90; i++) { t = tOf(i / 90); out.push({ t: t, v: ui.P.bad(ui.m.lab.state(pa.tau(t), { treatAt: pa.tauTreat })) }); } }
    return (ui.curves[key] = out);
  }
  function typicalCurve(sc) { var key = "typ:" + sc.id; if (!ui.curves[key]) ui.curves[key] = E.curve(ui.m, sc, 90); return ui.curves[key]; }
  function drawChart() {
    var cv = $("chart"), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    var x = cv.getContext("2d"), c = cur(), L = 34, R = 10, T = 8, B = 18, pw = w - L - R, ph = h - T - B;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    function px(t) { return L + xOf(t) * pw; } function py(v) { return T + (1 - v) * ph; }
    x.font = "10.5px Hanken Grotesk, sans-serif"; x.fillStyle = "#8D97A5"; x.strokeStyle = "rgba(255,255,255,0.08)"; x.lineWidth = 1;
    [0, 0.5, 1].forEach(function (v) { x.beginPath(); x.moveTo(L, py(v) + 0.5); x.lineTo(w - R, py(v) + 0.5); x.stroke(); });
    x.textAlign = "right"; x.textBaseline = "middle"; x.fillText("worst", L - 5, py(1) + 3); x.fillText("none", L - 5, py(0) - 2);
    x.textBaseline = "alphabetic";
    (pw < 300 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).forEach(function (k) { x.textAlign = k === 0 ? "left" : (k === 1 ? "right" : "center"); x.fillText(E.fmtT(tOf(k)), L + k * pw, h - 4); });
    function area(pts, rgb) { if (pts.length < 2) return; var g = x.createLinearGradient(0, T, 0, T + ph); g.addColorStop(0, "rgba(" + rgb + ",0.28)"); g.addColorStop(1, "rgba(" + rgb + ",0)"); x.beginPath(); pts.forEach(function (p, i) { var X = px(p.t), Y = py(p.v); if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }); x.lineTo(px(pts[pts.length - 1].t), py(0)); x.lineTo(px(pts[0].t), py(0)); x.closePath(); x.fillStyle = g; x.fill(); }
    function line(pts, color, dash, wd) { x.beginPath(); pts.forEach(function (p, i) { var X = px(p.t), Y = py(p.v); if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }); x.setLineDash(dash || []); x.strokeStyle = color; x.lineWidth = wd || 1.5; x.stroke(); x.setLineDash([]); }
    line(curveFor(ui.never, "never"), "rgba(255,105,97,0.75)", [4, 4], 1.3);
    if (ui.P.bench) ui.P.bench.forEach(function (b) { x.fillStyle = "#8D97A5"; x.beginPath(); x.moveTo(px(b.treatAt), py(0) + 1); x.lineTo(px(b.treatAt) - 4, py(0) + 8); x.lineTo(px(b.treatAt) + 4, py(0) + 8); x.fill(); });
    if (ui.mode === "play" && ui.game) {
      x.strokeStyle = "rgba(255,255,255,0.25)"; x.beginPath(); x.moveTo(px(ui.P.t0) + 0.5, T); x.lineTo(px(ui.P.t0) + 0.5, T + ph); x.stroke();
      area(ui.game.track, "33,150,243"); line(ui.game.track, "#2196F3", null, 2.2);
    } else {
      if (ui.pt.changed && !ui.P.watchOnly) line(typicalCurve(ui.scen), "rgba(180,180,189,0.55)", [2, 3], 1.2);        // the same path in the typical patient
      if (ui.pin) line(curveFor(ui.pin, "s:" + ui.pin.id, ui.pin === ui.scen), "#ffb340", [6, 3], 1.6);
      if (wearOn(ui.scen)) line(curveFor(ui.scen, "s:" + ui.scen.id, true), "rgba(76,217,139,0.8)", [5, 3], 1.4);           // the same path with the drug kept up
      var own = curveFor(ui.scen, "s:" + ui.scen.id); area(own, "33,150,243"); line(own, "#2196F3", null, 2.2);
    }
    // legend, top left inside the plot
    x.textAlign = "left"; x.textBaseline = "middle"; x.font = "10.5px Hanken Grotesk, sans-serif";
    var lx = L + 8, ly = T + 7, lab = ui.mode === "play" ? "this patient" : "this path"; if (pw >= 360) {
    x.strokeStyle = "#2196F3"; x.lineWidth = 2.2; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + 14, ly); x.stroke(); x.fillStyle = "#A6AEBC"; x.fillText(lab, lx + 19, ly + 0.5);
    var lx2 = lx + 19 + x.measureText(lab).width + 12; x.strokeStyle = "rgba(255,105,97,0.75)"; x.lineWidth = 1.3; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(lx2, ly); x.lineTo(lx2 + 14, ly); x.stroke(); x.setLineDash([]); x.fillText("no treatment", lx2 + 19, ly + 0.5);
    var more = []; if (ui.mode !== "play") { if (ui.pin) more.push(["pinned", "#ffb340", [6, 3], 1.6]); if (wearOn(ui.scen)) more.push(["kept up", "rgba(76,217,139,0.8)", [5, 3], 1.4]); if (ui.pt.changed && !ui.P.watchOnly) more.push(["typical patient", "rgba(180,180,189,0.8)", [2, 3], 1.2]); }
    if (more.length && w > 520) { var lxe = lx2 + 19 + x.measureText("no treatment").width + 12;
      more.slice(0, w > 700 ? 2 : 1).forEach(function (e) { x.strokeStyle = e[1]; x.lineWidth = e[3]; x.setLineDash(e[2]); x.beginPath(); x.moveTo(lxe, ly); x.lineTo(lxe + 14, ly); x.stroke(); x.setLineDash([]); x.fillStyle = "#A6AEBC"; x.fillText(e[0], lxe + 19, ly + 0.5); lxe += 19 + x.measureText(e[0]).width + 12; }); }
    else if (ui.P.bench && w > 520) { var lx3 = lx2 + 19 + x.measureText("no treatment").width + 12; x.fillStyle = "#8D97A5"; x.beginPath(); x.moveTo(lx3 + 4, ly - 4); x.lineTo(lx3, ly + 3); x.lineTo(lx3 + 8, ly + 3); x.fill(); x.fillStyle = "#A6AEBC"; x.fillText("benchmark treatment times", lx3 + 13, ly + 0.5); } }
    x.textBaseline = "alphabetic";
    var X = px(c.t), Y = py(ui.P.bad(c.s));
    x.strokeStyle = "rgba(255,255,255,0.5)"; x.beginPath(); x.moveTo(X + 0.5, T); x.lineTo(X + 0.5, T + ph); x.stroke();
    x.fillStyle = c.treated ? "rgba(76,217,139,0.22)" : "rgba(33,150,243,0.22)"; x.beginPath(); x.arc(X, Y, 9, 0, Math.PI * 2); x.fill();
    x.fillStyle = c.treated ? "#3CCB7F" : "#2196F3"; x.beginPath(); x.arc(X, Y, 4.5, 0, Math.PI * 2); x.fill(); x.strokeStyle = "#000"; x.lineWidth = 1.5; x.stroke();
    cv._map = { L: L, pw: pw };
  }
  function chartScrub(ev) {
    if (ui.mode !== "explore") return;
    var cv = $("chart"), r = cv.getBoundingClientRect(), k = r.width / cv.clientWidth || 1, mp = cv._map; if (!mp) return;
    stopRun(); ui.t = tOf(((ev.clientX - r.left) / k - mp.L) / mp.pw); render();
  }

  // ---------- everything that follows the clock ----------
  function syncHash() {
    if (ui.run) return;                                   // not while the clock is animating
    var h = "";
    if (!ui.mystery && ui.id) {
      h = ui.id;
      if (ui.mode === "explore" && !ui.P.watchOnly) h += "&s=" + ui.scen.id + "&t=" + (Math.round(ui.t * 1000) / 1000) + (ui.pin ? "&p=" + ui.pin.id : "") + (ui.wear && ui.lead ? "&w=1" : "");
      if (ui.pt.changed && !ui.P.watchOnly) h += "&pt=" + varKey();
      if (ui.view && ui.view !== "body") h += "&v=" + ui.view + (ui.view === "phy" && (ui.phyTab === "chem" || ui.phyTab === "drug" || ui.phyTab === "pt") ? "." + ui.phyTab : "");
    }
    if (h === ui.hash) return;
    ui.hash = h;
    try { history.replaceState(null, "", "#" + h); } catch (e) { /* the link is a convenience only */ }
  }
  function render() {
    var c = cur();
    renderStatus(c);
    if (ui.mode === "play" && ui.game) renderPlay(); else renderExplore(c);
    renderFeed(); paintBody(c); paintMap(c);
    if (ui.view === "phy") renderPhy(c); else if (ui.view === "cell") renderCell(c); else if (ui.view === "ev") renderEv();
    $("clock").textContent = E.fmtT(c.t); syncHash();
    $("clockSub").textContent = ui.mode === "play" && ui.game ? (ui.game.treatAt != null ? "treated at " + E.fmtT(ui.game.treatAt) : E.fmtT(Math.max(0, c.t - ui.P.t0)) + " since arrival" + (Math.abs(c.speed - 1) > 0.03 ? ", disease at " + Math.round(c.speed * 100) + "%" : "")) : ui.scen.label + (wearOn(ui.scen) ? ", " + wearWord() : "");
    drawChart();
  }

  // ---------- debrief ----------
  function openDebrief() {
    var g = ui.game, m = ui.m, r = g.result(), body = clear($("debBody"));
    $("debTitle").textContent = r.died ? "The patient died" : (!r.treated ? "Not treated" : (r.grade === "Fast" ? "Treated in time" : (r.grade === "Some delay" ? "Treated, with some delay" : "Treated late")));
    var p = el("p"); p.appendChild(el("b", null, (g.mystery ? "It was " + m.label.toLowerCase() + ". " : m.label + ". ")));
    p.appendChild(document.createTextNode(r.treated ? "You started " + ui.P.short.toLowerCase() + " " + E.fmtT(r.treatAt) + " after it began, " + E.fmtT(r.sinceArrival) + " after the patient arrived. The fastest benchmark is " + E.fmtT(r.bench[0].treatAt) + "." : "Treatment never started. This is the natural course."));
    if (Object.keys(r.used).length && Math.abs(r.bought) > 0.02 * ui.P.budget) p.appendChild(document.createTextNode(r.bought > 0 ? " Your support slowed the disease: it had run only " + E.fmtT(r.treated ? r.tauTreat : g.tau) + " of its course, " + E.fmtT(r.bought) + " bought." : " Your support sped the disease up by " + E.fmtT(-r.bought) + "."));
    body.appendChild(p);
    var tiles = el("div", "tiles");
    [["Treatment started", r.treated ? E.fmtT(r.treatAt) : "Never"], [m.lab.metric.label, r.finalText.split(": ").pop()], ["Harm avoided", Math.round(r.saved * 100) + " points"]].forEach(function (t) { var d = el("div", "tile"); d.appendChild(el("small", "clamp1", t[0])); d.appendChild(el("b", "num", t[1])); tiles.appendChild(d); });
    body.appendChild(tiles);
    var cmp = el("div", "cmp");
    function row(label, v, you) { var a = el("span", you ? "you" : null, label), mt = el("div", "meter"), i = el("i"); i.style.width = Math.max(1, v * 100) + "%"; mt.appendChild(i); cmp.appendChild(a); cmp.appendChild(mt); cmp.appendChild(el("b", "num", pct(v))); }
    r.bench.forEach(function (b) { row(b.label, b.final); }); row("Never treated", r.never); row("Your run: harm at the end", r.final, true);
    body.appendChild(cmp);
    var notes = [];
    if (r.treated && !r.confirmed) notes.push("You treated before the confirming test. For this condition: " + m.diff.test + ".");
    if (r.wrong.length) notes.push("Wrong first call: " + r.wrong.map(function (id) { return S.MODELS[id].label; }).join(", ") + ".");
    if (m.diff.mimics) notes.push("Pitfall: " + m.diff.mimics);
    notes.push("If delayed: " + m.diff.ifDelayed + ".");
    notes.slice(0, 3).forEach(function (n) { body.appendChild(el("p", "clamp2", n)); });
    $("nextBtn").hidden = false;
    if (!$("debDlg").open) $("debDlg").showModal();
  }

  // ---------- condition picker ----------
  function matches(m, q) {
    if (!q) return true;
    var hay = (m.label + " " + (m.keywords || []).join(" ") + " " + (m.codes || []).map(function (c) { return c.code + " " + c.display; }).join(" ") + " " + m.regions.join(" ")).toLowerCase();
    return q.split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; });
  }
  function pickList() { var p = ui.pick, q = p.q.trim().toLowerCase(); return S.ORDER.map(function (id) { return S.MODELS[id]; }).filter(function (m) { return (p.sys === "all" || m.system === p.sys) && matches(m, q); }).sort(function (a, b) { return a.label.localeCompare(b.label); }); }
  function renderPick() {
    var p = ui.pick, chips = clear($("sysChips")), grid = clear($("grid")), list = pickList();
    [{ id: "all", label: "All" }].concat(S.SYSTEMS).forEach(function (s) {
      var b = el("button", "chip", s.label); b.type = "button"; b.setAttribute("aria-pressed", String(p.sys === s.id));
      b.addEventListener("click", function () { p.sys = s.id; p.page = 0; renderPick(); }); chips.appendChild(b);
    });
    var colsN = app.dataset.layout === "phone" ? 2 : 3; grid.style.gridTemplateColumns = "repeat(" + colsN + ", minmax(0, 1fr))";
    var sel = clear($("sysSel"));
    [{ id: "all", label: "All body systems" }].concat(S.SYSTEMS).forEach(function (x) { var o = el("option", null, x.label); o.value = x.id; o.selected = p.sys === x.id; sel.appendChild(o); });
    $("pgInfo").textContent = "Page 8 of 8";      // reserve the footer's final height before measuring
    grid.style.height = "0px";
    var bodyEl = grid.parentNode, rows = Math.max(2, Math.floor((bodyEl.clientHeight - (grid.offsetTop - bodyEl.offsetTop) + 6) / 46)); p.per = rows * colsN;
    grid.style.height = (rows * 46 - 6) + "px";
    var extra = catalogueMatches(p.q, list);
    var items = (!p.q.trim() && (p.sys === "all" || p.sys === "metabolic") ? [null] : []).concat(list, extra), pages = Math.max(1, Math.ceil(items.length / p.per));
    p.page = Math.max(0, Math.min(pages - 1, p.page));
    items.slice(p.page * p.per, p.page * p.per + p.per).forEach(function (m) {
      var b = el("button", "cond" + (m ? "" : " deep")); b.type = "button";
      if (!m) { b.appendChild(el("b", null, "Diabetic ketoacidosis: full model")); b.appendChild(el("small", null, "Fluids, insulin and potassium, minute by minute")); b.addEventListener("click", function () { $("pickDlg").close(); openDeep(); }); grid.appendChild(b); return; }
      if (m.idx) { b.className = "cond idx"; b.appendChild(el("b", null, m.label)); b.appendChild(el("small", null, "Indexed only \u00b7 " + m.id)); b.addEventListener("click", function () { openIndexed(m); }); grid.appendChild(b); return; }
      if (m.id === ui.id && !hidden()) b.setAttribute("aria-current", "true");
      b.appendChild(el("b", null, m.label));
      b.appendChild(el("small", null, (p.sys === "all" ? sysLabel(m.system) : m.regions.slice(0, 3).map(function (r) { return E.REGION_NAMES[r] || r; }).join(", ")) + (m.codes && m.codes[0] ? " \u00b7 " + m.codes[0].code : "")));
      b.addEventListener("click", function () { $("pickDlg").close(); setCondition(m.id, { mode: ui.mode }); });
      grid.appendChild(b);
    });
    $("pickCount").textContent = list.length + " simulated" + (extra.length ? ", " + extra.length + (extra.length === 60 ? "+" : "") + " indexed" : (ui.cat ? " \u00b7 " + ui.cat.length.toLocaleString() + " indexed by name" : ""));
    $("pgInfo").textContent = "Page " + (p.page + 1) + " of " + pages; $("pgPrev").disabled = p.page === 0; $("pgNext").disabled = p.page >= pages - 1;
  }
  // The wider catalogue: every human disease in the Mondo ontology, indexed by name only. Loaded on demand when the file is hosted beside the page.
  function loadCatalogue() {
    if (ui.cat !== undefined) return;
    ui.cat = null;
    try {
      fetch("catalogue.json").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
        if (!d || !Array.isArray(d.diseases)) return;
        ui.cat = d.diseases; ui.catMeta = d;
        $("search").placeholder = "Search " + S.ORDER.length + " simulated conditions and " + d.diseases.length.toLocaleString() + " indexed diseases";
        if ($("pickDlg").open) renderPick();
      }, function () { /* no catalogue beside this copy of the page */ });
    } catch (e) { /* fetch unavailable */ }
  }
  function catalogueMatches(q, simulated) {
    q = (q || "").trim().toLowerCase(); if (!ui.cat || q.length < 3) return [];
    var words = q.split(/\s+/), have = {}, out = [], i, c, hay;
    simulated.forEach(function (m) { have[m.label.toLowerCase()] = 1; });
    for (i = 0; i < ui.cat.length && out.length < 60; i++) {
      c = ui.cat[i]; hay = c[3] || (c[3] = (c[1] + " " + (c[2] || []).join(" ")).toLowerCase());
      if (!have[c[1].toLowerCase()] && words.every(function (w) { return hay.indexOf(w) >= 0; })) out.push({ idx: true, id: "MONDO:" + c[0], label: c[1], syn: c[2] || [] });
    }
    return out;
  }
  function openIndexed(m) {
    $("idxTitle").textContent = m.label; $("idxId").textContent = m.id;
    $("idxSyn").textContent = m.syn.length ? "Also called: " + m.syn.join("; ") + "." : "No other names listed.";
    $("idxLink").href = "https://monarchinitiative.org/MONDO:" + m.id.replace(/\D/g, "");
    $("idxDlg").showModal();
  }
  function openPick() { $("pickDlg").showModal(); loadCatalogue(); renderPick(); $("search").value = ui.pick.q; }
  function mystery() {
    var list = ($("pickDlg").open ? pickList() : S.ORDER.map(function (id) { return S.MODELS[id]; })).filter(function (m) { return !E.plan(m).watchOnly && m.id !== ui.id; });
    if (!list.length) return;
    closeAll(); setCondition(list[Math.floor(Math.random() * list.length)].id, { mystery: true, mode: "play" });
  }
  function closeAll() { Array.prototype.forEach.call(document.querySelectorAll("dialog[open]"), function (d) { d.close(); }); }

  // ---------- export: the synthetic cohort and patient data generator ----------
  function matchConditions(text) {
    var t = String(text || "").toLowerCase(), out = [];
    S.ORDER.forEach(function (id) {
      var m = S.MODELS[id], hit = t.indexOf(m.label.toLowerCase()) >= 0;
      if (!hit) (m.keywords || []).forEach(function (k) { try { if (new RegExp(k, "i").test(t)) hit = true; } catch (e) { /* skip a bad pattern */ } });
      if (hit) out.push(id);
    });
    return out.slice(0, 12);
  }
  function exSpec(count) {
    var x = ui.exp, spec = { count: count || Math.max(1, Math.min(S.Cohort.MAX_COUNT, parseInt($("exCount").value, 10) || 1)), age: $("exAge").value, sex: $("exSex").value, care: $("exCare").value, seed: Math.max(1, parseInt($("exSeed").value, 10) || 1), prompt: $("exPrompt").value };
    if (x.list && x.list.length) { spec.scope = x.list.length === 1 ? "condition" : "list"; spec.condition = x.list[0]; spec.conditions = x.list; }
    else if (x.scope === "system") spec.scope = "system:" + ui.m.system;
    else if (x.scope === "all") spec.scope = "all";
    else { spec.scope = "condition"; spec.condition = ui.id; spec.conditions = [ui.id]; }
    return spec;
  }
  function exStatus(t) { $("exStatus").textContent = t; }
  function renderExport() {
    var x = ui.exp, secret = hidden();
    if (secret && !x.list) x.scope = "all";      // an unsolved mystery must not be named by the export
    Array.prototype.forEach.call($("exScope").querySelectorAll("button"), function (b) { b.disabled = secret && b.getAttribute("data-v") !== "all"; });
    press($("exScope"), "data-v", x.list ? "" : x.scope); press($("exKind"), "data-v", x.kind);
    $("exFhir").disabled = x.kind !== "patients";
    try {
      var f = S.Cohort.exportFile(exSpec(Math.min(6, exSpec().count)), x.kind, "csv");
      $("exPreview").textContent = f.body.split("\n").slice(0, 6).map(function (l) { return l.length > 170 ? l.slice(0, 170) + "…" : l; }).join("\n");
      var what = x.list ? x.list.map(function (id) { return S.MODELS[id].label; }).slice(0, 3).join(", ") + (x.list.length > 3 ? " and " + (x.list.length - 3) + " more" : "") : (x.scope === "all" ? "all 103 conditions" : (x.scope === "system" ? sysLabel(ui.m.system) : ui.m.label));
      exStatus(exSpec().count.toLocaleString() + " synthetic patients: " + what + (f.notes && f.notes.length ? ". " + f.notes[0] : "."));
    } catch (e) { $("exPreview").textContent = ""; exStatus("These settings cannot be combined: " + (e && e.message ? e.message : "try a different age group or sex") + "."); }
  }
  function readPrompt() {
    var r = S.Cohort.readPrompt($("exPrompt").value, matchConditions), x = ui.exp;
    if (r.count) $("exCount").value = r.count; if (r.age) $("exAge").value = r.age; if (r.sex) $("exSex").value = r.sex; if (r.care) $("exCare").value = r.care; if (r.kind) x.kind = r.kind;
    if (r.conditions && r.conditions.length) x.list = r.conditions; else if (r.scope === "all") { x.list = null; x.scope = "all"; } else if (r.scope && r.scope.indexOf("system:") === 0) { x.list = S.ORDER.filter(function (id) { return S.MODELS[id].system === r.scope.slice(7); }); }
    renderExport();
    return r;
  }
  function saveFile(f) {
    function plain() {
      try { var url = URL.createObjectURL(new Blob([f.body], { type: f.type })), a = document.createElement("a"); a.href = url; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 4000); exStatus("Saved " + f.name + " (" + f.rows.toLocaleString() + " rows)."); }
      catch (e) { exStatus("This view cannot save files. Use Copy CSV instead."); }
    }
    if (ui.dl) { ui.dl.save({ filename: f.name, data: f.body }).then(function () { exStatus("Saved " + f.name + " (" + f.rows.toLocaleString() + " rows)."); }, function (e) { exStatus(e && e.code === "declined" ? "Download cancelled." : (e && e.code === "rate_limited" ? "A download prompt is already open. Try again in a moment." : "This view cannot save files. Use Copy CSV instead.")); }); }
    else if (ui.dl === undefined && window.claude && window.claude.use) exStatus("Downloads are still getting ready. Try again in a moment.");
    else plain();
  }
  function download(fmt) {
    exStatus("Building the file");
    setTimeout(function () { try { saveFile(S.Cohort.exportFile(exSpec(), ui.exp.kind, fmt)); } catch (e) { exStatus("Could not build that file: " + (e && e.message ? e.message : "check the settings") + "."); } }, 30);
  }
  function copyCsv() {
    try {
      var f = S.Cohort.exportFile(exSpec(), ui.exp.kind, "csv");
      navigator.clipboard.writeText(f.body).then(function () { exStatus("Copied " + f.rows.toLocaleString() + " rows as CSV."); }, function () { exStatus("This view blocked the clipboard. Use Download instead."); });
    } catch (e) { exStatus("Could not copy: " + (e && e.message ? e.message : "check the settings") + "."); }
  }

  // ---------- the deep DKA model lives on its own page ----------
  function openDeep() {
    closeAll(); stopRun();
    var box = $("deep"); if (!box.querySelector("iframe")) { var f = document.createElement("iframe"); f.src = "dka.html"; f.title = "Diabetic ketoacidosis: full physiology model"; box.appendChild(f); }
    if (ui.body && ui.body.pause) ui.body.pause(true);
    box.hidden = false; $("deepBack").focus();
  }
  function closeDeep() { var box = $("deep"), f = box.querySelector("iframe"); if (f) box.removeChild(f); box.hidden = true; if (ui.body && ui.body.pause) ui.body.pause(false); }

  // ---------- wiring ----------
  function init() {
    $("modes").addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (b && !b.disabled) setMode(b.getAttribute("data-mode")); });
    $("phyView").addEventListener("click", function (ev) {
      var b = ev.target.closest("#phySeg button"), g = ev.target.closest("button.gauge");
      var dc = ev.target.closest("[data-drug]"), oc = ev.target.closest("[data-organ]");
      if (dc) { ui.drug = dc.getAttribute("data-drug"); render(); return; }
      var wc = ev.target.closest("[data-wear]");
      if (wc) { if (!wc.disabled && ui.lead) { stopRun(); ui.wear = wc.getAttribute("data-wear") === "1"; render(); } return; }
      if (oc) { var od = Drugs.regimen(ui.m).filter(function (x) { return x.id === ui.drug; })[0] || Drugs.regimen(ui.m)[0], ok = od && Drugs.organOf(od), nv = { kidney: ui.v.kidney, liver: ui.v.liver, anemia: ui.v.anemia, low: ui.v.low };
        if (ok) { nv[ok] = +oc.getAttribute("data-organ"); setVariant(nv); buildStatic(); render(); } return; }
      var pv = ev.target.closest("#ptBox .seg button");
      if (pv) { var nv2 = { kidney: ui.v.kidney, liver: ui.v.liver, anemia: ui.v.anemia, low: ui.v.low }; nv2[pv.parentNode.getAttribute("data-var")] = +pv.getAttribute("data-val"); setVariant(nv2); buildStatic(); render(); return; }
      if (b) { ui.phyTab = b.getAttribute("data-phy"); ui.phySel = null; render(); }
      else if (g) { ui.phySel = ui.phySel === g.getAttribute("data-k") ? null : g.getAttribute("data-k"); render(); }
    });
    $("evView").addEventListener("click", function (ev) { var b = ev.target.closest(".evseg button"); if (!b) return; $("evView").dataset.evtab = b.dataset.evtab; renderEv(); });
    $("views").addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (!b) return; ui.view = b.getAttribute("data-view"); press($("views"), "data-view", ui.view); ["body", "phy", "cell", "map", "ev"].forEach(function (k) { $(k + "View").hidden = ui.view !== k; }); $("layers").hidden = true; render(); });
    $("paneTabs").addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (!b) return; app.dataset.pane = b.getAttribute("data-pane"); press($("paneTabs"), "data-pane", app.dataset.pane); render(); });
    $("layersBtn").addEventListener("click", function () { var p = $("layers"); p.hidden = !p.hidden; $("layersBtn").setAttribute("aria-expanded", String(!p.hidden)); });
    $("layers").addEventListener("change", function (ev) { var k = ev.target.getAttribute("data-layer"); if (k && ui.body) ui.body.setLayer(k, ev.target.checked); });
    $("homeBtn").addEventListener("click", function () { if (!ui.body) return; Array.prototype.forEach.call($("regions").children, function (c) { c.setAttribute("aria-pressed", "false"); }); ui.body.select(null, false); ui.body.home(); });
    $("pickBtn").addEventListener("click", openPick);
    $("moreBtn").addEventListener("click", function () { $("menuDlg").showModal(); });
    $("restartBtn").addEventListener("click", restart);
    $("waitBtn").addEventListener("click", function () { doAct("wait"); });
    $("endBtn").addEventListener("click", function () { if (ui.game.over) openDebrief(); else doAct("outcome"); });
    $("runBtn").addEventListener("click", toggleRun);
    $("forkBtn").addEventListener("click", fork); $("pinBtn").addEventListener("click", togglePin);
    $("ptBtn").addEventListener("click", function () { ui.phyTab = "pt"; ui.phySel = null; var vb = document.querySelector('#views [data-view="phy"]'); if (ui.view !== "phy") vb.click(); else render(); });
    $("scrub").addEventListener("input", function () { stopRun(); ui.t = tOf($("scrub").value / 1000); render(); });
    var drag = false, cv = $("chart");
    cv.addEventListener("pointerdown", function (ev) { drag = true; try { cv.setPointerCapture(ev.pointerId); } catch (e) { /* older browsers */ } chartScrub(ev); });
    cv.addEventListener("pointermove", function (ev) { if (drag) chartScrub(ev); });
    cv.addEventListener("pointerup", function () { drag = false; }); cv.addEventListener("pointercancel", function () { drag = false; });
    $("factsBtn").addEventListener("click", function () { openFacts(0); }); $("factsPrev").addEventListener("click", function () { openFacts(ui.factsPage - 1); }); $("factsNext").addEventListener("click", function () { openFacts(ui.factsPage + 1); });
    $("logBtn").addEventListener("click", function () { openLog(); }); $("logPrev").addEventListener("click", function () { openLog(ui.logPage - 1); }); $("logNext").addEventListener("click", function () { openLog(ui.logPage + 1); });
    $("search").addEventListener("input", function () { ui.pick.q = $("search").value; ui.pick.page = 0; renderPick(); });
    $("sysSel").addEventListener("change", function () { ui.pick.sys = $("sysSel").value; ui.pick.page = 0; renderPick(); });
    $("pgPrev").addEventListener("click", function () { ui.pick.page--; renderPick(); }); $("pgNext").addEventListener("click", function () { ui.pick.page++; renderPick(); });
    $("againBtn").addEventListener("click", function () { $("debDlg").close(); restart(); });
    $("nextBtn").addEventListener("click", mystery);
    $("toExplore").addEventListener("click", function () { $("debDlg").close(); setMode("explore"); });
    $("exScope").querySelector('[data-v="all"]').textContent = "All " + S.ORDER.length;
    $("exScope").addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (!b) return; ui.exp.scope = b.getAttribute("data-v"); ui.exp.list = null; renderExport(); });
    $("exKind").addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (!b) return; ui.exp.kind = b.getAttribute("data-v"); renderExport(); });
    ["exCount", "exAge", "exSex", "exCare", "exSeed"].forEach(function (id) { $(id).addEventListener("change", renderExport); });
    var timer = null; $("exPrompt").addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(readPrompt, 350); });
    $("exPrompt").addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); clearTimeout(timer); var r = readPrompt(); download(r.format === "fhir" && ui.exp.kind === "patients" ? "fhir" : "csv"); } });
    $("exCopy").addEventListener("click", copyCsv);
    $("deepBack").addEventListener("click", closeDeep);
    document.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-do],[data-close],[data-fmt]"); if (!b) return;
      if (b.hasAttribute("data-close")) { b.closest("dialog").close(); return; }
      if (b.hasAttribute("data-fmt")) { download(b.getAttribute("data-fmt")); return; }
      var what = b.getAttribute("data-do");
      if (what === "mystery") mystery();
      else if (what === "deep") openDeep();
      else { closeAll(); if (what === "export") { $("expDlg").showModal(); renderExport(); } else if (what === "about") $("aboutDlg").showModal(); }
    });
    Array.prototype.forEach.call(document.querySelectorAll("dialog"), function (d) { d.addEventListener("click", function (ev) { if (ev.target === d) d.close(); }); });
    window.addEventListener("resize", fit);
    window.addEventListener("body3d-ready", attachBody);
    if (window.claude && window.claude.use) window.claude.use("downloads").then(function (d) { ui.dl = d || null; }, function () { ui.dl = null; }); else ui.dl = null;
    // A link restores the case: #condition, and in Explore the scenario, the moment and the view (for example #dka&s=t6&t=20&v=phy.chem).
    var parts = decodeURIComponent((location.hash || "").slice(1)).split("&"), want = parts[0], q = {};
    parts.slice(1).forEach(function (kv) { var i = kv.indexOf("="); if (i > 0) q[kv.slice(0, i)] = kv.slice(i + 1); });
    fit();
    var linked = !!S.MODELS[want] && (q.t != null || q.s != null);
    setCondition(S.MODELS[want] ? want : "pulmonary-embolism", { mode: linked ? "explore" : "play" });
    var pm = S.MODELS[want] && !ui.P.watchOnly ? /^k([0-2])l([0-2])a([01])r([01])$/.exec(String(q.pt || "")) : null;
    if (pm) setVariant({ kidney: +pm[1], liver: +pm[2], anemia: +pm[3], low: +pm[4] });
    if (linked && !ui.P.watchOnly) {
      var sc = scenById(q.s), t = parseFloat(q.t), pin = q.p ? scenById(q.p) : null;
      if (sc) { ui.scen = sc; if (sc.custom) ui.custom = sc; }
      if (pin) ui.pin = pin.custom && ui.custom && pin.id === ui.custom.id ? ui.custom : pin;
      if (isFinite(t)) ui.t = Math.max(ui.P.tMin, Math.min(ui.P.tMax, t));
      if (q.w === "1" && ui.lead) ui.wear = true;
    }
    if (pm || linked) buildStatic();
    if (S.MODELS[want] && q.v) {
      var vv = String(q.v).split("."), vb = document.querySelector('#views [data-view="' + vv[0].replace(/[^a-z]/g, "") + '"]');
      if (vv[1] === "chem" || vv[1] === "drug" || vv[1] === "pt") ui.phyTab = vv[1];
      if (vb) vb.click();
    }
    render();
    attachBody();
    fit();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.SimApp = { ui: ui, setCondition: setCondition, setMode: setMode, render: render };
})();
