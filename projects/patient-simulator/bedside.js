/*
 * Synthetic Patient Simulator: the bedside page.
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 *
 * The case engine (lib-engine.js) is unchanged. This file only decides what is shown and when:
 *   during the case   the patient, four numbers, the last thing you learned, and the places you can touch
 *   after the case    the same patient beside the one nobody treated, and one time control that moves both
 * The future, the harm score and the diagnosis stay hidden until the case has earned them.
 */
(function () {
  "use strict";
  var S = window.SimCore, E = window.LibEngine, Ph = window.Physio, G = window.Signs, R = window.Reason, C = window.Rounds, MIC = window.MICRO || { images: {}, cell: {}, cond: {} };
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, text, fn) { var b = el("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }
  var EXPLORER = /(^|\.)github\.io$|^localhost$|^127\./.test(location.hostname) ? "./chart.html#" : "https://uditpandya.github.io/projects/patient-simulator/chart.html#";
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PLAYABLE = S.ORDER.filter(function (id) { return !E.plan(S.MODELS[id]).watchOnly; });

  var room = null, g = null, m = null, mode = "play", hist = [], log = [], shown = 0, busy = false, run = 0, seed = 0, known = false, failed = false, found = null, test = null, exam = false, book = false, day = 0, kin = "", base = null, other = null, night = null, NIGHT = 5;       // kin: how this person differs from the typical one; other: a rare or long-term encounter, run by clinic.js

  // ---------- the clock: wall time to disease time, from what was done ----------
  function mark() { log.push({ t: g.t, tau: g.tau, sup: Object.assign({}, g.sup) }); }
  function tauAt(t) {
    if (t <= log[0].t) return Math.max(0, log[0].tau - (log[0].t - t));
    var log2 = [log[0]].concat(g.track); for (var i = 1; i < log2.length; i++) if (t <= log2[i].t) { var a = log2[i - 1], b = log2[i]; return b.t > a.t ? a.tau + (b.tau - a.tau) * (t - a.t) / (b.t - a.t) : b.tau; }
    var z = log2[log2.length - 1]; return z.tau + t - z.t;
  }
  function supAt(t) { var s = Ph.NONE; for (var i = 0; i < log.length; i++) if (log[i].t <= t + 1e-9) s = log[i].sup; return s; }
  function vitals(s, sup) {
    var bad = g.plan.bad(s), p = Ph.compute(g.profile, g.patient, s, g.ref, sup, { bad: bad }), dead = !!(s.view && s.view.dead), v = p.arrest ? s.vitals : p;
    return { hr: v.hr || 0, sbp: v.sbp || 0, rr: v.rr || 0, spo2: v.spo2 || 0, temp: s.vitals.temp, raw: { s: s, p: p }, bad: bad, dead: dead, ecg: s.ecg };
  }
  function yours(t) {
    var tau = Math.min(g.plan.tMax, tauAt(t)), v = vitals(m.lab.state(tau, { treatAt: g.tauTreat }), supAt(t)); v.treated = g.tauTreat != null && t >= g.treatAt - 1e-9; return v;
  }
  function theirs(t) { var v = vitals(m.lab.state(Math.min(g.plan.tMax, base ? base.tau(t) : t), { treatAt: null }), Ph.NONE); v.treated = false; return v; }

  // ---------- showing a moment ----------
  var now = { hr: 80, sbp: 120, rr: 16, spo2: 98, dead: false };
  // Against this patient's own recovered values, so a newborn is not judged as an adult.
  function warn(now) { var R = g.ref; return { hr: now.hr > R.hr * 1.35 || now.hr < R.hr * 0.65, sbp: now.sbp < R.sbp * 0.8 || now.sbp > R.sbp * 1.4, rr: now.rr > R.rr * 1.5 || now.rr < R.rr * 0.6, spo2: now.spo2 < 92 }; }
  function show(t) {
    shown = t; now = yours(t); var W = warn(now);
    ["hr", "sbp", "rr", "spo2"].forEach(function (k) { $("v-" + k).textContent = now[k]; $("v-" + k).className = "num" + (W[k] ? " w" : ""); });
    if (room) { room.set(0, now); room.support(now.dead ? {} : supAt(t)); }
    if (mode === "play") $("clock").textContent = E.fmtT(Math.max(0, t - g.plan.t0));
    else {
      var o = theirs(t); if (room) room.set(1, o);
      tags.you.firstChild.textContent = now.dead ? "Died" : pct(now.bad); tags.other.firstChild.textContent = o.dead ? "Died" : pct(o.bad);
      $("tNow").textContent = E.fmtT(t) + " after it began"; $("scrub").value = Math.round(xOf(t) * 1000); $("scrub").setAttribute("aria-valuetext", E.fmtT(t) + ". Your patient " + tags.you.firstChild.textContent + ", untreated " + tags.other.firstChild.textContent);
      $("retry").disabled = t > hist0End() + 1e-9; $("retry").style.opacity = $("retry").disabled ? 0.45 : 1; drawRail(); if (book) window.BedChart.moment(moment());
    }
  }
  function pct(v) { return Math.round(v * 100) + "%"; }
  function say(text, sub, fresh) {
    var p = $("say"); p.textContent = text; p.className = (text.length > 150 ? "long" : "") + (fresh === false ? "" : " new"); if (fresh !== false) { p.style.animation = "none"; void p.offsetWidth; p.style.animation = ""; }
    $("sub").textContent = sub || ""; fit();
  }
  // Let time pass on screen between two moments the engine has already worked out.
  function pass(from, to, ms, map, raw) {
    function put(v) { if (!raw) show(v); }
    var id = ++run; if (still || !ms) { put(map ? map(1) : to); return Promise.resolve(true); }
    return new Promise(function (ok) {
      var t0 = performance.now(); (function f() {
        if (id !== run) return ok(false);
        var k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k); put(map ? map(e) : from + (to - from) * e);
        if (k < 1) requestAnimationFrame(f); else ok(true);
      })();
    });
  }
  function setBusy(b) { busy = b; document.body.classList.toggle("busy", b); }

  // ---------- places to touch ----------
  var pins = {}, tags = {};
  function pin(key, at, text, side, fn) { var b = btn("pin" + (side ? " left" : ""), null, fn); b.appendChild(el("i")); b.appendChild(el("span", null, text)); b._at = at; $("pins").appendChild(b); pins[key] = b; }
  pin("face", "face", "Airway", true, function () { supportCard("face"); });
  pin("chest", "chest", "Examine", false, function () { if (g.did.exam != null) lookOver(); else doAct("exam"); });
  pin("arm", "arm", "Arm", false, function () { supportCard("arm"); });
  pin("scan", "scan", "Scan", true, function () { doAct("key"); });
  [["you", "Your patient"], ["other", "Left untreated"]].forEach(function (x) { var d = el("div", "tag " + x[0]); d.appendChild(el("b", "num")); d.appendChild(el("span", null, x[1])); d.hidden = true; $("pins").appendChild(d); tags[x[0]] = d; });
  // The risk figures stay under the words at the top, never on them.
  function clear(y, x) { var r = document.querySelector(".who").getBoundingClientRect(); return r.width && x < r.right ? Math.max(y, r.bottom + 8) : y; }
  function place() {
    if (document.body.classList.contains("flat")) return;
    wire();
    if (!room || !room.ready()) return;
    var k, p, W = innerWidth, H = innerHeight;
    var put = [];
    for (k in pins) if (!pins[k].hidden) { p = room.at(pins[k]._at); if (p) { var w = pins[k].offsetWidth, left = pins[k].classList.contains("left"); 
      var x = Math.round(left ? Math.max(8, p.x - w) : Math.min(W - w - 8, Math.max(12, p.x))), y = Math.round(Math.max(60, Math.min(H - 60, p.y)) - 22); 
      // Two places can share a spot on a small child or from a low angle. Take the nearest free height, up or down.
      var y0 = y, free = function (v) { return put.every(function (o) { return x >= o.x + o.w || o.x >= x + w || Math.abs(v - o.y) >= 40; }); }; for (var step = 0; step < 200 && !free(y); step += 4) y = free(y0 - step) ? y0 - step : y0 + step;
       put.push({ x: x, y: y, w: w });      // on a small child two places can share a spot
      pins[k].style.transform = "translate(" + x + "px," + y + "px)"; } }
    for (k in tags) if (!tags[k].hidden) { p = room.at(k); if (p) { var tw = tags[k].offsetWidth; tags[k].style.transform = "translate(" + Math.round(Math.max(8, Math.min(W - tw - 8, narrow() ? p.x - tw / 2 : p.x - tw - 22))) + "px," + Math.round(clear(narrow() ? p.y - 66 : p.y - 28, narrow() ? p.x - tw / 2 : p.x - tw - 22)) + "px)"; } }
  }
  function refresh() {
    if (other) { document.body.classList.toggle("exam", exam); other.refresh(); return fit(); }
    var play = mode === "play", c = play && !g.over ? g.coach() : null, want = null;
    if (c) want = c.step === "support" ? (c.key === "o2" || c.key === "vent" ? "face" : "arm") : c.step === "exam" ? "chest" : c.step === "key" ? "scan" : "decide";
    for (var k in pins) { pins[k].hidden = !play || exam || (k === "chest" && g.did.key != null) || (k === "scan" && g.did.key != null); pins[k].classList.toggle("next", k === want); }
    pins.arm.classList.toggle("done", play && g.did.bloods != null);
    $("decide").classList.toggle("go", want === "decide"); if (exam) $("decide").classList.add("go"); $("decide").textContent = exam ? "Stand back" : known ? "Treat" : "Decide"; document.body.classList.toggle("exam", exam);
    pins.chest.classList.toggle("done", play && g.did.exam != null); pins.chest.lastChild.textContent = g.did.exam != null ? "Look again" : "Examine, " + E.fmtT(g.plan.dur.exam);
    pins.scan.lastChild.textContent = (g.did.exam != null || known ? test.name : "Confirming test") + ", " + E.fmtT(g.plan.dur.key);       // the exam is what tells you which test to ask for
    $("play").hidden = !play; $("after").hidden = play; tags.you.hidden = tags.other.hidden = play; document.body.classList.toggle("done", !play); fit();
  }
  // Tell the room how much of the screen the words and controls take, so the patient is framed in what is left.
  function narrow() { return innerWidth <= 820 || innerWidth / innerHeight < 0.95; }
  function fit() {
    if (!room) return;
    var tall = narrow(), foot = document.querySelector(".foot").offsetHeight, who = document.querySelector(".who").getBoundingClientRect().bottom, mon = other ? { top: other.top() } : document.querySelector(".mon").getBoundingClientRect();
    if (exam) return room.insets(tall ? { top: who + 16, bottom: foot + 16, left: innerWidth * 0.29, right: innerWidth * 0.29 } : { top: who + 100, bottom: foot + 110, left: 60, right: 60 });
    room.insets(tall ? { top: who + (mode === "play" ? 10 : 56), bottom: Math.max(foot, mode === "play" ? innerHeight - mon.top : 0) + 8, left: 10, right: 10 } : { top: mode === "play" ? 130 : 84, bottom: mode === "play" ? 60 : foot + 6, left: mode === "play" ? 60 : Math.min(250, innerWidth * 0.19), right: mode === "play" ? 300 : book ? $("book").offsetWidth + 30 : 40 });
  }

  // ---------- doing things ----------
  function perform(kind, arg) { var t0 = g.t, r = g.act(kind, arg); if (r.ok) { hist.push({ kind: kind, arg: arg, from: t0, to: g.t }); mark(); } return r; }
  function hist0End() { return g.treatAt != null ? g.treatAt : g.t; }
  async function doAct(kind) {
    if (busy || g.did[kind] != null) return; closeCard(); setBusy(true);
    var t0 = g.t; perform(kind); var D = m.diff, first = g.t - t0;
    if (kind === "key") { say(test.kind === "ct" || test.kind === "mri" || test.kind === "xray" ? "Looking inside" : test.name === "Bedside check" ? "Looking harder" : "Waiting for the result", test.name + ", " + E.fmtT(first), true); document.body.classList.add("dark"); await Promise.all([room ? room.scan(4200).then(function () { room.go("look", 1500); }) : 0, pass(t0, g.t, 4000)]); }
    else await pass(t0, g.t, 1500);
    setBusy(false);
    if (g.over) return finish();
    if (kind === "exam") { refresh(); return lookOver(first); }
    else if (kind === "key") say(D.sign + ".", D.test);
    else { var f = g.feed.filter(function (x) { return /^Bedside tests: /.test(x.text); }).pop(); say(f ? f.text.replace("Bedside tests: ", "").replace(/; /g, ". ") + "." : "Nothing specific.", "Blood and ECG, " + E.fmtT(first) + " later"); }
    refresh();
  }
  async function doSupport(key, level) {
    if (busy) return; closeCard(); var t0 = g.t, r = perform("support", { key: key, level: level }); if (!r.ok) return;
    setBusy(true); await pass(t0, g.t, g.t > t0 ? 900 : 0); setBusy(false); if (g.over) return finish();
    var def = Ph.SUPPORTS.filter(function (x) { return x.key === key; })[0]; say(def.says[level] + ".", g.t > t0 ? E.fmtT(g.t - t0) + " to set up" : ""); refresh();
  }
  async function doWait() {
    if (busy) return; closeCard(); setBusy(true); var t0 = g.t; perform("wait"); await pass(t0, g.t, 1800); setBusy(false); if (g.over) return finish();
    var f = g.feed[g.feed.length - 1]; say(f ? f.text + (/[.!?]$/.test(f.text) ? "" : ".") : "Nothing changed.", "You waited " + E.fmtT(g.t - t0)); refresh();
  }
  async function doTreat(id) {
    closeCard(); setBusy(true); var t0 = g.t, r = perform("treat", id); await pass(t0, g.t, 1400); setBusy(false);
    if (r.wrong && !g.over) { say("No better. It was not " + S.MODELS[id].label.toLowerCase() + ".", E.fmtT(g.t - t0) + " lost"); return refresh(); }
    finish();
  }

  // ---------- the exam: findings sit on the body where they are ----------
  var calls = [];
  function lookOver(first) {
    if (busy) return; closeCard();
    var later = found.later.length ? "Not now, but the book also lists: " + found.later.join("; ") + "." : "";
    if (!found.found.length) { say(found.rest.join(", ") ? sent(found.rest.join(", ")) : "Nothing to find yet.", later); return refresh(); }
    callouts(found.found); say(found.rest.length ? sent(found.rest.join(", ")) : "This is what you find.", (first ? E.fmtT(first) + " pass. " : "") + later); refresh(); if (room) room.go("exam", 1100);
  }
  function callouts(list) {
    exam = true; var svg = $("wires"), box = $("finds"); svg.textContent = ""; box.textContent = "";
    calls = list.map(function (f, i) {
      var b, s = f.sound; if (s) { b = btn("find", null, function () { hear(b, s); }); b.setAttribute("aria-pressed", "false"); } else b = el("div", "find");
      b.appendChild(el("b", null, f.name)); b.appendChild(el("span", null, f.text)); if (s) b.appendChild(el("em", null, "Listen")); b.style.animationDelay = i * 0.12 + "s"; box.appendChild(b);
      var w = document.createElementNS("http://www.w3.org/2000/svg", "path"), d = document.createElementNS("http://www.w3.org/2000/svg", "circle"); d.setAttribute("r", 4); svg.appendChild(w); svg.appendChild(d); return { f: f, b: b, w: w, d: d };
    });
  }
  function sent(t) { return cap(t) + (/[.!?]$/.test(t) ? "" : "."); }
  function hear(b, s) {
    var on = b.getAttribute("aria-pressed") === "true"; window.Listen.stop(); if (on) return;
    var ok = window.Listen.play(s, now.hr, now.rr, function () { b.setAttribute("aria-pressed", "false"); b.lastChild.textContent = "Listen"; }); if (!ok) return; b.setAttribute("aria-pressed", "true"); b.lastChild.textContent = "Playing, synthetic sound";
  }
  function standBack(quiet) {
    exam = false; window.Listen.stop(); calls = []; $("wires").textContent = ""; $("finds").textContent = ""; if (quiet || other) { document.body.classList.remove("exam"); return; }
    say(sent(found.found.map(function (f) { return f.text; }).join(". ")), found.rest.length ? sent(found.rest.join(", ")) : ""); refresh(); if (room) room.go(g.did.key != null ? "look" : "bed", 900); $("decide").focus({ preventScroll: true });
  }
  // Labels go in the margins and a thin line runs to the place on the body. Pushed apart, never on top of each other.
  function wire() {
    if (!calls.length || document.body.classList.contains("flat")) return; var W = innerWidth, H = innerHeight, tall = narrow(), top = document.querySelector(".who").getBoundingClientRect().bottom + 10, low = document.querySelector(".foot").getBoundingClientRect().top - 8;
    calls.forEach(function (c) { var p = room && room.at("s-" + c.f.site); c.p = p ? { x: p.x, y: p.y } : { x: W / 2, y: (top + low) / 2 }; c.wd = c.b.offsetWidth; c.h = c.b.offsetHeight; });
    var n = calls.length, half = Math.ceil(n / 2), a = [], b = [];
    if (tall) {
      calls.slice().sort(function (x, y) { return x.p.x - y.p.x; }).forEach(function (c, i) { (i < half ? a : b).push(c); });
      [a, b].forEach(function (list, side) {
        list.sort(function (x, y) { return x.p.y - y.p.y; }); var sum = list.reduce(function (s, c) { return s + c.h + 8; }, -8), y = top;
        list.forEach(function (c, i) { var rest = list.slice(i).reduce(function (s, q) { return s + q.h + 8; }, -8); y = Math.max(y, Math.min(c.p.y - c.h / 2, low - rest)); put(c, side ? W - c.wd - 10 : 10, y); line(c, side ? W - c.wd - 12 : c.wd + 12, y + Math.min(22, c.h / 2)); y += c.h + 8; });
      });
    } else {
      calls.slice().sort(function (x, y) { return x.p.x - y.p.x; }).forEach(function (c, i) { (i % 2 ? b : a).push(c); });
      var hi = Math.min.apply(0, calls.map(function (c) { return c.p.y; })), lo = Math.max.apply(0, calls.map(function (c) { return c.p.y; }));
      [a, b].forEach(function (list, side) {
        var x = 28; list.forEach(function (c, i) { var rest = list.slice(i).reduce(function (s, q) { return s + q.wd + 18; }, -18); x = Math.max(x, Math.min(c.p.x - c.wd / 2, W - 28 - rest)); var y = side ? Math.min(low - c.h, lo + 96) : Math.max(top, hi - 84 - c.h); put(c, x, y); line(c, Math.max(x + 14, Math.min(x + c.wd - 14, c.p.x)), side ? y - 3 : y + c.h + 3); x += c.wd + 18; });
      });
    }
    function put(c, x, y) { c.b.style.left = Math.round(x) + "px"; c.b.style.top = Math.round(y) + "px"; }
    function line(c, x, y) { c.w.setAttribute("d", "M" + Math.round(x) + " " + Math.round(y) + "L" + Math.round(c.p.x) + " " + Math.round(c.p.y)); c.d.setAttribute("cx", Math.round(c.p.x)); c.d.setAttribute("cy", Math.round(c.p.y)); }
  }

  // ---------- cards that open where you touched ----------
  var opener = null;
  function openCard(from, title) { var c = $("card"); c.textContent = ""; c.classList.remove("wide"); c.appendChild(el("h2", null, title)); c.setAttribute("aria-label", title); c.hidden = false; opener = from; return c; }
  function settle(c) {
    var r = opener.getBoundingClientRect(), w = c.offsetWidth, h = c.offsetHeight; c.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + 14)) + "px"; c.style.top = Math.max(12, Math.min(innerHeight - h - 12, r.top + (r.top > innerHeight * 0.6 ? -h - 10 : 50))) + "px";
    var b = c.querySelector("button:not(:disabled)"); if (b) b.focus({ preventScroll: true });
  }
  function closeCard() { var c = $("card"); if (c.hidden) return; c.hidden = true; if (opener && c.contains(document.activeElement)) opener.focus({ preventScroll: true }); }
  function supportCard(where) {
    if (busy) return; if (!$("card").hidden && opener === pins[where]) return closeCard();
    var c = openCard(pins[where], where === "face" ? "Airway and breathing" : "Blood and lines");
    if (where === "arm") { var b = btn("pickrow", g.did.bloods != null ? "Blood and ECG done" : "Take blood and an ECG", function () { doAct("bloods"); }); b.disabled = g.did.bloods != null; b.appendChild(el("small", null, E.fmtT(g.plan.dur.bloods))); c.appendChild(b); }
    Ph.SUPPORTS.forEach(function (s) {
      if ((s.key === "o2" || s.key === "vent") !== (where === "face")) return;
      var row = el("div", "row"), seg = el("div", "seg"); row.appendChild(el("span", null, s.label)); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", s.label);
      s.levels.forEach(function (l, i) { var x = btn(null, l, function () { doSupport(s.key, i); }); x.setAttribute("aria-pressed", String(g.sup[s.key] === i)); seg.appendChild(x); }); row.appendChild(seg); c.appendChild(row);
    });
    c.appendChild(el("p", "note", "Starting one takes " + E.fmtT(g.plan.dur.support) + ". It holds the patient. It does not fix the cause.")); settle(c);
  }
  $("decide").addEventListener("click", function () {
    if (busy || other) return; if (exam) return standBack(); if (!$("card").hidden && opener === this) return closeCard();
    var c = openCard(this, known ? "Treat" : "What is wrong?");
    (known ? [m.id] : g.choices).forEach(function (id) { var x = S.MODELS[id], P = E.plan(x), b = btn("pickrow", x.label, function () { doTreat(id); }); b.appendChild(el("small", null, P.watchOnly ? "Watch and repair" : P.short)); b.disabled = g.wrong.indexOf(id) >= 0; c.appendChild(b); });
    c.appendChild(el("p", "note", "Setting up treatment takes " + E.fmtT(g.plan.dur.prep) + (known ? "." : ". A wrong call costs the same.")));
    c.appendChild(btn("pickrow", "Wait and watch", doWait)); settle(c);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (book && $("card").hidden) closeBook(); closeCard(); if (!$("lens").hidden) closeLens(); } });
  $("gl").addEventListener("pointerdown", closeCard);

  // ---------- after: two beds, one clock ----------
  function A() { var P = g.plan; return P.log ? Math.max(P.tMin, P.t0 * 0.35, 1e-3) : P.tMin; }
  function tOf(x) { var a = A(), b = g.plan.tMax; return g.plan.log ? a * Math.pow(b / a, x) : a + (b - a) * x; }
  function xOf(t) { var a = A(), b = g.plan.tMax; t = Math.max(a, Math.min(b, t)); return g.plan.log ? Math.log(t / a) / Math.log(b / a) : (t - a) / (b - a); }
  var curves = null;
  async function finish() {
    var from = shown; if (!g.over) { g.act("outcome"); mark(); } known = true; mode = "after"; if (exam) standBack(true); curves = { you: [], other: [] };
    for (var i = 0; i <= 120; i++) { var t = tOf(i / 120); curves.you.push(yours(t).bad); curves.other.push(theirs(t).bad); }
    var r = g.result(), P = g.plan; document.body.classList.add("dark");
    $("name").textContent = r.died ? (r.treated ? "Treated, but too late" : "The patient died") : { "Fast": "Treated in time", "Some delay": "Treated, with some delay", "Late": "Treated late", "Very late": "Treated very late" }[r.grade] || "Not treated";
    var K0 = knowing(); if (g.blind && !g.kept) {
      g.kept = true; var wr = hist.filter(function (x) { return x.kind === "treat" && x.arg !== m.id; }).map(function (x) { return x.arg; }), done = { id: m.id, ok: !!r.treated && !r.died, sure: Math.round(K0.sure * 100), wrong: wr.length };
      if (hist.length) { C.mine.add(m.id, done); if (!kin) C.commons.record({ id: m.id, ok: !!r.treated, sure: done.sure, wrong: wr, risk: Math.round(Math.max(0, Math.min(1, r.final)) * 100), steps: hist.map(function (x) { return x.kind === "treat" && x.arg !== m.id ? "wrong" : x.kind; }) }); }
      story = { name: null, wrong: wr.length, sure: done.sure, treated: !!r.treated, died: !!r.died, final: pct(r.final), never: pct(r.never), word: m.lab.metric.label.replace(/ without (care|treatment)/i, "").toLowerCase() };
    }
    if (night && g.blind && !g.shift) { g.shift = true; night.list.push({ label: m.label, ok: !!r.treated && !r.died, sure: K0 ? Math.round(K0.sure * 100) : 0, wrong: hist.filter(function (x) { return x.kind === "treat" && x.arg !== m.id; }).length, final: r.final * 100, never: r.never * 100, how: r.died ? "Died" : r.treated ? { "Fast": "In time", "Some delay": "Some delay", "Late": "Late", "Very late": "Very late" }[r.grade] || "Treated" : "Never treated" }); } tellNight();
    if (day && day === C.today() && g.blind && window.Play) window.Play.done("patient-simulator", { score: r.died || !r.treated ? 0 : Math.max(10, Math.round(100 * Math.max(0, r.never - r.final) / Math.max(0.01, r.never)) - 10 * hist.filter(function (x) { return x.kind === "treat" && x.arg !== m.id; }).length), text: (r.treated ? (r.died ? "treated today\u2019s patient too late" : "treated today\u2019s patient") : "never treated today\u2019s patient") + (K0 && r.treated ? ", " + Math.round(K0.sure * 100) + "% sure" : "") });
    if (K0 && r.treated && !r.died && K0.sure < 0.5) $("name").textContent += ", on a guess";
    say("It was " + low(m.label) + ". " + (r.treated ? "You started treatment " + E.fmtT(r.sinceArrival) + " after arrival." : "Treatment never started."), m.lab.metric.label.replace(/ without (care|treatment)/i, "") + ", simulated: " + pct(r.final) + " for your patient, " + pct(r.never) + " untreated.");
    if (room) { room.scan(0, true); room.twin(true); room.go("twin", 2200); } refresh(); show(from);
    var a = xOf(from); await pass(0, 0, 6500, function (k) { return tOf(a + (1 - a) * k); });
  }
  // A result worth sending: how it went, never what it was.
  var story = null;
  $("share").addEventListener("click", function () {
    var b = this, link = location.href.split("#")[0] + "#" + where(), t = (day ? "Patient of the day " + day : "A patient for you") + "\n" + (story ? (story.treated ? (story.died ? "Treated too late, " : "Treated, ") + story.sure + "% sure, " + (story.wrong ? story.wrong + (story.wrong === 1 ? " wrong call" : " wrong calls") : "no wrong calls") : "Not treated") + ". " + cap(story.word) + ": " + story.final + ", against " + story.never + " left alone.\n" : "");
    send(b, t, link);
  });
  function send(b, t, link) {
    link = link || location.href.split("#")[0] + "#" + where();
    function said(x) { b.textContent = x; setTimeout(function () { b.textContent = "Share"; }, 2200); }
    if (navigator.share && matchMedia("(pointer: coarse)").matches) return navigator.share({ text: t, url: link }).catch(function () { /* closed the sheet */ });
    (navigator.clipboard ? navigator.clipboard.writeText(t + link) : Promise.reject()).then(function () { said("Copied"); }, function () { closeCard(); var c = openCard(b, "Copy this"), x = el("textarea"); x.value = t + link; x.rows = 5; x.readOnly = true; x.setAttribute("aria-label", "Your result"); c.appendChild(x); settle(c); x.select(); });
  }
  function low(s) { return /^[A-Z][a-z]/.test(s) && !/^(Addison|Boerhaave|Brugada|Guillain|Wernicke|Kawasaki|Fournier|Ludwig|Rocky|Burkitt|Stevens|Hirschsprung|Reye|Cushing|Wolff|Lyme|Ebola|Legionn|Goodpasture|Budd|Lemierre|Graves)/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; }
  $("scrub").addEventListener("input", function () { run++; show(tOf(this.value / 1000)); });
  function drawRail() {
    var c = $("rail"), w = c.clientWidth, h = c.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !curves) return; if (c.width !== Math.round(w * d)) c.width = Math.round(w * d); if (c.height !== Math.round(h * d)) c.height = Math.round(h * d);
    var x = c.getContext("2d"), st = getComputedStyle(document.body), col = function (n) { return st.getPropertyValue(n).trim(); }, top = 12, base = h - 22; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
    var X = function (k) { return 9 + k * (w - 18); }, Y = function (v) { return base - v * (base - top); };
    function line(a, color, fill) { x.beginPath(); a.forEach(function (v, i) { x[i ? "lineTo" : "moveTo"](X(i / 120), Y(v)); }); x.strokeStyle = color; x.lineWidth = 2.5; x.lineJoin = "round"; x.stroke(); if (fill) { x.lineTo(X(1), base); x.lineTo(X(0), base); x.closePath(); x.globalAlpha = 0.14; x.fillStyle = color; x.fill(); x.globalAlpha = 1; } }
    line(curves.other, col("--bad"), true); line(curves.you, col("--gold"));
    x.strokeStyle = col("--line"); x.lineWidth = 1; x.beginPath(); x.moveTo(X(0), base); x.lineTo(X(1), base); x.stroke();
    x.font = "13px " + col("--sans"); x.fillStyle = col("--muted"); x.textBaseline = "alphabetic"; x.textAlign = "left"; x.fillText(E.fmtT(A()), X(0), h - 4); x.textAlign = "right"; x.fillText(E.fmtT(g.plan.tMax), X(1), h - 4);
    var marks = [[g.plan.t0, "arrived"]]; if (g.treatAt != null) marks.push([g.treatAt, "treated"]); var prev = X(0) + 46; marks.forEach(function (q) { var p = X(xOf(q[0])); x.strokeStyle = col("--gold"); x.beginPath(); x.moveTo(p, base - 5); x.lineTo(p, base + 5); x.stroke(); var tw = x.measureText(q[1]).width, l = Math.max(prev + 8, p - tw / 2); x.textAlign = "left"; x.fillStyle = col("--goldt"); x.fillText(q[1], l, h - 4); prev = l + tw; });
    var n = X(xOf(shown)); x.strokeStyle = col("--fg"); x.lineWidth = 1.5; x.beginPath(); x.moveTo(n, 4); x.lineTo(n, base); x.stroke(); x.beginPath(); x.arc(n, base, 8, 0, 7); x.fillStyle = col("--gold"); x.fill(); x.strokeStyle = col("--bg"); x.lineWidth = 3; x.stroke();
  }
  // ---------- what mattered: play the case again with one step taken out, and see where it ends ----------
  function ending(steps) { var h = E.create(m, S, { mystery: true, seed: g.seed0, patient: g.patient }); steps.forEach(function (x) { h.act(x.kind, x.arg); }); if (!h.over) h.act("outcome"); return h.result(); }
  function ledger() {
    var base = ending(hist), rows = hist.map(function (x, i) {
      var r = ending(hist.filter(function (y, j) { return j !== i; })), right = x.kind === "treat" && E.plan(S.MODELS[x.arg]) && x.arg === m.id, d = base.final - r.final;
      return { x: x, i: i, right: right, d: Math.round(d * 100), time: x.to - x.from };
    }), first = ending([{ kind: "treat", arg: m.id }]);
    return { rows: rows, base: Math.round(base.final * 100), first: Math.round(first.final * 100) };
  }
  // What you knew after each step. Only for a case met blind: going back to one you have solved proves nothing.
  function knowing() {
    if (!g.blind) return null; var b = R.level(g.choices), out = [], codes = {};
    hist.forEach(function (x) {
      var was = b, clues = [];
      if (x.kind === "exam") { var e = R.exam(S.MODELS, b, m.id, found.found.map(function (f) { return f.text; }).join("; ")); b = e.belief; clues = e.clues; }
      else if (x.kind === "bloods") { g.choices.forEach(function (id) { var k = S.MODELS[id], P = E.plan(k); codes[id] = id === m.id ? yours(x.to).ecg : k.lab.state(P.t0, { treatAt: null }).ecg; }); var y = R.ecg(b, m.id, codes); b = y.belief; clues = y.clues; }
      else if (x.kind === "key") b = R.test(b, m.id);
      else if (x.kind === "treat" && x.arg !== m.id && b[x.arg] != null) b = R.rule(b, x.arg);
      out.push({ from: was[m.id], to: b[m.id], spared: R.wrongCalls(was) - R.wrongCalls(b), clues: clues, info: /exam|bloods|key/.test(x.kind) });
    });
    var last = hist.map(function (x) { return x.kind === "treat" && x.arg === m.id; }).indexOf(true);
    return { steps: out, sure: last >= 0 ? out[last].from : b[m.id] };
  }
  function clueLine(c) { var a = c.against.map(function (i) { return low(S.MODELS[i].label); }); return "Best clue: " + c.sign + ". Not listed for " + (a.length > 1 ? a.slice(0, -1).join(", ") + " or " : "") + a[a.length - 1] + "."; }
  function nameOf(x) {
    if (x.kind === "exam") return "Examined"; if (x.kind === "bloods") return "Blood and ECG"; if (x.kind === "key") return test.name; if (x.kind === "wait") return "Waited";
    if (x.kind === "treat") return x.arg === m.id ? "Treated it" : "Treated for " + low(S.MODELS[x.arg].label);
    var d = Ph.SUPPORTS.filter(function (q) { return q.key === x.arg.key; })[0]; return d.label + ", " + d.levels[x.arg.level];
  }
  $("why").addEventListener("click", function () {
    if (!$("card").hidden && opener === this) return closeCard();
    var c = openCard(this, "What mattered"), L = ledger(), K = knowing(); c.classList.add("wide");
    if (K && hist.some(function (x) { return x.kind === "treat" && x.arg === m.id; })) c.appendChild(el("p", "sure", "You treated it " + pct(K.sure) + " sure." + (K.sure < 0.5 ? " That was mostly a guess." : "")));
    if (!L.rows.length) c.appendChild(el("p", "note", "Nothing was done before the end."));
    L.rows.forEach(function (r) {
      var b = btn("pickrow step", null, function () { closeCard(); rewind(r.x.from, r.i); }); b.appendChild(el("b", null, nameOf(r.x)));
      b.appendChild(el("em", r.d > 0 ? "cost" : r.d < 0 ? "gain" : "", r.d > 0 ? "cost " + pts(r.d) : r.d < 0 ? "saved " + pts(-r.d) : "no change")); 
      var k = K && K.steps[r.i];
      if (k && k.info) {                       // a step that teaches is judged on what it taught; its time is shown beside it
        b.children[1].className = k.to - k.from > 0.005 ? "gain" : ""; b.children[1].textContent = k.to - k.from > 0.005 ? pct(k.from) + " to " + pct(k.to) + " sure" : k.from >= 0.95 ? "confirmed it" : "did not split them";
        var bar = el("i", "belief"), was = el("i"), is = el("i"); was.style.width = pct(k.from); is.style.width = pct(k.to); bar.appendChild(is); bar.appendChild(was); b.appendChild(bar);
        if (k.clues[0]) b.appendChild(el("small", null, clueLine(k.clues[0])));
      }
      b.appendChild(el("small", null, (r.time > 0 ? "Took " + E.fmtT(r.time) + (k && k.info && r.d > 0 ? ", which cost " + pts(r.d) + " of risk" : "") + ". " : "") + "Go back to just before this")); c.appendChild(b);
    });
    if (K) { var sp = K.steps.reduce(function (q, k) { return q + (k.info ? k.spared : 0); }, 0); c.appendChild(el("p", "note", "Working blind through the four likely diagnoses means 1.5 wrong treatments on average. " + (sp > 0.05 ? "What you learned spared about " + (Math.round(sp * 10) / 10) + " of them." : "You learned nothing that narrowed it.") + " The simulator charges a wrong treatment only in minutes. A real one can also do harm.")); }
    c.appendChild(el("p", "note", "Risk is found by replaying the case without that one step. How sure you were is worked out from the signs the library lists for each diagnosis, with teaching weights, not measured ones." + (L.first < L.base ? " Treating correctly at the door would have ended at " + L.first + "% instead of " + L.base + "%." : "")));
    if (kin) { var q = pace(); c.appendChild(el("p", "note", C.KIN[kin].why + (q > 1.02 ? " made this illness run about " + Math.round((q - 1) * 100) + "% faster than it does in the typical patient, so the same delay cost more." : " hardly changed the speed of this illness. The difference is in the blood tests, on the chart.") + " How much is a teaching estimate.")); }
    var kins = C.kin(m, G.age(m.lab.patient)).filter(function (k) { return k !== kin; }); if (kin || kins.length) { c.appendChild(el("p", "note", "The same illness in someone else:")); if (kin) c.appendChild(btn("pickrow", "The typical patient", function () { closeCard(); admit(m.id, { known: true }); })); kins.forEach(function (k) { c.appendChild(btn("pickrow", cap(C.KIN[k].name), function () { closeCard(); admit(m.id, { known: true, kin: k }); })); }); }
    c.appendChild(provenance(m.id));
    if (C.commons.here) {
      var others = btn("pickrow", "How did others do?", function () {
        others.disabled = true; C.commons.summary(m.id).then(function (o) { others.replaceWith(el("p", "sure", !o ? "Fewer than ten people have shared this case so far." : o.runs + " shared runs: " + o.right_first + "% got it right first time, " + o.examined + "% examined, " + o.guessed + "% treated on a guess." + (o.usual_wrong && S.MODELS[o.usual_wrong] ? " The usual wrong call was " + low(S.MODELS[o.usual_wrong].label) + "." : ""))); }, function () { others.disabled = false; others.textContent = "Could not reach the record. Try again"; });
      }); c.appendChild(others); c.appendChild(btn("pickrow", "Something looks medically wrong", flagCard));
    }
    settle(c);
  });
  function flagCard() {
    closeCard(); var c = openCard($("why"), "What looks wrong?"); c.classList.add("wide"); c.appendChild(el("p", "note", "About: " + m.label + ". This goes to the person who maintains the simulator."));
    function pick(label, opts) { var l = el("label", "fld", label), s = el("select"); opts.forEach(function (o) { var x = el("option", null, o[1]); x.value = o[0]; s.appendChild(x); }); l.appendChild(s); c.appendChild(l); return s; }
    var about = pick("Part", [["exam", "Exam findings"], ["test", "The test"], ["treatment", "Treatment"], ["timing", "Timing or risk"], ["picture", "The 3D or a picture"], ["other", "Something else"]]), who = pick("You are", [["clinician", "A clinician"], ["student", "A student"], ["other", "Someone else"]]);
    var l = el("label", "fld", "What should it say?"), t = el("textarea"); t.rows = 4; t.maxLength = 600; l.appendChild(t); c.appendChild(l); c.appendChild(el("p", "note", "Please leave out anything about a real patient."));
    var msg = el("p", "note"), go = btn("btn go", "Send", function () { if (t.value.trim().length < 5) { msg.textContent = "Add a few words first."; t.focus(); return; } go.disabled = true; C.commons.flag({ id: m.id, about: about.value, who: who.value, note: t.value.trim() }).then(function () { c.textContent = ""; c.appendChild(el("h2", null, "Thank you")); c.appendChild(el("p", null, "It is on the review list.")); c.appendChild(btn("btn", "Close", closeCard)); }, function () { go.disabled = false; msg.textContent = "It did not go through. Your words are still here."; }); }); msg.setAttribute("role", "status"); c.appendChild(msg); c.appendChild(go); settle(c); t.focus({ preventScroll: true });
  }
  function pts(n) { return n + (n === 1 ? " point" : " points"); }
  // Take over again from a moment: replay what had been done by then, on a fresh copy of the same patient.
  $("retry").addEventListener("click", function () { rewind(shown, 1e9); });
  function rewind(to, upTo) {
    var t = Math.max(g.plan.t0, to), old = hist.slice(0, upTo); run++; start({ mystery: false });
    old.forEach(function (h) { if (h.kind !== "treat" && h.to <= t + 1e-9) perform(h.kind, h.arg); }); if (g.t < t) { g.advance(t); mark(); }
    var seen = g.did.key != null; if (room) { room.twin(false); room.close(); if (seen) room.scan(0); room.go(seen ? "look" : "bed", 1400); } document.body.classList.toggle("dark", seen);
    show(g.t); if (g.over) return finish(); say("You are back at " + E.fmtT(g.t - g.plan.t0) + " after arrival. You know what this is now.", "Try a different next move."); refresh();
  }
  $("next").addEventListener("click", function () { if (!night) return onward(PLAYABLE); if (night.list.length >= NIGHT) return morning(); turn(); });
  // ---------- a night shift: five strangers in a row, scored together ----------
  function turn() { night.go = true; onward(PLAYABLE); night.go = false; tellNight(); }
  function tellNight() { var b = $("night"); b.textContent = night ? "Patient " + Math.min(NIGHT, night.list.length + (mode === "after" ? 0 : 1)) + " of " + NIGHT : "Night shift"; b.setAttribute("aria-pressed", String(!!night)); $("next").textContent = night && night.list.length >= NIGHT ? "End of shift" : "Next patient"; }
  $("night").addEventListener("click", function () {
    if (busy) return; if (!$("card").hidden && opener === this) return closeCard(); var c = openCard(this, night ? "On shift" : "Night shift");
    c.appendChild(el("p", "note", night ? night.list.length + " of " + NIGHT + " patients done. Leaving now loses the score." : "Five patients in a row, and nobody tells you what they have. At the end you see how many you caught in time, how sure you were, and what it cost to be wrong."));
    c.appendChild(btn("btn go", night ? "Leave the shift" : "Start the shift", function () { closeCard(); if (night) { night = null; tellNight(); } else { night = { list: [] }; turn(); } })); settle(c);
  });
  function morning() {
    var L = night.list, avg = function (f) { return Math.round(L.reduce(function (s, x) { return s + f(x); }, 0) / L.length); }, saved = L.filter(function (x) { return x.ok; }).length, wrong = L.reduce(function (s, x) { return s + x.wrong; }, 0), sure = avg(function (x) { return x.sure; }), mine = avg(function (x) { return x.final; }), none = avg(function (x) { return x.never; });
    closeCard(); var c = openCard($("next"), saved + " of " + NIGHT + " treated, and alive"); c.classList.add("shift"); var dl = el("dl", "sum"); [["Harm with you", mine + "%"], ["Left untreated", none + "%"], ["How sure you were", sure + "%"], ["Wrong calls", String(wrong)]].forEach(function (x) { var d = el("div"); d.appendChild(el("dt", null, x[0])); d.appendChild(el("dd", "num", x[1])); dl.appendChild(d); }); c.appendChild(dl);
    var ul = el("ul", "log"); L.forEach(function (x) { var li = el("li"); li.appendChild(el("b", null, x.label)); li.appendChild(el("span", null, x.how + (x.wrong ? ", " + x.wrong + (x.wrong === 1 ? " wrong call" : " wrong calls") : ""))); ul.appendChild(li); }); c.appendChild(ul);
    c.appendChild(el("p", "note", sure < 50 && saved >= 3 ? "Good results on thin evidence. Some of that was luck." : wrong > 2 ? "Each wrong call cost time. An exam or a blood test first often pays for itself." : "Harm is the simulator's average across the five, each on its own measure."));
    var row = el("div", "acts2"); row.appendChild(btn("btn go", "Another shift", function () { closeCard(); night = { list: [] }; turn(); })); row.appendChild(btn("btn", "Share", function () { send(this, "Night shift: " + saved + " of " + NIGHT + " treated and alive, " + sure + "% sure, " + (wrong || "no") + (wrong === 1 ? " wrong call" : " wrong calls") + ".\n", location.href.split("#")[0]); })); row.appendChild(btn("btn", "Done", function () { closeCard(); night = null; tellNight(); })); c.appendChild(row); settle(c);
  }
  function provenance(id) { var x = window.CHECKED && window.CHECKED[id], p = el("p", "note"); if (!x) { p.textContent = "No reference article was matched to this case, and no clinician has reviewed it."; return p; } p.appendChild(document.createTextNode("Held against a reference: ")); var a = el("a", null, "StatPearls, " + x[1].replace(/ \(Archived\)$/, "")); a.href = "https://www.ncbi.nlm.nih.gov/books/n/statpearls/article-" + x[0] + "/"; a.target = "_blank"; a.rel = "noopener"; p.appendChild(a); p.appendChild(document.createTextNode(". A machine check found " + x[2] + "% of this case's clinical words there. No clinician has reviewed it.")); return p; }
  // ---------- the chart: opens beside the beds and moves with the same time line ----------
  function moment() { return { you: yours(shown), other: theirs(shown), label: E.fmtT(shown), warn: warn }; }
  function seat() { if (book) $("book").style.bottom = Math.round(document.querySelector(".foot").offsetHeight + (narrow() ? 0 : 6)) + "px"; }
  function openBook() {
    closeCard(); book = true; run++; document.body.classList.add("charting"); $("book").hidden = false; $("chart").setAttribute("aria-expanded", "true");
    window.BedChart.open($("book"), { m: m, profile: g.profile, patient: g.patient, at: moment, close: closeBook, explorer: EXPLORER + m.id, still: still });
    seat(); fit(); if (room) room.go("twin", 700); drawRail(); $("book").querySelector("header button").focus({ preventScroll: true });
  }
  function closeBook(quiet) { if (!book) return; book = false; window.BedChart.close(); $("book").hidden = true; document.body.classList.remove("charting"); $("chart").setAttribute("aria-expanded", "false"); if (quiet === true) return; fit(); if (room) room.go("twin", 700); drawRail(); $("chart").focus({ preventScroll: true }); }
  $("chart").addEventListener("click", function () { if (book) closeBook(); else openBook(); });

  // ---------- down to the cell ----------
  $("cell").addEventListener("click", function () { closeBook(true);
    if (room) room.go("close", 1300); var box = $("lens"), T = MIC.tissue || {}, k = m.id in T ? T[m.id] : MIC.cell[g.profile.cellKey], a = MIC.images[k], seq = (MIC.cond[m.id] || []).filter(function (e) { return MIC.images[e.k]; }), b = seq.length ? MIC.images[seq[seq.length - 1].k] : null;
    box.textContent = ""; var hd = el("div", "hd"), two = el("div", "two" + (a && b ? "" : " one")); hd.appendChild(el("h2", null, "Under the microscope")); hd.firstChild.style.cssText = "font:500 28px/1.1 var(--serif);margin:0;flex:1"; hd.appendChild(btn("btn", "Back", closeLens)); box.appendChild(hd);
    [a, b].forEach(function (im) { if (!im) return; var f = el("figure"), i = el("img"), c = el("figcaption"), l = el("a", null, im.credit + ", " + im.lic); i.src = im.src; i.alt = im.alt; l.href = im.href; l.target = "_blank"; l.rel = "noopener"; c.appendChild(el("b", null, im.tag)); c.appendChild(el("span", null, im.shows + " ")); c.appendChild(l); f.appendChild(i); f.appendChild(c); two.appendChild(f); });
    box.appendChild(two); box.appendChild(el("p", "note", a && b ? "Real micrographs from other people, for comparison." : a ? "Healthy tissue from another person. There is no lesion image for this condition." : b ? "A real micrograph from another person." : "There is no micrograph for this condition yet."));
    document.body.classList.add("lensing"); setTimeout(function () { box.hidden = false; hd.lastChild.focus({ preventScroll: true }); }, still ? 0 : 900);
  });
  function closeLens() { $("lens").hidden = true; document.body.classList.remove("lensing"); if (room) room.go("twin", 900); $("cell").focus({ preventScroll: true }); }

  // ---------- who is in the bed ----------
  function where() { return other ? other.where() : day ? "day-" + day : C.code(m.id) + (kin ? "-" + kin : ""); }
  // An address can be a day, a coded patient, or (in older links) the condition itself.
  function resolve(h) {
    var d = /^day-(\d{1,5})$/.exec(h); if (d) { var n = +d[1]; return n >= 1 && n <= C.today() ? { id: dayId(n), day: n } : null; }
    if (/^[qv]-[0-9a-z]{5}$/.test(h)) return { id: h };                 // rare and long-term people, found once their list has loaded
    if (/^p-/.test(h)) { var id = PLAYABLE.filter(function (i) { return C.code(i) === h.slice(0, 7); })[0]; return id ? { id: id, kin: h.slice(8) } : null; }
    return PLAYABLE.indexOf(h) >= 0 ? { id: h } : null;
  }
  // A day keeps the patient it was given, however much the library grows after it.
  function dayId(n) { return C.ofDay(C.upTo(S.MODELS, PLAYABLE, n), n); }
  function admitDay(n) { admit(dayId(n), { day: n }); }
  // Whoever comes next: half of those who could be less well to begin with are, which is about one patient in four overall.
  function onward(ids) { var id = C.next(ids, m && m.id), k = C.kin(S.MODELS[id], G.age(S.MODELS[id].lab.patient)); admit(id, { kin: k.length && Math.random() < 0.5 ? k[Math.floor(Math.random() * k.length)] : "" }); }
  function pace() { var a = g.plan.t0, b = g.plan.bench[g.plan.bench.length - 1].treatAt; return b > a && base ? (base.tau(b) - a) / (b - a) : 1; }
  function start(o) { closeBook(true); g = E.create(m, S, { mystery: o.mystery, seed: ++seed, patient: kin ? Ph.vary(Ph.patient(m.lab.patient), C.KIN[kin].v) : undefined }); base = kin ? E.path(m, g.profile, g.patient, g.ref, null) : null; g.seed0 = seed; g.blind = o.mystery; known = !o.mystery; hist = []; log = []; curves = null; mode = "play"; mark(); $("name").textContent = cap(m.lab.patient); $("name").classList.toggle("wordy", m.lab.patient.length > 62); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function child(s) { var y = G.age(s); return y != null && y < 16; }
  function leave() { if (!other) return; if (book) closeBook(true); other.leave(); other = null; document.body.classList.remove("other"); if (room) { room.twin(false); room.close(); } }
  async function admit(id, o) {
    if (night && !night.go) { night = null; tellNight(); }
    if (/^[qv]-/.test(id) || (o && o.kind)) return visit(id, o);
    leave(); run++; closeCard(); $("lens").hidden = true; document.body.classList.remove("lensing"); if ($("ward").open) $("ward").close(); m = S.MODELS[id]; day = (o && o.day) || 0; kin = o && o.kin && C.kin(m, G.age(m.lab.patient)).indexOf(o.kin) >= 0 ? o.kin : ""; found = G.read(m.diff.exam); test = G.tool(m.diff.test); if (exam) standBack(true); start({ mystery: !(o && o.known) }); document.body.classList.remove("dark");
    var kid = child(m.lab.patient) ? "Adult anatomy, scaled to a child." : failed ? "This browser cannot show the 3D room. The case still plays." : "", f = bare(m) ? { text: m.diff.symptoms } : g.feed[g.feed.length - 1]; kid = (day ? "Patient of the day " + day + ". " : kin ? C.KIN[kin].line + ". " : "") + kid; say(f.text + (/[.!?]$/.test(f.text) ? "" : "."), kid); refresh(); show(g.t);
    try { history.replaceState(null, "", "#" + where()); } catch (e) { /* framed */ }
    if (room) { room.tool(test.kind); setBusy(true); var ok = await room.admit(m.sex === "f" || (!m.sex && /\b(woman|girl|female|pregnan|birth)/i.test(m.lab.patient)) ? "f" : "m", E.meshesFor(m.regions), E.meshesFor(m.regions.slice(0, 1)), G.age(m.lab.patient), found.look); if (ok !== false || failed) setBusy(false); if (ok) $("sub").textContent = kid; show(g.t); }
  }
  function bare(x) { return x.lab.patient.length <= 20; }        // the first five models carry only an age; their event text describes the disease, so use the symptoms
  // ---------- rare diseases and long-term illness: the same room, run by clinic.js ----------
  var desk = {
    $: $, el: el, btn: btn, cap: cap, low: low, sent: sent, pct: pct, say: say, still: still, child: child, narrow: narrow, setBusy: setBusy, busy: function () { return busy; }, openCard: openCard, settle: settle, closeCard: closeCard, pin: pin, pins: pins, tags: tags, callouts: function (l) { callouts(l); }, standBack: function () { standBack(true); }, exam: function () { return exam; }, provenance: provenance, refresh: function () { refresh(); },
    room: function () { return room; }, fail: function () { return failed; }, mode: function (x) { mode = x; document.body.classList.toggle("done", x !== "play"); }, setNow: function (v) { now = v; }, admit: function (id, o) { return admit(id, o); }, where: function () { try { history.replaceState(null, "", "#" + where()); } catch (e) { /* framed */ } },
    pass: function (ms, f) { return pass(0, 0, ms, f, true); }, stop: function () { run++; }, alive: function (x) { return other === x; },
    panel: function (title, fill) { closeCard(); book = true; run++; document.body.classList.add("charting"); var b = $("book"), h = el("header"), p = el("div", "pages"); b.textContent = ""; h.appendChild(el("h2", null, title)); h.appendChild(btn("btn", "Close", closeBook)); b.appendChild(h); b.appendChild(p); b.hidden = false; fill(p); seat(); fit(); if (room && mode !== "play") room.go("twin", 700); h.lastChild.focus({ preventScroll: true }); },
    panelOpen: function () { return book; }, closePanel: closeBook, share: function (b, text) { send(b, text); }
  };
  async function visit(id, o) {
    leave(); run++; closeCard(); $("lens").hidden = true; document.body.classList.remove("lensing", "dark"); if ($("ward").open) $("ward").close(); if (exam) standBack(true); closeBook(true); g = null; m = null; curves = null; day = 0; mode = "play"; document.body.classList.remove("done"); for (var k in pins) pins[k].hidden = true; tags.you.hidden = tags.other.hidden = true; document.body.classList.add("other"); $("name").textContent = "A patient is on the way"; say("Looking them up", "", false);
    var me = window.Clinic.make(desk, id, o || {}); other = me; try { await me.enter(); } catch (e) { if (other === me) { say("That patient could not be reached.", "Check your connection, then choose someone from Patients."); setBusy(false); } }
  }

  // ---------- finding someone ----------
  window.Ward.setup({ $: $, el: el, btn: btn, cap: cap, S: S, C: C, G: G, playable: PLAYABLE, bare: bare, admit: admit, admitDay: admitDay, onward: onward, all: PLAYABLE, close: closeCard });

  // ---------- the monitor trace ----------
  var ph = 0, lastF = 0, buf = [], WIDE = 2.6;
  function beat(p, code) {
    function b(c, w, a) { var d = (p - c) / w; return a * Math.exp(-d * d); }
    if (code === "vf") return 0.35 * Math.sin(p * 21) + 0.3 * Math.sin(p * 33 + 1);
    var wide = /vt|wide|chb/.test(code || ""), y = wide ? b(0.4, 0.09, 0.9) - b(0.62, 0.1, 0.45) : b(0.18, 0.035, /af|svt|vt/.test(code || "") ? 0 : 0.12) - b(0.33, 0.012, /q/.test(code || "") ? 0.4 : 0.12) + b(0.36, 0.014, code === "low" ? 0.4 : 1) - b(0.395, 0.014, 0.25);
    if (wide) return y; if (/^ste|hyper/.test(code || "")) y += b(0.5, 0.08, 0.32); if (code === "std") y -= b(0.48, 0.06, 0.18);
    return y + b(0.64, 0.06, /tinv/.test(code || "") ? -0.22 : /peaked|hyper/.test(code || "") ? 0.6 : 0.2);
  }
  // The monitor's beep: one a heartbeat, and lower as oxygen falls, as real ones have done since the 1980s. Off until asked for. It goes quiet when the patient dies.
  var tone = null;
  function blip() {
    if (!tone || !tone.on || mode !== "play" || other || now.dead || !(now.hr > 0) || calls.length) return; var c = tone.ctx, t = c.currentTime, o = c.createOscillator(), v = c.createGain();
    o.frequency.value = 880 * Math.pow(2, (Math.max(60, now.spo2) - 100) / 12); v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.11, t + 0.008); v.gain.setValueAtTime(0.11, t + 0.07); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.13); o.connect(v); v.connect(c.destination); o.start(t); o.stop(t + 0.15);
  }
  $("sound").addEventListener("click", function () {
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; if (!tone) tone = { ctx: new AC(), on: false }; tone.on = !tone.on; if (tone.on && tone.ctx.state === "suspended") tone.ctx.resume();
    this.setAttribute("aria-pressed", String(tone.on)); this.textContent = tone.on ? "Sound on" : "Sound off";
  });
  function trace(t) {
    var c = $("trace"), w = c.clientWidth, h = c.clientHeight; if (!w || document.hidden) return; var dt = Math.min(0.1, (t - lastF) / 1000); lastF = t; for (var i = 0, n = still && buf.length > 200 ? 0 : still ? 300 : Math.max(1, Math.round(dt * 110)), q = still ? WIDE / 300 : dt / n; i < n; i++) { var was = ph; ph += q * now.hr / 60; if (was < 0.36 && ph >= 0.36) blip(); if (ph > 1) ph -= 1; buf.push(now.hr > 0 && !now.dead ? beat(ph, g && (g.did.bloods != null || mode !== "play") ? now.ecg : null) : 0); } while (buf.length > WIDE * 110) buf.shift();
    var d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } var x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.beginPath();
    buf.forEach(function (v, k) { x[k ? "lineTo" : "moveTo"](w - (buf.length - k) / (WIDE * 110) * w, h * 0.72 - v * h * 0.6); }); x.strokeStyle = getComputedStyle(document.body).color; x.lineWidth = 1.6; x.lineJoin = "round"; x.stroke();
  }
  (function loop(t) { requestAnimationFrame(loop); if (g) trace(t || 0); })();

  function boot() {
    room = window.Room3D.create($("gl"), { models: window.BODY_MODELS, fetchModel: window.BODY_FETCH, onFrame: place, onProgress: function (p) { if (!room || !room.ready()) $("sub").textContent = "Bringing the patient in, " + Math.round(p * 100) + "%"; }, onError: function (t) { failed = true; setBusy(false); $("sub").textContent = t; document.body.classList.add("flat"); } });
    var id = (location.hash || "").slice(1); if (S.MODELS[id] && PLAYABLE.indexOf(id) < 0) return location.replace(EXPLORER + id); var to = resolve(id) || { id: dayId(C.today()), day: C.today() }; admit(to.id, to);
  }
  addEventListener("resize", function () { closeCard(); seat(); fit(); wire(); if (other) other.resize(); if (mode !== "play") drawRail(); });
  addEventListener("hashchange", function () { var h = location.hash.slice(1), to = resolve(h); if ((m || other) && to && h !== where()) admit(to.id, to); });
  window.Bedside = { state: function () { return { mode: mode, busy: busy, t: g && g.t, over: g && g.over, id: other ? other.id : m && m.id, exam: exam }; }, other: function () { return other; }, room: function () { return room; } };
  function guide() {
    var P = window.Play; P.mount({ slug: "patient-simulator", name: "Patient simulator", stage: "html", into: ".top", cls: "btn", about: "One made-up patient at a time. Examine, test, decide, then see what would have happened without you. Not medical advice.",
      daily: { ask: "Today\u2019s patient is waiting. What is wrong?", run: function () { if (!(day === C.today() && !hist.length)) admitDay(C.today()); } },
      games: [["Night shift", function () { $("night").click(); }], ["All patients", function () { $("patients").click(); }]],
      tour: [[".who", "Your patient", "Who they are and what they came in with. Nobody tells you what it is."], ["#pins", "Touch to act", "The gold dots examine, take blood, scan or support breathing. Each one costs time."], [".mon", "The monitor", "Four numbers to watch. Turn the sound on and the beep drops as oxygen falls."], ["#decide", "Decide", "Name it and treat it. Then compare with the same patient left alone."], ["#night", "Night shift", "Five strangers in a row, scored together."]],
      keys: [["Drag", "Look around"], ["Scroll", "Move closer"], ["Esc", "Close a card"]] });
  }
  if (window.Play) guide(); else addEventListener("play-ready", guide, { once: true });
  if (window.Room3D) boot(); else addEventListener("room3d-ready", boot);
})();
