/*
 * Patient simulator prototype: page wiring. One screen, nothing scrolls.
 * Licensed under the Apache License, Version 2.0.
 */
(function () {
  "use strict";
  var D = window.DKA, $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fx(v, dp) { return Number(v).toFixed(dp); }
  function clock(t) { var m = Math.round(t * 60), h = Math.floor(m / 60); return h ? h + " h " + (m % 60) + " min" : m + " min"; }
  function stamp(t) { var m = Math.round(t * 60), h = Math.floor(m / 60), mm = m % 60; return h + ":" + (mm < 10 ? "0" : "") + mm; }

  var sim, patientId = "standard", mode = "manage", speed = 0, runSpeed = 5, acc = 0, view = "body", reveal = false, coachOn = true, seriesKey = "BHB";
  var sel = null, selDrawn = "", body = null, fedTo = -1, ended = false, refCache = {}, glFailed = false, seen = {}, logPage = 0, introDone = false;

  var SPEEDS = [{ v: 1, label: "1×" }, { v: 5, label: "5×" }, { v: 20, label: "20×" }];
  var LABS = [
    { k: "G", name: "Glucose", unit: "mg/dL", dp: 0 }, { k: "BHB", name: "Ketones", unit: "mmol/L", dp: 1 },
    { k: "pH", name: "pH", unit: "", dp: 2 }, { k: "HCO3", name: "Bicarbonate", unit: "mmol/L", dp: 1 },
    { k: "K", name: "Potassium", unit: "mmol/L", dp: 1 }, { k: "Na", name: "Sodium", unit: "mmol/L", dp: 0 },
    { k: "AG", name: "Anion gap", unit: "mmol/L", dp: 0 }, { k: "creat", name: "Creatinine", unit: "mg/dL", dp: 1 },
    { k: "lact", name: "Lactate", unit: "mmol/L", dp: 1 }
  ];
  var VITALS = [
    { k: "hr", name: "Heart rate", unit: "/min" }, { k: "sbp", name: "Pressure", unit: "mmHg" }, { k: "rr", name: "Breathing", unit: "/min" },
    { k: "spo2", name: "Oxygen", unit: "%" }, { k: "gcs", name: "Alertness", unit: "/15" }, { k: "urine", name: "Urine", unit: "mL/h" }
  ];
  // The four things the player is steering. Each band is the place to be.
  var GOALS = [
    { k: "BHB", name: "Ketones", target: "below 0.6", lo: 0, hi: 8, band: [0, 0.6] },
    { k: "HCO3", name: "Acid", target: "pH 7.30 or bicarb 18", lo: 4, hi: 26, band: [18, 26] },
    { k: "K", name: "Potassium", target: "keep 4 to 5", lo: 2, hi: 7, band: [4, 5] },
    { k: "G", name: "Glucose", target: "hold 150 to 250", lo: 0, hi: 600, band: [150, 250] }
  ];
  var SERIES = {
    BHB: { name: "Ketones", lo: 0, hi: 8, lines: [[3, "3.0"], [0.6, "0.6"]] }, HCO3: { name: "Bicarbonate", lo: 0, hi: 26, lines: [[18, "18"], [10, "10"]] },
    K: { name: "Potassium", lo: 2, hi: 7, lines: [[5, "5.0"], [3.5, "3.5"]] }, G: { name: "Glucose", lo: 0, hi: 600, lines: [[250, "250"], [70, "70"]] }
  };
  var ORGANS = [["pancreas", "Pancreas"], ["liver", "Liver"], ["kidney_l", "Kidneys"], ["lung_l", "Lungs"], ["heart", "Heart"], ["brain", "Brain"], ["stomach", "Stomach"]];
  var LAYERS = [["skin", "Skin"], ["skeleton", "Skeleton"], ["organs", "Organs"], ["vessels", "Vessels"], ["muscles", "Muscles"]];
  var TESTS = { exam: ["Examine", "3 min"], finger: ["Fingerstick", "glucose · 2 min"], ketone: ["Ketones", "3 min"], vbg: ["Blood gas", "pH, K · 10 min"], bmp: ["Electrolytes", "Na, K · 45 min"], ecg: ["ECG", "5 min"] };

  function grade(k, v) {
    if (k === "G") return v < 70 ? "bad" : v > 300 ? "warn" : v >= 150 && v <= 250 ? "good" : "";
    if (k === "BHB") return v < 0.6 ? "good" : v >= 6 ? "bad" : v >= 3 ? "warn" : "";
    if (k === "pH") return v >= 7.3 ? "good" : v < 7.0 ? "bad" : v <= 7.25 ? "warn" : "";
    if (k === "HCO3") return v >= 18 ? "good" : v < 10 ? "bad" : v < 15 ? "warn" : "";
    if (k === "K") return v < 3.0 || v > 6.0 ? "bad" : v < 3.5 || v > 5.5 ? "warn" : v >= 4 && v <= 5 ? "good" : "";
    if (k === "hr") return v > 140 ? "bad" : v > 120 ? "warn" : "";
    if (k === "sbp") return v < 90 ? "bad" : v < 100 ? "warn" : "";
    if (k === "rr") return v > 32 ? "bad" : v > 24 ? "warn" : "";
    if (k === "spo2") return v < 90 ? "bad" : v < 94 ? "warn" : "";
    if (k === "gcs") return v < 13 ? "bad" : v < 15 ? "warn" : "";
    if (k === "urine") return v < 30 ? "warn" : "";
    return "";
  }

  // ---------- fit: pick a layout, and scale down only when the frame is smaller than the layout needs ----------
  function fit() {
    var app = $("app"), W = window.innerWidth, H = window.innerHeight, lay = W >= 1100 ? "wide" : W >= 640 ? "mid" : "phone";
    var need = { wide: [1100, 640], mid: [640, 700], phone: [360, 760] }[lay];
    var s = Math.min(1, W / need[0], H / need[1]);
    app.dataset.layout = lay;
    app.style.width = (W / s) + "px"; app.style.height = (H / s) + "px"; app.style.transform = s < 1 ? "scale(" + s + ")" : "none";
    if (sim) { selDrawn = ""; render(); }
  }

  // ---------- build the static parts once ----------
  function seg(host, items, attr, onPick) {
    host.textContent = "";
    items.forEach(function (it) {
      var b = el("button", "", it.label); b.type = "button"; b.dataset[attr] = String(it.v);
      if (it.title) b.title = it.title;
      b.addEventListener("click", function () { onPick(it.v); });
      host.appendChild(b);
    });
  }
  function press(host, attr, value) {
    Array.prototype.forEach.call(host.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String(b.dataset[attr] === String(value))); });
  }
  function close(id) { $(id).hidden = true; }

  function build() {
    seg($("patients"), Object.keys(D.PATIENTS).map(function (id) { return { v: id, label: { standard: "Missed insulin", lowk: "Low potassium", eugly: "Normal glucose" }[id], title: D.PATIENTS[id].line }; }), "p", function (v) { patientId = v; start(mode); });
    seg($("speeds"), SPEEDS, "s", function (v) { runSpeed = Number(v); if (speed) speed = runSpeed; render(); });
    Array.prototype.forEach.call($("modes").querySelectorAll("button"), function (b) { b.addEventListener("click", function () { start(b.dataset.mode); }); });
    Array.prototype.forEach.call($("views").querySelectorAll("button"), function (b) { b.addEventListener("click", function () { view = b.dataset.view; render(); }); });
    Array.prototype.forEach.call($("paneTabs").querySelectorAll("button"), function (b) { b.addEventListener("click", function () { $("app").dataset.pane = b.dataset.pane; press($("paneTabs"), "pane", b.dataset.pane); render(); }); });

    GOALS.forEach(function (g) {
      var b = el("button", "goal"); b.type = "button"; b.id = "g-" + g.k;
      var name = el("span", "name"); name.appendChild(el("b", "", g.name)); name.appendChild(el("small", "", g.target)); b.appendChild(name);
      var track = el("span", "track"), band = el("span", "band"), dot = el("span", "dot");
      band.style.left = ((g.band[0] - g.lo) / (g.hi - g.lo) * 100) + "%"; band.style.width = ((g.band[1] - g.band[0]) / (g.hi - g.lo) * 100) + "%";
      track.appendChild(band); track.appendChild(dot); b.appendChild(track);
      var val = el("span", "val"); val.appendChild(el("b", "num", "")); val.appendChild(el("small", "", "")); b.appendChild(val);
      b.addEventListener("click", function () { seriesKey = g.k; pick("lab", g.k); });
      $("goals").appendChild(b);
    });
    VITALS.forEach(function (v) {
      var b = el("button", "vital"); b.type = "button"; b.id = "v-" + v.k;
      b.appendChild(el("small", "", v.name)); b.appendChild(el("b", "num", "")); b.appendChild(el("em", "", v.unit));
      b.addEventListener("click", function () { pick("vital", v.k); });
      $("vitals").appendChild(b);
    });
    ORGANS.forEach(function (o) {
      var b = el("button", "chip"); b.type = "button"; b.dataset.organ = o[0];
      b.appendChild(el("span", "dot")); b.appendChild(document.createTextNode(o[1]));
      b.addEventListener("click", function () { if (view !== "body") view = "body"; pick("organ", o[0]); if (body) body.select(o[0], true); });
      $("organChips").appendChild(b);
    });
    LAYERS.forEach(function (l) {
      var lab = el("label", "switch"), cb = el("input"); cb.type = "checkbox"; cb.id = "layer-" + l[0]; cb.checked = l[0] === "skin" || l[0] === "skeleton" || l[0] === "organs";
      cb.addEventListener("change", function () { if (body) body.setLayer(l[0], cb.checked); });
      lab.appendChild(cb); lab.appendChild(document.createTextNode(l[1])); $("layers").appendChild(lab);
    });
    var lens = el("label", "switch"), lcb = el("input"); lcb.type = "checkbox"; lcb.id = "layer-lens"; lcb.checked = true;
    lcb.addEventListener("change", function () { if (body) body.setLens(lcb.checked); });
    lens.appendChild(lcb); lens.appendChild(document.createTextNode("Highlight this disease")); $("layers").appendChild(lens);
    var coachL = el("label", "switch"), ccb = el("input"); ccb.type = "checkbox"; ccb.id = "coachOn"; ccb.checked = true;
    ccb.addEventListener("change", function () { coachOn = ccb.checked; render(); });
    coachL.appendChild(ccb); coachL.appendChild(document.createTextNode("Coach line")); $("layers").appendChild(coachL);
    var home = el("button", "btn", "Reset view"); home.type = "button"; home.addEventListener("click", function () { if (body) { body.select(null); body.home(); } });
    $("layers").appendChild(home);
    Object.keys(D.PATIENTS).forEach(function (id) {
      var b = el("button", "btn"); b.type = "button"; b.style.whiteSpace = "normal"; b.style.textAlign = "left"; b.style.borderRadius = "12px";
      b.appendChild(el("b", "", D.PATIENTS[id].label + ". ")); b.appendChild(document.createTextNode(D.PATIENTS[id].line));
      b.addEventListener("click", function () { close("patDlg"); patientId = id; start(mode); }); $("ptList").appendChild(b);
    });
    $("patientBtn").addEventListener("click", function () { $("patDlg").hidden = false; });
    $("ptClose").addEventListener("click", function () { close("patDlg"); });
    $("layersBtn").addEventListener("click", function () { var p = $("layers"); p.hidden = !p.hidden; $("layersBtn").setAttribute("aria-expanded", String(!p.hidden)); });

    buildOrders(); buildMap();

    $("reveal").addEventListener("change", function () { reveal = $("reveal").checked; selDrawn = ""; render(); });
    $("takeOver").addEventListener("click", takeOver);
    $("run").addEventListener("click", function () { if (sim.status !== "active") return; speed = speed ? 0 : runSpeed; render(); });
    $("skip60").addEventListener("click", function () { advance(60); });
    $("skipResult").addEventListener("click", function () {
      if (!sim.pending.length) return advance(15);
      var due = Math.min.apply(null, sim.pending.map(function (j) { return j.due; }));
      advance(Math.max(1, Math.ceil((due - sim.t) * 60 - 1e-6)));
    });
    $("restart").addEventListener("click", function () { start(mode); });
    $("handover").addEventListener("click", function () { if (sim.status === "active") { sim.declare(); render(); finish(); } else openDebrief(); });
    $("whyClose").addEventListener("click", function () { sel = null; if (body) body.select(null, false); render(); });
    $("dbAgain").addEventListener("click", function () { close("debrief"); start("manage"); });
    $("dbWatch").addEventListener("click", function () { close("debrief"); start("watch"); });
    $("dbClose").addEventListener("click", function () { close("debrief"); });
    $("dbMore").addEventListener("click", function () { openDebrief(dbPage + 1); });
    $("aboutBtn").addEventListener("click", function () { $("about").hidden = false; $("abClose").focus(); });
    $("abClose").addEventListener("click", function () { close("about"); });
    $("abIntro").addEventListener("click", function () { close("about"); $("intro").hidden = false; $("inPlay").focus(); });
    $("inPlay").addEventListener("click", function () { close("intro"); if (mode !== "manage") start("manage"); });
    $("inDemo").addEventListener("click", function () { close("intro"); start("watch"); });
    $("logBtn").addEventListener("click", function () { openLog(0); });
    $("ticker").addEventListener("click", function () { openLog(0); });
    $("lgClose").addEventListener("click", function () { close("logDlg"); });
    $("lgOlder").addEventListener("click", function () { openLog(logPage + 1); });
    $("lgNewer").addEventListener("click", function () { openLog(logPage - 1); });
    $("scClose").addEventListener("click", function () { close("srcDlg"); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") ["srcDlg", "logDlg", "patDlg", "about", "debrief", "intro"].some(function (id) { if (!$(id).hidden) { close(id); return true; } return false; }); });
    window.addEventListener("resize", fit);
  }

  // ---------- orders: everything visible at once ----------
  var ui = {};
  function group(n, title) { var g = el("div", "grp lockable"), h = el("h3"), l = el("span"); if (n) l.appendChild(el("i", "", n)); l.appendChild(document.createTextNode(title)); h.appendChild(l); var s = el("small", "", ""); h.appendChild(s); g.appendChild(h); g._note = s; g._label = l; return g; }
  function buildOrders() {
    var host = $("orders"), g, row;
    g = group("1", "Assess"); g._note.textContent = "results take time"; var grid = el("div", "tests"); ui.tests = {};
    Object.keys(TESTS).forEach(function (k) {
      var b = el("button", "test"); b.type = "button"; b.title = D.TESTS[k].label; b.appendChild(el("span", "", TESTS[k][0])); var s = el("small", "", TESTS[k][1]); b.appendChild(s);
      b.addEventListener("click", function () { act(k); }); ui.tests[k] = { b: b, s: s }; grid.appendChild(b);
    });
    g.appendChild(grid); host.appendChild(g);

    g = group("2", "Fluids, mL/h"); ui.fluidNote = g._note;
    ui.fluidType = el("div", "seg tight"); ui.fluidType.style.marginLeft = "8px"; seg(ui.fluidType, [{ v: "saline", label: "Saline" }, { v: "balanced", label: "Balanced" }], "v", function (v) { act("fluid", { type: v, rate: sim.rx.fluidRate }); });
    Array.prototype.forEach.call(ui.fluidType.children, function (b) { b.style.padding = "1px 8px"; b.style.fontSize = "11.5px"; });
    g._label.appendChild(ui.fluidType);
    ui.fluidRate = el("div", "seg fill tight"); seg(ui.fluidRate, [0, 0.125, 0.25, 0.5, 1].map(function (r) { return { v: r, label: r ? String(Math.round(r * 1000)) : "Off" }; }), "v", function (v) { act("fluid", { type: sim.rx.fluidType, rate: Number(v) }); });
    g.appendChild(ui.fluidRate); host.appendChild(g);

    g = group("", "Insulin, units/kg/h"); ui.insNote = g._note;
    ui.insSeg = el("div", "seg fill tight"); seg(ui.insSeg, [{ v: 0, label: "Off" }, { v: 0.05, label: "0.05" }, { v: 0.1, label: "0.1" }], "v", function (v) { act("insulin", Number(v)); });
    g.appendChild(ui.insSeg); host.appendChild(g);

    g = group("", "Potassium"); ui.kNote = g._note;
    ui.kSeg = el("div", "seg fill tight"); seg(ui.kSeg, [{ v: "off", label: "Off" }, { v: "30perL", label: "30 a litre", title: "30 mmol in each litre of fluid" }, { v: "10ph", label: "10 an hour", title: "10 mmol an hour" }, { v: "20ph", label: "20 an hour", title: "20 mmol an hour, central line and cardiac monitor" }], "v", function (v) { act("potassium", v); });
    g.appendChild(ui.kSeg); host.appendChild(g);

    g = group("", "Dextrose"); g._note.textContent = "at 125 mL/h";
    ui.dexSeg = el("div", "seg fill tight"); seg(ui.dexSeg, [{ v: 0, label: "Off" }, { v: 5, label: "5%" }, { v: 10, label: "10%" }], "v", function (v) { act("dextrose", Number(v)); });
    g.appendChild(ui.dexSeg); host.appendChild(g);

    g = group("3", "Finish"); g._note.textContent = "once ketones clear"; row = el("div", "rowline");
    ui.basal = el("button", "btn", "Basal insulin under the skin"); ui.basal.type = "button"; ui.basal.style.flex = "1"; ui.basal.addEventListener("click", function () { act("basal"); });
    var bic = el("button", "btn ghost", "Bicarbonate"); bic.type = "button"; bic.title = "Sodium bicarbonate 100 mmol"; bic.addEventListener("click", function () { act("bicarb"); });
    row.appendChild(ui.basal); row.appendChild(bic); g.appendChild(row); host.appendChild(g);
  }
  function act(code, arg) {
    if (mode !== "manage" || sim.status !== "active") return;
    sim.order(code, arg); render();
  }
  function renderOrders() {
    var rx = sim.rx, p = sim.p, now = sim.t;
    Object.keys(ui.tests).forEach(function (k) {
      var job = null; sim.pending.forEach(function (j) { if (j.test === k && (!job || j.due < job.due)) job = j; });
      ui.tests[k].b.classList.toggle("wait", !!job);
      ui.tests[k].s.textContent = job ? "back in " + Math.max(1, Math.ceil((job.due - now) * 60 - 1e-6)) + " min" : TESTS[k][1];
    });
    press(ui.fluidType, "v", rx.fluidType); press(ui.fluidRate, "v", rx.fluidRate);
    ui.fluidNote.textContent = fx(sim.totals.saline + sim.totals.balanced, 1) + " L given";
    press(ui.insSeg, "v", rx.insulin);
    ui.insNote.textContent = rx.insulin ? fx(rx.insulin * p.kg, 1) + " units/h" : "off";
    press(ui.kSeg, "v", rx.kMode);
    ui.kNote.textContent = rx.kMode === "off" ? Math.round(sim.totals.k) + " mmol given" : fx(sim.kRate(), 1) + " mmol/h now";
    press(ui.dexSeg, "v", rx.dex);
    ui.basal.disabled = rx.basalAt != null;
    ui.basal.textContent = rx.basalAt != null ? "Basal given at " + stamp(rx.basalAt) : "Basal insulin under the skin";
    var demo = mode === "watch" && sim.status === "active";
    $("ordersCard").classList.toggle("demo", demo); $("demoBanner").hidden = !demo;
    $("weight").textContent = p.kg + " kg";
  }

  // ---------- mechanism map ----------
  var map = { nodes: {}, edges: [], chips: {} };
  var NS = "http://www.w3.org/2000/svg";
  function sv(tag, attrs, text) { var e = document.createElementNS(NS, tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (text != null) e.textContent = text; return e; }
  function buildMap() {
    var svg = $("map"), ink = "#EEF1F6", quiet = "#8D97A5";
    function cell(x, y, w, h, label, fill) { svg.appendChild(sv("rect", { x: x, y: y, width: w, height: h, rx: 16, fill: fill || "rgba(255,255,255,0.03)", stroke: "rgba(255,255,255,0.14)" })); svg.appendChild(sv("text", { x: x + 12, y: y + 17, "font-size": 10.5, "font-weight": 600, fill: quiet, "letter-spacing": "0.05em" }, label.toUpperCase())); }
    function edge(d, key, color) { var p = sv("path", { d: d, class: "flux", stroke: color || "#f2a33a", "stroke-width": 2 }); svg.appendChild(p); map.edges.push({ p: p, key: key }); }
    function ctrl(d, kind) { var p = sv("path", { d: d, fill: "none", stroke: "#2196F3", "stroke-width": 1.4, "stroke-dasharray": kind === "block" ? "none" : "5 4", "marker-end": "url(#" + (kind === "block" ? "mBlock" : "mGo") + ")" }); svg.appendChild(p); map.edges.push({ p: p, key: "insulin", ctrl: true }); }
    function node(id, x, y, w, h, label, sub) {
      var g = sv("g", { class: "node", tabindex: 0, role: "button", "aria-label": label });
      g.appendChild(sv("rect", { x: x, y: y, width: w, height: h, rx: 8 }));
      g.appendChild(sv("text", { x: x + 9, y: y + (sub ? 17 : h / 2 + 4), "font-size": 12, "font-weight": 600, fill: ink }, label));
      var val = sub ? sv("text", { x: x + 9, y: y + 33, "font-size": 11, fill: quiet }, "") : null; if (val) g.appendChild(val);
      var meter = sv("rect", { x: x + 2, y: y + h - 4, width: 0, height: 2.5, rx: 1.2, fill: "#f2a33a", stroke: "none" }); meter.style.fill = "#f2a33a"; meter.style.stroke = "none"; g.appendChild(meter);
      g.addEventListener("click", function () { pick("node", id); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick("node", id); } });
      svg.appendChild(g); map.nodes[id] = { g: g, val: val, meter: meter, w: w - 4 };
    }
    var defs = sv("defs"); var m1 = sv("marker", { id: "mBlock", viewBox: "0 0 10 10", refX: 5, refY: 5, markerWidth: 9, markerHeight: 9, orient: "auto" }); m1.appendChild(sv("path", { d: "M5 0V10", stroke: "#2196F3", "stroke-width": 2.4, fill: "none" }));
    var m2 = sv("marker", { id: "mGo", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }); m2.appendChild(sv("path", { d: "M0 0L10 5L0 10z", fill: "#2196F3" }));
    defs.appendChild(m1); defs.appendChild(m2); svg.appendChild(defs);

    cell(10, 62, 160, 160, "Fat cell"); cell(186, 62, 320, 228, "Liver cell"); cell(196, 86, 170, 194, "Mitochondrion", "rgba(242,163,58,0.05)");
    cell(522, 62, 188, 106, "Muscle and fat cells"); cell(522, 180, 188, 110, "Kidney"); cell(10, 314, 700, 58, "Blood");

    edge("M90 118V132", "lipolysis"); edge("M90 162V176", "lipolysis"); edge("M158 191H175V122H206", "lipolysis");
    edge("M281 136V148", "keto"); edge("M281 176V188", "keto"); edge("M281 216V228", "keto"); edge("M356 242H380", "keto"); edge("M438 264V302H86V332", "keto");
    edge("M496 130H514V304H500V332", "gout", "#FF6A6A");
    ctrl("M262 40V52H181V147H161", "block"); ctrl("M281 40V105", "block"); ctrl("M438 40V105", "block"); ctrl("M470 23H616V59", "go");

    var bar = sv("g", { class: "node", tabindex: 0, role: "button", "aria-label": "Insulin effect" });
    bar.appendChild(sv("rect", { x: 250, y: 6, width: 220, height: 34, rx: 8 }));
    bar.appendChild(sv("text", { x: 260, y: 21, "font-size": 12, "font-weight": 600, fill: ink }, "Insulin effect"));
    map.insTxt = sv("text", { x: 460, y: 21, "font-size": 12, "font-weight": 600, fill: "#2196F3", "text-anchor": "end" }, ""); bar.appendChild(map.insTxt);
    var track = sv("rect", { x: 260, y: 28, width: 200, height: 5, rx: 2.5 }); track.style.fill = "rgba(255,255,255,0.1)"; track.style.stroke = "none"; bar.appendChild(track);
    map.insBar = sv("rect", { x: 260, y: 28, width: 0, height: 5, rx: 2.5 }); map.insBar.style.fill = "#2196F3"; map.insBar.style.stroke = "none"; bar.appendChild(map.insBar);
    bar.addEventListener("click", function () { pick("node", "insulin"); }); svg.appendChild(bar); map.nodes.insulin = { g: bar };

    node("tg", 22, 88, 136, 30, "Stored fat"); node("hsl", 22, 132, 136, 30, "Lipase (HSL)"); node("ffa", 22, 176, 136, 30, "Free fatty acids");
    node("cpt1", 206, 108, 150, 28, "CPT1 gate"); node("box", 206, 148, 150, 28, "Beta-oxidation"); node("acoa", 206, 188, 150, 28, "Acetyl-CoA"); node("hmg", 206, 228, 150, 28, "HMG-CoA synthase");
    node("gout", 380, 108, 116, 44, "Glucose output", true); node("kb", 380, 220, 116, 44, "Ketones made", true);
    node("glut4", 532, 88, 168, 28, "GLUT4: glucose in"); node("pump", 532, 126, 168, 28, "Pump: potassium in");
    node("spill", 532, 206, 168, 28, "Glucose into urine"); node("water", 532, 246, 168, 28, "Water and salt follow");
    [["BHB", "Ketones"], ["HCO3", "Bicarbonate"], ["pH", "pH"], ["G", "Glucose"], ["K", "Potassium"]].forEach(function (c, i) {
      var x = 22 + i * 138, g = sv("g", { class: "node", tabindex: 0, role: "button", "aria-label": c[1] });
      g.appendChild(sv("rect", { x: x, y: 332, width: 128, height: 30, rx: 8 }));
      g.appendChild(sv("text", { x: x + 9, y: 351, "font-size": 11.5, fill: quiet }, c[1]));
      var v = sv("text", { x: x + 119, y: 352, "font-size": 13.5, "font-weight": 600, fill: ink, "text-anchor": "end" }, ""); g.appendChild(v);
      g.addEventListener("click", function () { pick("lab", c[0]); }); svg.appendChild(g); map.chips[c[0]] = v;
    });
    map.lung = sv("text", { x: 22, y: 394, "font-size": 12, fill: quiet }, ""); svg.appendChild(map.lung);
    map.note = sv("text", { x: 22, y: 394, "font-size": 12, fill: quiet }, ""); svg.appendChild(map.note);
    svg.appendChild(sv("text", { x: 22, y: 416, "font-size": 11, fill: quiet }, "Dotted lines move at the live rate. Blue lines are insulin: a bar blocks, an arrow drives. Click any box."));
  }
  function renderMap(d) {
    var f = d.fx, live = reveal, lip = f.lipolysis, keto = clamp(f.ketoMake / 0.2, 0, 1), gout = clamp(f.glucoseOut / sim.p.prod, 0, 1), ins = clamp(d.I, 0, 1.2);
    var val = { lipolysis: lip, keto: keto, gout: gout, insulin: ins };
    map.edges.forEach(function (e) {
      var v = live ? val[e.key] : 0.25;
      if (e.ctrl) { e.p.style.opacity = live ? String(0.25 + 0.75 * clamp(v, 0, 1)) : "0.4"; return; }
      e.p.setAttribute("stroke-width", String(1 + 5 * v)); e.p.style.opacity = String(0.25 + 0.75 * v);
      e.p.style.setProperty("--dur", (v > 0.02 ? clamp(0.5 / v, 0.4, 6) : 60) + "s");
      e.p.style.animationPlayState = v > 0.02 && live ? "running" : "paused";
    });
    var meters = { hsl: lip, ffa: lip, tg: lip, cpt1: keto, box: keto, acoa: keto, hmg: keto, kb: keto, gout: gout, glut4: clamp(f.uptake / 50, 0, 1), pump: clamp(f.kIn, 0, 1), spill: clamp(f.spill / 45, 0, 1), water: clamp(d.urine / 260, 0, 1) };
    Object.keys(meters).forEach(function (k) { var n = map.nodes[k]; n.meter.setAttribute("width", String(live ? n.w * meters[k] : 0)); });
    map.nodes.gout.val.textContent = live ? (gout > 0.05 ? "running at " + Math.round(gout * 100) + "%" : "switched off") : "";
    map.nodes.kb.val.textContent = live ? (f.ketoMake > 0.005 ? fx(f.ketoMake, 2) + " an hour" : "stopped") : "";
    map.insTxt.textContent = live ? Math.round(clamp(d.I, 0, 2) * 100) + "% of full" : "";
    map.insBar.setAttribute("width", String(live ? 216 * clamp(d.I, 0, 1) : 0));
    Object.keys(map.chips).forEach(function (k) { var L = lab(k), v = shown(k, d); map.chips[k].textContent = v == null ? "no result" : fx(v, L.dp); });
    map.lung.textContent = live ? "Lungs: " + Math.round(d.rr) + " breaths a minute, carbon dioxide down to " + Math.round(d.pCO2) + " mmHg. About " + fx(Math.max(0, d.V), 1) + " L of fluid short." : "";
    map.note.textContent = live ? "" : "Live rates are hidden. Switch on Inside view to run the map.";
    Object.keys(map.nodes).forEach(function (k) { map.nodes[k].g.classList.toggle("on", !!sel && sel.kind === "node" && sel.id === k); });
  }

  // ---------- explanations ----------
  function bars(rows, unit) {
    var max = 0.0001, net = 0; rows.forEach(function (r) { max = Math.max(max, Math.abs(r[1])); net += r[1]; });
    var h = '<div class="bal">';
    rows.forEach(function (r) { var up = r[1] > 0; h += "<span>" + esc(r[0]) + '</span><span class="meter ' + (Math.abs(r[1]) < 1e-4 ? "flat" : up ? "up" : "down") + '"><i style="width:' + Math.round(Math.abs(r[1]) / max * 100) + '%"></i></span><span class="num">' + (up ? "+" : "") + fx(r[1], r[2] == null ? 1 : r[2]) + "</span>"; });
    h += "<span><b>Net</b></span><span></span><span class=\"num\"><b>" + (net > 0 ? "+" : "") + fx(net, rows[0][2] == null ? 1 : rows[0][2]) + " " + unit + "</b></span></div>";
    return h;
  }
  function hidden(what) { return "<p>" + what + " Switch on <b>Inside view</b> to see what is pushing it up and down right now.</p>"; }
  function measured(k) { var kn = sim.known[k], L = lab(k); return kn ? "<b>" + fx(kn.v, L.dp) + " " + L.unit + "</b>, measured " + clock(sim.t - kn.t) + " ago." : "<b>No result yet.</b>"; }

  function whyFor(d) {
    var p = sim.p, rx = sim.rx, f = d.fx, ie1 = Math.min(1, d.I), id = sel.id, o = { title: "", scale: "Patient", html: "", claims: [] };
    var dexG = rx.dex * 1.25 * 3.2 * 60 / p.kg, dil = 22 * rx.fluidRate * d.G / 400;
    var kUp = sim.s.debt > 0 ? 6 * ie1 : 0, kUr = 3 * d.perf * d.K / 4.5, shift = p.sK * (3 * Math.max(0, 7.4 - d.pH) + 0.7 * (1 - ie1));
    var inL = rx.fluidRate + (rx.dex ? 0.125 : 0), outL = (d.urine + 40 + (d.BHB > 3 ? 50 : 0)) / 1000;
    var keto = 2.5 * Math.max(0, d.BHB - 0.5);
    if (sel.kind === "lab") {
      var L = lab(id); o.title = L.name;
      if (id === "G") { o.claims = ["fluid-glucose", "insulin-rate", "dextrose", "hypo", "bx-glucose", "set-rates"];
        o.html = reveal ? "<p><b>" + Math.round(d.G) + " mg/dL</b> right now. Simulated rates, in mg/dL an hour:</p>" + bars([["Released by the liver", f.glucoseOut, 0], ["Dextrose drip", dexG, 0], ["Taken up by cells", -f.uptake, 0], ["Lost in urine", -f.spill, 0], ["Diluted by fluids", -dil, 0]], "an hour") : "<p>" + measured("G") + "</p>" + hidden("Insulin, fluids and dextrose each move glucose."); }
      else if (id === "BHB") { o.claims = ["dx", "severity", "resolution", "bx-ketogenesis", "bx-lipolysis", "set-rates"];
        o.html = reveal ? "<p><b>" + fx(d.BHB, 1) + " mmol/L</b> of beta-hydroxybutyrate. Ketones are the disease. Simulated rates, in mmol/L an hour:</p>" + bars([["Made by the liver", f.ketoMake + (d.V > 6 ? 0.03 : 0), 2], ["Cleared", -f.ketoClear, 2]], "an hour") : "<p>" + measured("BHB") + "</p>" + hidden("Only insulin stops the liver making ketones."); }
      else if (id === "pH" || id === "HCO3") { o.title = "Acid and bicarbonate"; o.claims = ["severity", "resolution", "bicarb", "fluid-type", "bx-buffer"];
        o.html = reveal ? "<p>Bicarbonate would be about 24. What is holding it at <b>" + fx(d.HCO3, 1) + "</b>, in mmol/L:</p>" + bars([["Used up by ketoacids", keto, 1], ["Held down by chloride from saline", d.clEff, 1], ["Lactate", Math.max(0, d.lact - 2), 1]], "below normal") + "<p>The lungs have lowered carbon dioxide to <b>" + Math.round(d.pCO2) + " mmHg</b>, which keeps the pH at <b>" + fx(d.pH, 2) + "</b>.</p>" : "<p>pH: " + measured("pH") + " Bicarbonate: " + measured("HCO3") + "</p>" + hidden("Ketoacids, chloride and lactate each use up bicarbonate."); }
      else if (id === "K") { o.claims = ["k-hold", "k-replace", "k-severe", "bx-potassium", "set-rates"];
        o.html = reveal ? "<p><b>" + fx(d.K, 1) + " mmol/L</b> in the blood, held about <b>" + fx(shift, 1) + "</b> above what the body's stores justify by acid and missing insulin. That support goes as treatment works. Flows, in mmol an hour:</p>" + bars([["Given by vein", sim.kRate(), 1], ["Pumped into cells", -kUp, 1], ["Lost in urine", -kUr, 1]], "mmol an hour") : "<p>" + measured("K") + "</p>" + hidden("The blood level hides a body-wide shortage."); }
      else if (id === "Na") { o.claims = ["set-rates"]; o.html = reveal ? "<p>Measured sodium is <b>" + Math.round(d.Na) + " mmol/L</b>. It reads low because glucose pulls water into the blood. Corrected for glucose it is about <b>" + Math.round(sim.s.NaC) + "</b>, and it will rise on its own as glucose falls.</p>" : "<p>" + measured("Na") + " It reads low while glucose is high, because glucose pulls water into the blood.</p>"; }
      else if (id === "AG") { o.claims = ["resolution", "fluid-type"]; o.html = "<p>" + (reveal ? "<b>" + Math.round(d.AG) + " mmol/L</b>. " : measured("AG") + " ") + "The gap is the unmeasured ketoacids. It closes as they clear, but saline can leave a chloride acidosis behind with a normal gap, so the report says not to use the gap to call the episode over.</p>"; }
      else if (id === "creat") { o.claims = ["fluid-rate", "bx-diuresis"]; o.html = "<p>" + (reveal ? "<b>" + fx(d.creat, 1) + " mg/dL</b>. The kidneys are under-filled: the patient is about <b>" + fx(Math.max(0, d.V), 1) + " L</b> short." : measured("creat") + " It rises when the kidneys are under-filled and falls with fluids.") + "</p>"; }
      else { o.claims = ["fluid-rate"]; o.html = "<p>" + (reveal ? "<b>" + fx(d.lact, 1) + " mmol/L</b>. " : measured("lact") + " ") + "Lactate climbs when tissues are short of blood flow. Here it follows the volume loss.</p>"; }
    } else if (sel.kind === "vital") {
      var names = { hr: "Heart rate", sbp: "Blood pressure", rr: "Breathing", spo2: "Oxygen saturation", gcs: "Alertness", urine: "Urine output" }; o.title = names[id];
      if (id === "hr" || id === "sbp" || id === "urine") { o.claims = ["fluid-rate", "bx-diuresis", "set-rates"];
        o.html = "<p>" + (id === "urine" ? "<b>" + Math.round(d.urine) + " mL an hour</b>. Glucose in the urine drags water out with it, so the patient keeps losing fluid until glucose comes down." : id === "hr" ? "<b>" + Math.round(d.hr) + " a minute</b>. The heart is beating fast to make up for lost volume." : "<b>" + Math.round(d.sbp) + " mmHg</b>. Pressure holds until the volume loss is large, then falls quickly.") + (reveal ? " About <b>" + fx(Math.max(0, d.V), 1) + " L</b> short right now. In litres an hour:" : "") + "</p>" + (reveal ? bars([["Lost in urine, vomit and breath", outL, 2], ["Given by vein", -inL, 2]], "an hour") : ""); }
      else if (id === "rr") { o.claims = ["bx-buffer"]; o.scale = "Organ"; o.html = "<p><b>" + Math.round(d.rr) + " breaths a minute</b>, deep and sighing. The lungs are blowing off carbon dioxide to hold the pH up" + (reveal ? " (now " + Math.round(d.pCO2) + " mmHg)" : "") + ". The rate comes down by itself as bicarbonate recovers.</p>"; }
      else if (id === "gcs") { o.claims = ["severity", "edema", "hypo"]; o.html = "<p><b>" + d.gcs + " out of 15</b>. Drowsiness tracks the acidosis and the volume loss. A sudden drop during treatment should prompt a glucose check first.</p>"; }
      else { o.claims = ["fluid-rate"]; o.html = "<p><b>" + Math.round(d.spo2) + "%</b>. The lungs themselves are healthy here. Saturation only falls if too much fluid is given.</p>"; }
    } else if (sel.kind === "organ") {
      o.scale = "Organ"; var nm = id.replace(/_[lr]$/, "");
      if (nm === "pancreas") { o.title = "Pancreas"; o.claims = ["bx-lipolysis", "bx-glucose"]; o.html = "<p>" + (p.id === "eugly" ? "Insulin is present but too little for the stress of illness, while the SGLT2 inhibitor keeps emptying glucose into the urine. Ketones build with a glucose that looks almost normal." : "The beta cells make no insulin. With none arriving by injection either, every other change on this screen follows.") + "</p><p>Insulin effect right now: <b>" + (reveal ? Math.round(clamp(d.I, 0, 2) * 100) + "% of a full infusion" : rx.insulin ? "infusion running" : "none given") + "</b>.</p>"; }
      else if (nm === "liver") { o.title = "Liver"; o.claims = ["bx-ketogenesis", "bx-cpt1", "bx-glucose"]; o.html = "<p>The liver is the ketone factory. Fatty acids arrive from fat tissue and are turned into ketones in its mitochondria. It is also releasing glucose.</p>" + (reveal ? "<p>Making ketones at <b>" + fx(f.ketoMake, 2) + " mmol/L an hour</b>. Glucose output at <b>" + Math.round(f.glucoseOut / p.prod * 100) + "%</b>.</p>" : ""); }
      else if (nm === "kidney") { o.title = "Kidneys"; o.claims = ["bx-diuresis", "k-replace", "fluid-rate"]; o.html = "<p>Glucose is spilling into the urine and taking water, sodium and potassium with it." + (reveal ? " <b>" + Math.round(d.urine) + " mL an hour</b>, creatinine <b>" + fx(d.creat, 1) + "</b>." : "") + " The kidneys also clear some ketones, which is why fluids alone help a little.</p>"; }
      else if (nm === "lung") { o.title = "Lungs"; o.claims = ["bx-buffer"]; o.html = "<p>Healthy lungs doing the kidneys' job for now. Deep, fast breaths at <b>" + Math.round(d.rr) + " a minute</b> remove carbon dioxide and prop up the pH. Watch them slow as the acid clears.</p>"; }
      else if (nm === "heart") { o.title = "Heart"; o.claims = ["k-hold", "k-severe", "fluid-rate"]; o.html = "<p>Beating at <b>" + Math.round(d.hr) + " a minute</b> to cover the lost volume. The danger to the heart in this disease is potassium: too low once insulin starts, or too high before it." + (reveal ? " Potassium now <b>" + fx(d.K, 1) + "</b>." : "") + "</p>"; }
      else if (nm === "brain" || nm === "cerebellum" || nm === "brainstem") { o.title = "Brain"; o.claims = ["edema", "hypo", "severity"]; o.html = "<p>Alertness <b>" + d.gcs + " out of 15</b>. The brain is affected by acid, by dehydration and, during treatment, by low glucose. Brain swelling is the feared complication in children and is rare in adults.</p>"; }
      else if (nm === "stomach") { o.title = "Stomach"; o.claims = ["bx-gut"]; o.html = "<p>Ketones and acid cause nausea, vomiting and belly pain. This is why the disease is so often taken for a stomach bug, and why the patient could not keep fluids down.</p>"; }
      else { o.title = window.Body3D ? window.Body3D.pretty(id) : id; o.html = "<p>Not directly involved in this case. The structures that matter here are the pancreas, liver, kidneys, lungs, heart, brain and stomach.</p>"; }
    } else if (sel.kind === "node") {
      var N = {
        insulin: ["Insulin", "Molecule", ["bx-lipolysis", "bx-cpt1", "bx-potassium", "insulin-rate"], "One hormone with four jobs on this map: it holds back fat breakdown, closes the gate into the liver's mitochondria, switches off glucose release, and drives glucose and potassium into cells."],
        tg: ["Stored fat", "Cell", ["bx-lipolysis"], "Triglyceride held in fat cells. It is released only when insulin is low."],
        hsl: ["Hormone-sensitive lipase", "Molecule", ["bx-lipolysis"], "The enzyme that breaks stored fat into free fatty acids. Insulin keeps it switched off, and it responds to very small amounts, which is why a modest infusion stops ketone production."],
        ffa: ["Free fatty acids", "Pathway", ["bx-lipolysis"], "Fuel leaving the fat cell for the liver. The more that arrives, the more ketones are made."],
        cpt1: ["CPT1, the gate", "Molecule", ["bx-cpt1"], "Carnitine palmitoyltransferase 1 carries fatty acids into the mitochondrion. Insulin keeps it shut through malonyl-CoA."],
        box: ["Beta-oxidation", "Pathway", ["bx-ketogenesis"], "Fatty acids are cut into two-carbon units, producing acetyl-CoA faster than the cell can burn it."],
        acoa: ["Acetyl-CoA", "Molecule", ["bx-ketogenesis"], "The surplus that cannot enter the citric acid cycle is diverted to ketones."],
        hmg: ["HMG-CoA synthase", "Molecule", ["bx-ketogenesis"], "The committed step of ketone production."],
        kb: ["Ketones made", "Pathway", ["bx-ketogenesis", "bx-buffer", "set-rates"], "Acetoacetate and beta-hydroxybutyrate leave the liver. Each carries a hydrogen ion into the blood."],
        gout: ["Glucose output", "Pathway", ["bx-glucose"], "Glycogen breakdown and new glucose production. Insulin shuts both down."],
        glut4: ["GLUT4", "Molecule", ["bx-glucose"], "The glucose transporter that insulin moves to the surface of muscle and fat cells."],
        pump: ["Sodium-potassium pump", "Molecule", ["bx-potassium", "k-hold"], "Insulin speeds this pump, pulling potassium out of the blood. It is the reason potassium is checked before insulin starts."],
        spill: ["Glucose in the urine", "Organ", ["bx-diuresis", "eugly"], "Above the kidney's limit glucose stays in the urine. An SGLT2 inhibitor lowers that limit, which is how ketoacidosis can occur with a near-normal glucose."],
        water: ["Water and salt loss", "Organ", ["bx-diuresis", "fluid-rate", "k-replace"], "Glucose in the urine holds water, sodium and potassium with it."]
      }[id];
      o.title = N[0]; o.scale = N[1]; o.claims = N[2]; o.html = "<p>" + N[3] + "</p>";
    } else if (sel.kind === "claim") {
      o.title = "The source behind this"; o.scale = "Evidence"; o.claims = [id]; o.html = "<p>" + esc(D.CLAIMS[id].text) + "</p>";
    }
    return o;
  }
  // ---------- reading values ----------
  function lab(k) { for (var i = 0; i < LABS.length; i++) if (LABS[i].k === k) return LABS[i]; return null; }
  function shown(k, d) { if (reveal) return d[k]; var kn = sim.known[k]; return kn ? kn.v : null; }
  function knownSeverity() {
    var k = sim.known; if (!k.BHB || !(k.pH || k.HCO3)) return null;
    return D.severity({ BHB: k.BHB.v, pH: k.pH ? k.pH.v : 7.2, HCO3: k.HCO3 ? k.HCO3.v : 14 });
  }
  function pick(kind, id) { sel = { kind: kind, id: id }; selDrawn = ""; $("layers").hidden = true; render(); }

  // ---------- the coach: the next sensible step, worked out only from what has been measured ----------
  function coach() {
    var k = sim.known, rx = sim.rx, t = sim.t, tr = sim.track, pend = sim.pending.length, G = k.G, K = k.K, B = k.BHB;
    function age(x) { return x ? t - x.t : 99; }
    if (sim.status !== "active") return sim.ending === "declared" ? "Case handed over. Open the debrief." : "The case has ended. Open the debrief to see why.";
    if (mode === "watch") { for (var i = sim.log.length - 1; i >= 0; i--) if (sim.log[i].kind === "order" && !/requested$/.test(sim.log[i].text)) return "Latest order: " + sim.log[i].text + "."; return "The demo is assessing the patient."; }
    var given = sim.totals.saline + sim.totals.balanced;
    if (!Object.keys(k).length && !pend && !rx.fluidRate) return "Order a blood gas, ketones and a fingerstick, and start fluids at 1000 mL/h. Then press Run.";
    if (G && G.v < 70 && age(G) < 1.5 && (rx.insulin > 0.05 || rx.dex < 10)) return "Glucose is " + G.v + ". Halve or stop the insulin, run 10% dextrose, and recheck.";
    if (K && K.v < 3.5 && rx.insulin > 0) return "Potassium is " + fx(K.v, 1) + " with insulin running. Stop the insulin and replace potassium first.";
    if (!rx.fluidRate && given < 0.05) return "He is dry. Start fluids at 1000 mL/h.";
    if (!K) return pend ? "Results are on the way. Press Run or Next result. Hold insulin until the potassium is back." : "You need a potassium before insulin. A blood gas gives one in 10 minutes.";
    if (K.v < 3.5) return rx.kMode === "off" ? "Potassium is " + fx(K.v, 1) + ". Replace it at 10 to 20 mmol an hour and hold insulin until it is above 3.5." : age(K) > 0.9 ? "Potassium is being replaced. Recheck it with a blood gas before starting insulin." : "Potassium is being replaced. Run the clock for an hour, then recheck.";
    var cleared = sim.canResolve();
    if (rx.insulin === 0 && !cleared) return tr.tIvStop != null ? "Ketones have not cleared. Restart the insulin infusion." : "Potassium is " + fx(K.v, 1) + ": safe to start insulin at " + (G && G.v < 250 ? "0.05 units/kg/h, with dextrose." : "0.1 units/kg/h.");
    if (K.v < 5.0 && rx.kMode === "off" && rx.insulin > 0) return "Potassium is " + fx(K.v, 1) + " and will fall on insulin. Add 30 mmol to each litre.";
    if (K.v > 5.5 && rx.kMode !== "off") return "Potassium is " + fx(K.v, 1) + ". Stop the replacement and recheck.";
    if (G && G.v < 250 && rx.insulin > 0 && (rx.dex === 0 || rx.insulin > 0.05) && !cleared) return "Glucose is " + G.v + ". Add dextrose and halve the insulin so ketones can keep clearing.";
    if (G && G.v < 120 && rx.dex === 5 && rx.insulin > 0) return "Glucose is drifting down. Switch to 10% dextrose.";
    if (cleared) {
      if (rx.basalAt == null) return "Ketones are under 0.6 and the acid has cleared. Give basal insulin under the skin.";
      if (rx.insulin > 0) return t - rx.basalAt < 1 ? "Keep the infusion running for an hour after the basal dose, then stop it." : "An hour has passed. Stop the insulin and the dextrose, then press Finish.";
      return "Press Finish to hand over and see the debrief.";
    }
    if (rx.fluidRate >= 1 && tr.tFluids != null && t - tr.tFluids > 2) return "Two hours of fast fluids are in. Step down to 500 mL/h.";
    if (rx.fluidRate === 0.5 && t - tr.tFluids > 4) return "Step the fluids down to 250 mL/h.";
    if (pend) return "Results are on the way. Press Run or Next result.";
    if (age(G) > 2) return "Glucose was last checked " + clock(age(G)) + " ago. Do a fingerstick.";
    if (age(K) > (tr.tInsulin != null && t - tr.tInsulin < 4 ? 2 : 4)) return "Recheck the potassium with a blood gas.";
    if (!B) return "Check the ketones. They are the measure of this disease.";
    if (age(B) > 3) return "Ketones were last checked " + clock(age(B)) + " ago. Recheck them.";
    return speed === 0 ? "Treatment is running. Press Run and recheck as results go stale." : "Treatment is running. Watch the goals move.";
  }

  // ---------- explain ----------
  function showSources(ids) {
    var host = $("scList"); host.textContent = "";
    ids.forEach(function (c) {
      var cl = D.CLAIMS[c]; if (!cl) return; var src = D.SOURCES[cl.src], d = el("div", "claim");
      d.appendChild(el("span", "tier t" + cl.tier, cl.tier === "1" ? "TIER 1" : cl.tier));
      d.appendChild(document.createTextNode(cl.text + " "));
      if (src.url) { var a = el("a", "", "Source"); a.href = src.url; a.target = "_blank"; a.rel = "noopener"; d.appendChild(a); }
      host.appendChild(d);
    });
    $("srcDlg").hidden = false; $("scClose").focus();
  }
  function renderWhy(d) {
    var box = $("explain");
    if (!sel) { box.hidden = true; return; }
    var o = whyFor(d);
    box.hidden = false;
    $("whyTitle").textContent = o.title; $("whyScale").textContent = o.scale;
    $("whyLeft").innerHTML = o.html;
    var key = sel.kind + ":" + sel.id + ":" + reveal;
    if (key === selDrawn) return;
    selDrawn = key;
    var host = $("whyRight"); host.textContent = "";
    o.claims.slice(0, 2).forEach(function (c) {
      var cl = D.CLAIMS[c]; if (!cl) return; var src = D.SOURCES[cl.src], dv = el("div", "claim"), tx = el("span", "clamp3");
      tx.appendChild(el("span", "tier t" + cl.tier, cl.tier === "1" ? "TIER 1" : cl.tier));
      tx.appendChild(document.createTextNode(sel.kind === "claim" ? cl.text : cl.text));
      dv.appendChild(tx); host.appendChild(dv);
    });
    if (o.claims.length) { var more = el("button", "linkish", o.claims.length > 2 ? "All " + o.claims.length + " sources" : "Open sources"); more.type = "button"; more.addEventListener("click", function () { showSources(o.claims); }); host.appendChild(more); }
  }

  // ---------- render ----------
  function renderStage(d) {
    var sev = reveal ? D.severity(d) : knownSeverity(), pill = $("sevPill");
    var txt = { severe: "Severe DKA", moderate: "Moderate DKA", mild: "Mild DKA", clearing: "Clearing", resolved: "Resolved" };
    if (sim.status !== "active" && sim.ending !== "declared") { pill.className = "pill ended"; pill.textContent = "Critical event"; }
    else if (!sev) { pill.className = "pill"; pill.textContent = "Not yet assessed"; }
    else { pill.className = "pill " + sev; pill.textContent = txt[sev]; }
    $("sevPill2").className = pill.className; $("sevPill2").textContent = pill.textContent;
    var say = coachOn || mode === "watch" || sim.status !== "active" ? coach() : "", tag = mode === "watch" ? "Demo" : speed === 0 && sim.status === "active" ? "Next step, clock paused" : "Next step";
    [$("coach"), $("coach2")].forEach(function (c) { c.textContent = ""; if (say) { c.appendChild(el("small", "", tag)); c.appendChild(document.createTextNode(say)); } });
    $("app").dataset.view = view; $("patientBtn").textContent = { standard: "Missed insulin", lowk: "Low potassium", eugly: "Normal glucose" }[patientId];
    $("bodyView").hidden = view !== "body"; $("mapView").hidden = view !== "map"; press($("views"), "view", view);
    $("layersBtn").hidden = view !== "body";
    if (body) {
      var organs = {};
      organs.pancreas = { v: 0.2, color: "calm" };
      organs.liver = reveal && d.fx.ketoMake > 0.004 ? { v: clamp(d.fx.ketoMake / 0.2, 0, 1), color: "keto" } : { v: 0, color: "none" };
      organs.kidney_l = organs.kidney_r = reveal ? { v: clamp(d.urine / 260, 0, 1), color: "water" } : { v: 0, color: "none" };
      organs.lung_l = organs.lung_r = { v: 0, color: "none" };
      organs.heart = d.K < 3.3 || d.K > 5.9 ? { v: 0.8, color: "harm" } : { v: 0, color: "none" };
      organs.brain = organs.cerebellum = organs.brainstem = d.gcs < 15 ? { v: clamp((15 - d.gcs) / 5, 0.2, 1), color: "warn" } : { v: 0, color: "none" };
      organs.stomach = { v: 0, color: "none" };
      body.update({ hr: d.hr, rr: d.rr, depth: clamp((24 - d.HCO3) / 16, 0, 1), organs: organs });
    }
    Array.prototype.forEach.call($("organChips").children, function (ch) {
      var n = ch.dataset.organ; ch.setAttribute("aria-pressed", String(!!sel && sel.kind === "organ" && sel.id.replace(/_[lr]$/, "") === n.replace(/_[lr]$/, "")));
      var col = "#8D97A5";
      if (reveal) { if (n === "liver" && d.fx.ketoMake > 0.02) col = "#f2a33a"; if (n === "kidney_l" && d.urine > 120) col = "#5ac8e6"; }
      if (n === "heart" && (d.K < 3.3 || d.K > 5.9)) col = "#FF6A6A"; if (n === "brain" && d.gcs < 15) col = "#ffb340";
      ch.firstChild.style.background = col;
    });
    if (view === "map") renderMap(d);
  }
  function renderStatus(d) {
    GOALS.forEach(function (g) {
      var b = $("g-" + g.k), kn = sim.known[g.k], v = reveal ? d[g.k] : kn ? kn.v : null, dot = b.querySelector(".dot"), main = b.querySelector(".val b"), sub = b.querySelector(".val small");
      var cls = "goal";
      if (v == null) { cls += " none"; main.textContent = "not measured"; sub.textContent = ""; dot.style.display = "none"; }
      else {
        var L = lab(g.k), txt = fx(v, L.dp), gr = grade(g.k, v);
        if (g.k === "HCO3") { var ph = reveal ? d.pH : sim.known.pH ? sim.known.pH.v : null; txt = (ph == null ? "" : fx(ph, 2) + " · ") + fx(v, 1); if (ph != null && ph >= 7.3) gr = "good"; }
        main.textContent = txt; cls += " " + gr; dot.style.display = ""; dot.style.left = (clamp((v - g.lo) / (g.hi - g.lo), 0, 1) * 100) + "%";
        sub.textContent = reveal ? "live" : clock(sim.t - kn.t) + " ago";
      }
      if (!reveal && kn && seen[g.k] !== kn.t) { if (seen[g.k] !== undefined) { cls += " fresh"; (function (bb) { setTimeout(function () { bb.classList.remove("fresh"); }, 1700); })(b); } seen[g.k] = kn.t; }
      else if (b.classList.contains("fresh")) cls += " fresh";
      b.className = cls; b.setAttribute("aria-pressed", String(!!sel && sel.kind === "lab" && (sel.id === g.k || (g.k === "HCO3" && sel.id === "pH"))));
    });
    $("goalNote").textContent = reveal ? "live values" : "last results";
    var bits = [];
    [["Na", "Sodium"], ["AG", "Gap"], ["creat", "Creatinine"], ["lact", "Lactate"]].forEach(function (x) { var v = shown(x[0], d); if (v != null) bits.push(x[1] + " " + fx(v, lab(x[0]).dp)); });
    $("other").textContent = bits.length ? bits.join(" · ") : "Sodium, gap, creatinine, lactate: not measured";
    VITALS.forEach(function (v) { var b = $("v-" + v.k), val = d[v.k]; b.children[1].textContent = String(Math.round(val)); b.className = "vital " + grade(v.k, val); });
    $("chartTitle").textContent = SERIES[seriesKey].name + " over time";
  }
  function renderFeed() {
    if (fedTo === sim.log.length) return;
    fedTo = sim.log.length;
    var host = $("feed"); host.textContent = "";
    for (var i = sim.log.length - 1; i >= 0 && i >= sim.log.length - 9; i--) {
      var it = sim.log[i], li = el("li", it.kind + " " + (it.sev || "")); li.appendChild(el("time", "num", stamp(it.t))); li.appendChild(el("span", "clamp2", it.text)); host.appendChild(li);
    }
    var last = sim.log[sim.log.length - 1], tk = $("ticker");
    tk.textContent = last ? stamp(last.t) + "  " + last.text : ""; tk.className = "ticker " + (last ? (last.sev || last.kind) : "");
  }
  function drawTrend() {
    if (!sim) return;
    var c = $("trend"), S = SERIES[seriesKey], dpr = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
    var g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    var padL = 30, padR = 6, padT = 6, padB = 16, tMax = Math.max(6, Math.ceil(sim.t + 1)), hi = S.hi;
    var hist = sim.known[seriesKey] ? sim.known[seriesKey].hist : [];
    sim.series.forEach(function (r) { if (reveal && r[seriesKey] > hi) hi = r[seriesKey]; });
    hist.forEach(function (r) { if (r.v > hi) hi = r.v; });
    function X(t) { return padL + (w - padL - padR) * t / tMax; }
    function Y(v) { return padT + (h - padT - padB) * (1 - (clamp(v, S.lo, hi) - S.lo) / (hi - S.lo)); }
    g.font = "10.5px Hanken Grotesk, sans-serif"; g.textBaseline = "middle"; g.lineWidth = 1;
    S.lines.forEach(function (ln) { g.strokeStyle = "rgba(255,255,255,0.10)"; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(padL, Y(ln[0])); g.lineTo(w - padR, Y(ln[0])); g.stroke(); g.setLineDash([]); g.fillStyle = "#8D97A5"; g.textAlign = "right"; g.fillText(ln[1], padL - 5, Y(ln[0])); });
    g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillStyle = "#8D97A5";
    for (var t = 0; t <= tMax; t += tMax > 12 ? 4 : 2) g.fillText(t + " h", clamp(X(t), padL + 8, w - padR - 10), h - 3);
    if (reveal && sim.series.length > 1) {
      g.beginPath(); sim.series.forEach(function (r, i) { var x = X(r.t), y = Y(r[seriesKey]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
      g.strokeStyle = "rgba(33,150,243,0.9)"; g.lineWidth = 1.8; g.stroke();
      var grad = g.createLinearGradient(0, padT, 0, h - padB); grad.addColorStop(0, "rgba(33,150,243,0.22)"); grad.addColorStop(1, "rgba(33,150,243,0)");
      g.lineTo(X(sim.series[sim.series.length - 1].t), h - padB); g.lineTo(X(0), h - padB); g.closePath(); g.fillStyle = grad; g.fill();
    }
    if (hist.length > 1 && !reveal) { g.beginPath(); hist.forEach(function (r, i) { if (i) g.lineTo(X(r.t), Y(r.v)); else g.moveTo(X(r.t), Y(r.v)); }); g.strokeStyle = "rgba(245,245,247,0.35)"; g.lineWidth = 1.2; g.stroke(); }
    hist.forEach(function (r, i) { g.beginPath(); g.arc(X(r.t), Y(r.v), i === hist.length - 1 ? 3.5 : 2.5, 0, Math.PI * 2); g.fillStyle = "#EEF1F6"; g.fill(); });
    if (!hist.length && !reveal) { g.fillStyle = "#8D97A5"; g.textAlign = "center"; g.fillText("No result yet", (padL + w - padR) / 2, h / 2); }
  }
  function render() {
    if (!sim) return;
    var d = sim.view(), active = sim.status === "active";
    $("clock").textContent = clock(sim.t);
    press($("speeds"), "s", runSpeed); press($("modes"), "mode", mode); press($("patients"), "p", patientId);
    $("reveal").checked = reveal;
    var run = $("run"); run.textContent = speed ? "Pause" : "Run"; run.className = "btn " + (speed ? "" : "go"); run.disabled = !active;
    var sk = $("skipResult"); sk.className = "btn " + (active && !speed && sim.pending.length ? "go" : ""); sk.disabled = !active; $("skip60").disabled = !active;
    $("handover").textContent = active ? "Finish" : "Debrief";
    renderStage(d); renderStatus(d); renderOrders(); renderFeed(); renderWhy(d); drawTrend();
  }

  // ---------- running the case ----------
  function start(m) {
    mode = m; sim = D.create(patientId); ended = false; acc = 0; fedTo = -1; selDrawn = ""; sel = null; seen = {}; seriesKey = "BHB";
    reveal = m === "watch"; runSpeed = m === "watch" ? 20 : 5; speed = m === "watch" ? 20 : 0;
    $("patientLine").textContent = ""; $("patientLine").appendChild(el("b", "", sim.p.line)); $("patientLine").appendChild(document.createTextNode(" " + sim.p.story));
    close("debrief"); if (body) body.select(null, false);
    if (m === "watch") D.autopilot(sim);
    else sim.log.push({ t: 0, kind: "event", text: "The patient has just arrived. The clock is paused.", sev: "", claim: "" });
    render();
  }
  function takeOver() {
    mode = "manage"; speed = 0; runSpeed = 5; reveal = false; selDrawn = "";
    sim.log.push({ t: sim.t, kind: "event", text: "You have taken over. The clock is paused.", sev: "", claim: "" });
    render();
  }
  function stepMinutes(n) {
    var before = sim.log.length, stop = false;
    for (var i = 0; i < n && sim.status === "active" && !stop; i++) {
      if (mode === "watch") D.autopilot(sim);
      sim.step(1);
      if (mode === "manage") for (var j = before; j < sim.log.length; j++) { var it = sim.log[j]; if ((it.kind === "event" || it.kind === "flag") && (it.sev === "warn" || it.sev === "bad")) stop = true; }
      before = sim.log.length;
    }
    if (stop) speed = 0;
    if (sim.status !== "active") finish();
  }
  function advance(n) { if (sim.status !== "active") return; stepMinutes(n); render(); }
  function finish() { if (ended) return; ended = true; speed = 0; render(); setTimeout(openDebrief, 500); }
  function reference() {
    if (!refCache[patientId]) { var r = D.create(patientId), n = 0; while (r.status === "active" && n++ < 3000) { D.autopilot(r); r.step(1); } refCache[patientId] = r.debrief(); }
    return refCache[patientId];
  }
  var dbPage = 0;
  function openDebrief(page) {
    var db = sim.debrief(), ref = reference();
    $("dbTitle").textContent = mode === "watch" && sim.ending === "declared" ? "The demo: " + db.headline.toLowerCase() : db.headline;
    $("dbSub").textContent = (db.tResolved != null ? "Ketoacidosis cleared at " + clock(db.tResolved) + ". " : "Ketoacidosis had not cleared. ") + "The reference path clears it at " + clock(ref.tResolved) + " for this patient.";
    var host = $("dbLines"); host.textContent = "";
    var word = { good: "Good", warn: "Tighten", bad: "Harm", info: "Note" }, order = { bad: 0, warn: 1, info: 2, good: 3 };
    // Worst first, and only as many lines as the frame holds: the rest are one press away.
    var all = db.lines.slice().sort(function (a, b) { return order[a.grade] - order[b.grade]; }), per = { wide: 12, mid: 10, phone: 7 }[$("app").dataset.layout] || 10;
    var pages = Math.max(1, Math.ceil(all.length / per)); dbPage = typeof page === "number" ? ((page % pages) + pages) % pages : 0;
    all.slice(dbPage * per, dbPage * per + per).forEach(function (ln) {
      var li = el("li"); li.appendChild(el("span", "grade " + ln.grade, word[ln.grade])); var box = el("div"); box.appendChild(el("b", "clamp2", ln.title));
      var s = el("span", "clamp2", ln.detail + " ");
      if (ln.claim) { var b = el("button", "linkish", "Source"); b.type = "button"; b.addEventListener("click", function () { showSources([ln.claim]); }); s.appendChild(b); }
      box.appendChild(s); li.appendChild(box); host.appendChild(li);
    });
    $("dbMore").hidden = pages < 2; $("dbMore").textContent = "More, page " + (dbPage + 1) + " of " + pages;
    $("debrief").hidden = false; $("dbAgain").focus();
  }
  function openLog(page) {
    var per = 10, pages = Math.max(1, Math.ceil(sim.log.length / per)); logPage = clamp(page, 0, pages - 1);
    var host = $("lgList"); host.textContent = "";
    var endI = sim.log.length - logPage * per;
    for (var i = endI - 1; i >= Math.max(0, endI - per); i--) { var it = sim.log[i], li = el("li", it.kind + " " + (it.sev || "")); li.appendChild(el("time", "num", stamp(it.t))); li.appendChild(el("span", "clamp2", it.text)); host.appendChild(li); }
    $("lgSub").textContent = "Newest first. Page " + (logPage + 1) + " of " + pages + ".";
    $("lgNewer").disabled = logPage === 0; $("lgOlder").disabled = logPage >= pages - 1;
    $("logDlg").hidden = false;
  }

  function attachBody() {
    if (body || !window.Body3D) return;
    body = window.Body3D.create($("gl"), {
      onProgress: function (f) { $("glLoading").textContent = "Loading the body model, " + Math.round(f * 100) + "%"; },
      onReady: function () { $("glLoading").hidden = true; render(); },
      onError: function (msg) { $("glLoading").textContent = msg; glFailed = true; },
      onHover: function (name, ev) {
        var tip = $("tip"); if (!name || !ev) { tip.hidden = true; return; }
        var view0 = $("bodyView"), r = view0.getBoundingClientRect(), s = r.width / view0.offsetWidth || 1;
        tip.hidden = false; tip.textContent = window.Body3D.pretty(name); tip.style.left = ((ev.clientX - r.left) / s) + "px"; tip.style.top = ((ev.clientY - r.top) / s) + "px";
      },
      onSelect: function (name) { if (name) pick("organ", name); }
    });
    if (!body) glFailed = true;
  }

  D.CLAIMS["bx-gut"] = { tier: "T", src: "textbook", text: "Ketosis and acidosis cause nausea, vomiting and abdominal pain, which can mimic a surgical abdomen." };
  build(); fit(); start("manage");
  $("intro").hidden = false;
  if (window.Body3D) attachBody(); else window.addEventListener("body3d-ready", attachBody);
  setInterval(function () {
    if (!sim || sim.status !== "active" || speed === 0) return;
    if (!$("about").hidden || !$("intro").hidden || !$("logDlg").hidden || !$("srcDlg").hidden || !$("patDlg").hidden) return;
    acc += speed * 0.1;
    var n = Math.floor(acc); if (n < 1) return; acc -= n;
    stepMinutes(n); render();
  }, 100);
})();
