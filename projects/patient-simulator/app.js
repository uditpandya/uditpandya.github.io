/*
 * Patient simulator: one screen. Search, one condition on the stage, the library, export and the prediction record in dialogs.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 */
(function () {
  "use strict";
  var S = window.SimCore, A = window.Anatomy;
  var $ = function (id) { return document.getElementById(id); };
  function h(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DEFAULT_ID = "lad";

  // ------------------------------------------------------------ state
  var app = { id: DEFAULT_ID, scenario: null, custom: null, clock: null, pos: 0, playing: false, filter: "all", libQ: "" };
  var LIB = [];

  function model(id) { return S.MODELS[id]; }
  function systemOf(m) { return m.system || "other"; }
  function systemLabel(id) {
    for (var i = 0; i < S.SYSTEMS.length; i++) if (S.SYSTEMS[i].id === id) return S.SYSTEMS[i].label;
    return "Other";
  }
  function blurbOf(m) { return m.blurb || (m.diff && m.diff.sign) || ""; }
  function sentence(s) { s = String(s || "").trim(); return s && !/[.!?]$/.test(s) ? s + "." : s; }
  // The library in body-system order, the way it is browsed.
  function buildLibrary() {
    LIB = [];
    S.SYSTEMS.forEach(function (sys) {
      S.ORDER.forEach(function (id) { if (systemOf(model(id)) === sys.id) LIB.push(id); });
    });
    S.ORDER.forEach(function (id) { if (LIB.indexOf(id) < 0) LIB.push(id); });
  }
  function filtered() {
    return app.filter === "all" ? LIB.slice() : LIB.filter(function (id) { return systemOf(model(id)) === app.filter; });
  }

  // ------------------------------------------------------------ scenarios
  function scenarioList() {
    var list = model(app.id).lab.scenarios.slice();
    if (app.custom) list.push(app.custom);
    return list;
  }
  function currentScenario() {
    var list = scenarioList();
    for (var i = 0; i < list.length; i++) if (list[i].id === app.scenario) return list[i];
    var def = model(app.id).lab.defaultScenario;
    for (var j = 0; j < list.length; j++) if (list[j].id === def) return list[j];
    return list[0];
  }
  // A treatment time from the search box becomes one of the model's scenarios, or a custom one.
  function scenarioForTime(m, hours) {
    var lab = m.lab, def = lab.scenarios.filter(function (s) { return s.id === lab.defaultScenario; })[0] || lab.scenarios[0];
    if (hours === null) {
      var nulls = lab.scenarios.filter(function (s) { return s.treatAt == null; });
      var same = nulls.filter(function (s) { return s.variant === def.variant; });
      return { scenario: (same[0] || nulls[0] || def).id, custom: null };
    }
    for (var i = 0; i < lab.scenarios.length; i++) {
      var s = lab.scenarios[i];
      if (s.treatAt != null && Math.abs(s.treatAt - hours) <= Math.max(0.05, hours * 0.02)) return { scenario: s.id, custom: null };
    }
    var head = def.label.indexOf(" at ") > -1 ? def.label.split(" at ")[0] : "Treated";
    return { scenario: "custom", custom: { id: "custom", label: head + " at " + S.formatTime(hours), treatAt: hours, variant: def.variant } };
  }
  function ghostFor(m, sc) {
    if (sc.treatAt == null) return null;
    return m.lab.scenarios.filter(function (s) { return s.treatAt == null && s.variant === sc.variant; })[0] || null;
  }

  // ------------------------------------------------------------ anatomy
  var ui = {};
  var use3d = true;
  try { if (window.localStorage && localStorage.getItem("sim-view") === "flat") use3d = false; } catch (e) { /* storage blocked */ }
  var failed3d = {};
  function has3d(m) { return !!(m && !failed3d[m.id] && window.SimAnatomy3D && window.SimAnatomy3D.supports(m)); }
  function makeAnat() {
    var m = model(app.id), fig = $("fig");
    if (ui.anat && ui.anat.dispose) ui.anat.dispose();
    fig.innerHTML = "";
    ui.anat = null;
    if (use3d && has3d(m)) {
      try { ui.anat = window.SimAnatomy3D.build(fig, m); } catch (e) { ui.anat = null; }
    }
    fig.classList.toggle("is-3d", !!ui.anat);
    fig.classList.toggle("is-flat", !ui.anat);
    if (!ui.anat) { fig.innerHTML = ""; ui.anat = A.build(fig, m); }
  }
  function syncViewBtn() {
    var b = $("view3d");
    b.hidden = !has3d(model(app.id)) && use3d;
    b.textContent = use3d ? "Flat diagram" : "3D anatomy";
  }

  // ------------------------------------------------------------ the stage
  function colHead(el, title, sub) {
    el.innerHTML = "";
    var hd = h("div", "col-head");
    hd.appendChild(h("h3", null, title));
    el.appendChild(hd);
    if (sub) el.appendChild(h("p", "col-sub", sub));
  }
  function factList(rows) {
    var dl = h("dl", "facts");
    rows.forEach(function (r) {
      if (!r[1]) return;
      dl.appendChild(h("dt", null, r[0]));
      dl.appendChild(h("dd", null, r[1]));
    });
    return dl;
  }
  function navList() {
    var list = filtered();
    return list.indexOf(app.id) >= 0 ? list : LIB;
  }
  function syncNav() {
    var list = navList(), k = list.indexOf(app.id);
    var prev = list[(k - 1 + list.length) % list.length], next = list[(k + 1) % list.length];
    $("condPos").textContent = (k + 1) + " of " + list.length;
    $("prevCond").setAttribute("aria-label", "Previous condition: " + model(prev).label);
    $("nextCond").setAttribute("aria-label", "Next condition: " + model(next).label);
    $("prevCond").dataset.id = prev; $("nextCond").dataset.id = next;
  }
  function buildStage() {
    var m = model(app.id), lab = m.lab, sc = currentScenario();
    $("condSys").textContent = systemLabel(systemOf(m));
    $("condTitle").textContent = m.label;
    $("condBlurb").textContent = sentence(blurbOf(m));
    document.title = m.label + " · Synthetic patient simulator · Udit Pandya";

    syncNav();

    var sel = $("scenario");
    sel.innerHTML = "";
    scenarioList().forEach(function (s) {
      var o = h("option", null, s.label);
      o.value = s.id; if (s.id === sc.id) o.selected = true;
      sel.appendChild(o);
    });
    $("patient").textContent = lab.patient ? "Patient: " + lab.patient : "";

    makeAnat();
    syncViewBtn();
    var ecg = !!(m.hasEcg || lab.anatomy === "heart");
    $("ecgBox").hidden = !ecg;
    ui.ecg = null;
    if (ecg) {
      ui.ecg = A.buildEcg($("ecg"));
      var es = $("ecg").querySelector("svg");
      if (es) es.setAttribute("preserveAspectRatio", "none");
    }
    buildDetails();
    drawMarks();
    markCurrentRow();
    syncPredBtns();
  }
  function buildDetails() {
    var m = model(app.id), lab = m.lab, sc = currentScenario(), d = m.diff || {};
    var time = $("time");
    colHead(time, "Hour by hour", sc.label);
    ui.events = h("ol", "events");
    time.appendChild(ui.events);
    ui.eventList = lab.events(sc).slice().sort(function (a, b) { return a.t - b.t; });
    ui.eventEls = ui.eventList.map(function (e) {
      var li = h("li", "ev ev-" + e.kind);
      li.appendChild(h("span", "ev-t", S.formatTime(e.t)));
      li.appendChild(h("span", "ev-x", e.text));
      ui.events.appendChild(li);
      return li;
    });

    var trend = $("trend");
    colHead(trend, lab.metric.label, sc.label);
    var chartHost = h("div", "chart-host");
    trend.appendChild(chartHost);
    var ghost = ghostFor(m, sc);
    ui.chart = A.buildChart(chartHost, m, sc, app.clock, ghost);
    if (ghost) trend.appendChild(h("p", "col-note", "Dashed line: the same patient never treated."));

    var cause = $("cause");
    colHead(cause, "What moves together, and why", "Steps light up as the disease reaches them.");
    var gHost = h("div", "graph-host");
    cause.appendChild(gHost);
    ui.graph = A.buildGraph(gHost, m);
    ui.why = h("ul", "why");
    cause.appendChild(ui.why);

    var facts = $("facts");
    colHead(facts, "Key facts", "How to recognize it, and how fast it moves.");
    var rows = [
      ["Typical patient", lab.patient],
      ["Where", m.region],
      ["How it happens", m.mechanism],
      ["Treatment in this run", sc.treatAt != null ? sentence((lab.treatment || d.treatment) + ", starting at " + S.formatTime(sc.treatAt)) : "None. This run shows the untreated course."]
    ].concat(S.FIELD_ORDER.map(function (f) { return [f[1], d[f[0]]]; }));
    rows.push(["Often mistaken for", d.mimics]);
    facts.appendChild(factList(rows));
  }

  function drawMarks() {
    var wrap = $("marks");
    wrap.innerHTML = "";
    ui.eventList.forEach(function (e) {
      var pos = app.clock.toPos(e.t);
      if (!(pos >= 0 && pos <= 1)) return;
      var mk = h("span", "mark mark-" + e.kind);
      mk.style.left = (pos * 100).toFixed(2) + "%";
      mk.title = S.formatTime(e.t) + ": " + e.text;
      wrap.appendChild(mk);
    });
  }

  function chip(list, label, value, cls) {
    var li = h("li", "rd" + (cls ? " " + cls : ""));
    var m = /^(-?[\d.]+)\s*(.*)$/.exec(String(value));
    var v = h("span", "rd-v");
    if (m) { v.appendChild(document.createTextNode(m[1])); if (m[2]) v.appendChild(h("span", "rd-u", m[2])); }
    else v.textContent = value;
    li.appendChild(v);
    li.appendChild(h("span", "rd-k", label));
    list.appendChild(li);
  }

  function render() {
    var m = model(app.id), sc = currentScenario();
    var t = app.clock.toTime(app.pos);
    $("clockTime").textContent = S.formatTime(t);
    $("clock").value = Math.round(app.pos * 1000);
    $("clock").style.setProperty("--pos", (app.pos * 100).toFixed(2) + "%");
    $("clock").setAttribute("aria-valuetext", S.formatTime(t) + " after onset");
    $("clockMin").textContent = S.formatTime(app.clock.toTime(0));
    $("clockMax").textContent = S.formatTime(app.clock.toTime(1));
    $("clockScale").textContent = app.clock.log ? "Log scale" : "";

    var st = m.lab.state(t, sc);
    ui.anat.update(st.view, { hr: st.vitals.hr });
    if (ui.anat.svg) ui.anat.svg.setAttribute("aria-label", m.label + " at " + S.formatTime(t) + ": " + st.stage);
    if (ui.ecg && st.ecg) {
      ui.ecg.update(st.ecg);
      var et = A.ECG_TEXT[st.ecg] || st.ecg;
      $("ecgText").textContent = "ECG: " + et.charAt(0).toUpperCase() + et.slice(1);
    }
    $("stageNow").textContent = st.stage;
    var vl = $("vitals"), v = st.vitals;
    vl.innerHTML = "";
    chip(vl, "Heart rate", v.hr + "/min");
    if (v.sbp != null) chip(vl, "Systolic BP", v.sbp + " mmHg");
    if (v.rr != null) chip(vl, "Breaths", v.rr + "/min");
    if (v.spo2 != null) chip(vl, "Oxygen", v.spo2 + "%");
    if (v.temp != null) chip(vl, "Temperature", v.temp + " °C");
    (st.markers || []).forEach(function (mk) { if (mk.label !== m.lab.metric.label) chip(vl, mk.label, mk.value, "rd-marker"); });
    // the headline number takes a colour only for how far it has moved toward harm from onset
    var mx = m.lab.metric.max, m0 = m.lab.state(app.clock.toTime(0), sc).metric, wl = m0 >= mx * 0.9;
    var off = wl ? (m0 - st.metric) / (m0 || 1) : (st.metric - m0) / ((mx - m0) || 1);
    chip(vl, m.lab.metric.label, st.metric + (m.lab.metric.unit || ""), "rd-metric" + (off >= 0.5 ? " is-harm" : off >= 0.2 ? " is-warn" : ""));

    ui.chart.update(app.clock.toPos(t));
    var lastPast = -1;
    ui.eventList.forEach(function (e, k) {
      var past = e.t <= t + 1e-9;
      ui.eventEls[k].classList.toggle("is-past", past);
      ui.eventEls[k].classList.remove("is-now");
      if (past) lastPast = k;
    });
    if (lastPast >= 0) ui.eventEls[lastPast].classList.add("is-now");
    if (lastPast !== ui.lastNow) { ui.lastNow = lastPast; keepInView($("time"), ui.eventEls[Math.max(0, lastPast)]); }
    var active = ui.graph.update(st, t);
    ui.why.innerHTML = "";
    if (!active.length) ui.why.appendChild(h("li", "muted", "Nothing is moving yet at this time."));
    active.forEach(function (a) {
      var li = h("li");
      li.appendChild(h("strong", null, a.from + " → " + (/^[A-Z][a-z]/.test(a.to) ? a.to.charAt(0).toLowerCase() + a.to.slice(1) : a.to) + ": "));
      li.appendChild(document.createTextNode(a.why + "."));
      ui.why.appendChild(li);
    });
  }

  // Open one condition on the stage.
  function open(id, opts) {
    opts = opts || {};
    if (!model(id)) return;
    stop();
    app.id = id;
    app.scenario = opts.scenario || null;
    app.custom = opts.custom || null;
    var lab = model(id).lab;
    app.clock = S.makeClock(lab.clock.min, lab.clock.max, lab.clock.log);
    ui.lastNow = null;
    buildStage();
    app.pos = opts.pos != null ? opts.pos : 0;
    render();
    if (!opts.keepHash) setHash();
  }
  // Scroll a panel, never the page, so a row stays in sight.
  function keepInView(box, el) {
    if (!box || !el || box.offsetParent === null) return;
    var b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (r.top < b.top + 8 || r.bottom > b.bottom - 8) box.scrollTop += r.top - b.top - box.clientHeight / 3;
  }
  function setHash() {
    var sc = currentScenario();
    var hash = "#c=" + encodeURIComponent(app.id) + (sc.id !== "custom" && sc.id !== model(app.id).lab.defaultScenario ? "&s=" + encodeURIComponent(sc.id) : "");
    try { history.replaceState(null, "", hash); } catch (e) { /* ignore */ }
  }

  // ------------------------------------------------------------ search
  var STOP = { at: 1, after: 1, hour: 1, hours: 1, h: 1, min: 1, mins: 1, minute: 1, minutes: 1, day: 1, days: 1, vs: 1, versus: 1,
    treated: 1, treat: 1, caught: 1, the: 1, a: 1, an: 1, of: 1, with: 1, and: 1, or: 1, in: 1, on: 1, show: 1, me: 1, never: 1, not: 1, untreated: 1 };
  // Everyday names people type that a condition's own name and keywords miss.
  var ALIAS = [
    [/\bsepsis\b|\bseptic\b/, "septic-shock"], [/\bpe\b|\bblood clot in (the )?lungs?\b/, "pulmonary-embolism"],
    [/\bheart attack\b|\bmi\b|\bstemi\b/, "lad"], [/^(?!.*heat ?stroke).*\bstroke\b/, "ischemic-stroke"], [/\bmvp\b/, "mvp"]
  ];
  function search(q) {
    var s = " " + String(q || "").toLowerCase().replace(/[,;!?.]/g, " ") + " ";
    var words = s.trim().split(/\s+/).filter(function (w) { return w && !STOP[w] && !/^\d/.test(w); });
    if (!words.length) return [];
    var phrase = words.join(" ");
    var out = [];
    LIB.forEach(function (id) {
      var m = model(id), label = m.label.toLowerCase(), score = 0;
      ALIAS.forEach(function (a) { if (a[1] === id && a[0].test(s)) score += 300; });
      if (label === phrase) score += 200;
      else if (label.indexOf(phrase) === 0) score += 120;
      else if (label.indexOf(phrase) > -1) score += 80;
      (m.keywords || []).forEach(function (kw) {
        try { if (new RegExp(kw).test(s)) score += 60; } catch (e) { /* bad pattern */ }
      });
      var hay = (label + " " + systemLabel(systemOf(m)) + " " + (m.region || "") + " " + blurbOf(m)).toLowerCase();
      words.forEach(function (w) {
        if (w.length < 3) return;
        var re = new RegExp("\\b" + w.replace(/[^a-z0-9]/g, ""));
        if (re.test(label)) score += 25;
        else if (re.test(hay)) score += 6;
      });
      if (score > 0) out.push({ id: id, score: score });
    });
    out.sort(function (a, b) { return b.score - a.score || LIB.indexOf(a.id) - LIB.indexOf(b.id); });
    return out.map(function (r) { return r.id; });
  }
  // Open the best match; a time in the text ("at 6 hours", "never treated") picks the what-if.
  function ask(text, opts) {
    opts = opts || {};
    var hits = search(text);
    if (!hits.length) {
      showAnswer("Nothing matches “" + text + "”. Try heart attack, stroke or sepsis, or browse all " + LIB.length + ".");
      return false;
    }
    hideAnswer();
    var m = model(hits[0]), times = S.parsePrompt(text).times || [], o = { keepHash: opts.keepHash };
    if (times.length) {
      var r = scenarioForTime(m, times[0]);
      o.scenario = r.scenario; o.custom = r.custom;
    }
    app.id = hits[0];
    if (o.custom || o.scenario) {
      var lab = m.lab, clock = S.makeClock(lab.clock.min, lab.clock.max, lab.clock.log);
      var T = o.custom ? o.custom.treatAt : (lab.scenarios.filter(function (s) { return s.id === o.scenario; })[0] || {}).treatAt;
      if (T != null) o.pos = Math.min(0.98, clock.toPos(T) + 0.02);
    }
    open(hits[0], o);
    return true;
  }

  function showAnswer(text) { var a = $("answer"); a.textContent = text; a.hidden = false; }
  function hideAnswer() { var a = $("answer"); a.hidden = true; a.textContent = ""; }
  // Names in a description, for the export window: everyday aliases, a condition's own name, or its keywords.
  function matchConditions(text) {
    var s = " " + String(text || "").toLowerCase().replace(/[,;!?.]/g, " ") + " ", out = [];
    LIB.forEach(function (id) {
      var m = model(id), hit = s.indexOf(" " + m.label.toLowerCase() + " ") > -1;
      ALIAS.forEach(function (a) { if (a[1] === id && a[0].test(s)) hit = true; });
      (m.keywords || []).forEach(function (kw) { try { if (!hit && new RegExp(kw).test(s)) hit = true; } catch (e) { /* bad pattern */ } });
      if (hit) out.push(id);
    });
    return out;
  }

  var qIndex = -1, qHits = [];
  function closeList() {
    $("qList").hidden = true;
    $("q").setAttribute("aria-expanded", "false");
    $("q").removeAttribute("aria-activedescendant");
    qIndex = -1;
  }
  function drawList() {
    var list = $("qList"), q = $("q").value;
    qHits = search(q).slice(0, 6);
    list.innerHTML = "";
    qIndex = -1;
    $("q").removeAttribute("aria-activedescendant");
    if (!q.trim() || !qHits.length) { closeList(); return; }
    qHits.forEach(function (id, i) {
      var m = model(id), li = h("li", "ask-opt");
      li.id = "qopt-" + i;
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", "false");
      li.appendChild(h("span", "ask-opt-name", m.label));
      li.appendChild(h("span", "ask-opt-sys", systemLabel(systemOf(m))));
      li.addEventListener("mousedown", function (e) { e.preventDefault(); });
      li.addEventListener("click", function () { pickHit(i); });
      list.appendChild(li);
    });
    list.hidden = false;
    $("q").setAttribute("aria-expanded", "true");
  }
  function moveList(d) {
    if ($("qList").hidden || !qHits.length) return;
    qIndex = (qIndex + d + qHits.length) % qHits.length;
    Array.prototype.forEach.call($("qList").children, function (li, i) { li.setAttribute("aria-selected", i === qIndex ? "true" : "false"); });
    $("q").setAttribute("aria-activedescendant", "qopt-" + qIndex);
  }
  function pickHit(i) {
    var id = qHits[i], q = $("q").value, times = S.parsePrompt(q).times || [];
    closeList();
    hideAnswer();
    $("q").blur();
    if (times.length) { ask(model(id).label + " " + q.replace(/[a-z]+/i, "")); return; }
    open(id);
  }

  // ------------------------------------------------------------ library (in a dialog)
  function drawChips() {
    var wrap = $("chips");
    wrap.innerHTML = "";
    var items = [{ id: "all", label: "All", n: LIB.length }].concat(S.SYSTEMS.map(function (s) {
      return { id: s.id, label: s.label, n: LIB.filter(function (id) { return systemOf(model(id)) === s.id; }).length };
    })).filter(function (c) { return c.n > 0; });
    items.forEach(function (c) {
      var b = h("button", "chip");
      b.type = "button";
      b.setAttribute("aria-pressed", app.filter === c.id ? "true" : "false");
      b.appendChild(document.createTextNode(c.label));
      b.appendChild(h("span", "chip-n", String(c.n)));
      b.addEventListener("click", function () { app.filter = c.id; drawChips(); drawRows(); syncNav(); });
      wrap.appendChild(b);
    });
  }
  function drawRows() {
    var q = app.libQ.trim().toLowerCase(), list = filtered(), wrap = $("cards");
    if (q) list = list.filter(function (id) {
      var m = model(id);
      var hay = [m.label, blurbOf(m), (m.keywords || []).join(" "), m.organ, m.region, m.mechanism, systemLabel(systemOf(m))]
        .filter(function (x) { return typeof x === "string"; }).join(" ").toLowerCase();
      return hay.indexOf(q) > -1;
    });
    wrap.innerHTML = "";
    list.forEach(function (id) {
      var m = model(id), li = h("li"), b = h("button", "lib-row");
      b.type = "button";
      b.dataset.id = id;
      var txt = h("span", "lib-text");
      txt.appendChild(h("span", "lib-name", m.label));
      txt.appendChild(h("span", "lib-sign", sentence(blurbOf(m))));
      b.appendChild(txt);
      b.appendChild(h("span", "lib-sys", systemLabel(systemOf(m))));
      if (id === app.id) b.setAttribute("aria-current", "true");
      b.addEventListener("click", function () { closeDlg($("browseDlg")); hideAnswer(); open(id); });
      li.appendChild(b);
      wrap.appendChild(li);
    });
    if (!list.length) wrap.appendChild(h("li", "lib-empty", "No condition matches “" + app.libQ.trim() + "”."));
    var where = app.filter === "all" ? "" : " in " + systemLabel(app.filter).toLowerCase();
    $("libCount").textContent = q || app.filter !== "all" ? list.length + (list.length === 1 ? " condition" : " conditions") + where : "";
  }
  function markCurrentRow() {
    Array.prototype.forEach.call(document.querySelectorAll(".lib-row"), function (b) {
      if (b.dataset.id === app.id) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
  }

  // ------------------------------------------------------------ dialogs
  var lastFocus = null;
  function openDlg(d) {
    stop();
    closeList();
    lastFocus = document.activeElement;
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
  }
  function closeDlg(d) {
    if (!d.open && !d.hasAttribute("open")) return;
    if (typeof d.close === "function") d.close(); else { d.removeAttribute("open"); onClosed(); }
  }
  function onClosed() {
    if (lastFocus && document.contains(lastFocus) && lastFocus.focus) lastFocus.focus();
    lastFocus = null;
  }
  function anyDlgOpen() { return !!document.querySelector("dialog[open]"); }
  function initDialogs() {
    Array.prototype.forEach.call(document.querySelectorAll("dialog"), function (d) {
      d.addEventListener("close", onClosed);
      Array.prototype.forEach.call(d.querySelectorAll("[data-close]"), function (b) { b.addEventListener("click", function () { closeDlg(d); }); });
      // a click on the dimmed backdrop closes it
      d.addEventListener("click", function (e) {
        if (e.target !== d) return;
        var r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeDlg(d);
      });
    });
  }
  function openBrowse() {
    app.libQ = ""; $("libQ").value = "";
    drawChips(); drawRows();
    openDlg($("browseDlg"));
    var body = $("browseDlg").querySelector(".dlg-body"), cur = $("cards").querySelector('[aria-current="true"]');
    if (body && cur) body.scrollTop = Math.max(0, cur.offsetTop - body.clientHeight / 3);
    $("libQ").focus();
  }
  function openAbout() {
    syncPredBtns(); drawPreds();
    openDlg($("aboutDlg"));
  }

  // ------------------------------------------------------------ export
  var C = S.Cohort;
  // Size estimate: build a small sample with the same choices and scale it up.
  var SAMPLE = 40, JSON_FLAT = 0.8, sizeCache = {};
  function estimate(spec, kind, format) {
    var s = {}; for (var k in spec) s[k] = spec[k];
    s.count = SAMPLE;
    var key = JSON.stringify([s, kind, format]);
    if (!(key in sizeCache)) {
      try { var f = C.exportFile(s, kind, format); sizeCache[key] = f.patients ? [f.body.length / f.patients, f.rows / f.patients] : [0, 0]; }
      catch (e) { sizeCache[key] = [0, 0]; }
    }
    var per = sizeCache[key][0];
    // JSON with more than 2,000 rows is written without indentation, so it is smaller per row.
    if (format === "json" && sizeCache[key][1] * spec.count > 2000) per *= JSON_FLAT;
    return per * spec.count;
  }
  var ex = { conditions: null };
  function fillScope() {
    var sel = $("exScope"), keep = sel.value, m = model(app.id);
    sel.innerHTML = "";
    function opt(v, t) { var o = h("option", null, t); o.value = v; sel.appendChild(o); return o; }
    if (ex.conditions && ex.conditions.length) {
      opt("list", "From your description: " + ex.conditions.map(function (id) { return model(id).label; }).join(", "));
    }
    opt("all", "All " + LIB.length + " conditions");
    opt("condition", "This condition: " + m.label);
    S.SYSTEMS.forEach(function (s) {
      var n = LIB.filter(function (id) { return systemOf(model(id)) === s.id; }).length;
      if (n) opt("system:" + s.id, s.label + " (" + n + ")");
    });
    var vals = Array.prototype.map.call(sel.options, function (o) { return o.value; });
    sel.value = vals.indexOf(keep) > -1 ? keep : "all";
  }
  function exSpec() {
    var scope = $("exScope").value, n = parseInt($("exCount").value, 10), seed = parseInt($("exSeed").value, 10);
    var spec = {
      prompt: $("exPrompt").value.trim(), scope: scope,
      count: isFinite(n) ? Math.max(1, Math.min(C.MAX_COUNT, n)) : 1000,
      age: $("exAge").value, sex: $("exSex").value, care: $("exCare").value, seed: isFinite(seed) ? seed : 1
    };
    if (scope === "condition") spec.condition = app.id;
    if (scope === "list") {
      if (ex.conditions.length === 1) { spec.scope = "condition"; spec.condition = ex.conditions[0]; }
      else spec.conditions = ex.conditions.slice();
    }
    return spec;
  }
  function readsAs(spec, kind) {
    var cond = spec.scope === "condition" ? model(spec.condition).label
      : spec.scope === "list" ? spec.conditions.map(function (id) { return model(id).label; }).join(", ").replace(/, ([^,]*)$/, " or $1")
      : spec.scope === "all" ? "all " + LIB.length + " conditions" : systemLabel(spec.scope.slice(7)).toLowerCase();
    var f = spec.sex === "female", ml = spec.sex === "male";
    var people = {
      any: f ? "women and girls" : ml ? "men and boys" : "patients",
      newborn: f ? "female newborns" : ml ? "male newborns" : "newborns",
      child: f ? "girls" : ml ? "boys" : "children",
      adult: (f ? "women" : ml ? "men" : "adults") + " 18 to 64",
      older: (f ? "women" : ml ? "men" : "adults") + " 65 and over"
    }[spec.age];
    var care = { mixed: "", early: ", treated early", late: ", treated late", never: ", never treated" }[spec.care];
    var what = { patients: "patient records", timeline: "vitals over time", summary: "a cohort summary" }[kind];
    return spec.count.toLocaleString() + " " + people + " with " + cond + care + ", as " + what + ".";
  }
  function fmtBytes(b) { return b >= 1e6 ? (b / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1e3)) + " KB"; }
  function syncExport(fromPrompt) {
    var kind = $("exKind").value, fhirOk = kind === "patients";
    $("exFhir").disabled = !fhirOk;
    $("exFhir").closest(".check").classList.toggle("is-off", !fhirOk);
    var spec = exSpec(), pl = C.plan(spec), none = !pl.ids.length;
    $("exCsv").disabled = none; $("exJson").disabled = none;
    var notes = pl.notes.slice(0, 3);
    if (pl.notes.length > 3) notes.push((pl.notes.length - 3) + " more notes are in the file.");
    $("exNote").textContent = none ? "No condition here occurs in that group. Widen the ages, sex or conditions." : notes.join(" ");
    var reads = $("exReads");
    reads.innerHTML = "";
    if (spec.prompt) { reads.appendChild(h("strong", null, "Reads as: ")); reads.appendChild(document.createTextNode(readsAs(spec, kind))); }
    if (none) { $("exSize").textContent = ""; return; }
    var fmt = $("exFhir").checked && fhirOk ? "fhir" : "json";
    var size = kind === "summary" ? "One row for each of " + pl.ids.length + " conditions"
      : "About " + fmtBytes(estimate(spec, kind, "csv")) + " as CSV, " + fmtBytes(estimate(spec, kind, fmt)) + " as " + (fmt === "fhir" ? "FHIR" : "JSON");
    $("exSize").textContent = size + ".";
  }
  function onPrompt() {
    var r = C.readPrompt($("exPrompt").value, matchConditions);
    ex.conditions = r.conditions || null;
    fillScope();
    if (r.scope) $("exScope").value = r.conditions ? "list" : r.scope;
    if (r.count) $("exCount").value = r.count;
    if (r.age) $("exAge").value = r.age;
    if (r.sex) $("exSex").value = r.sex;
    if (r.care) $("exCare").value = r.care;
    if (r.kind) $("exKind").value = r.kind;
    if (r.format === "fhir") $("exFhir").checked = true;
    syncExport(true);
  }
  function download(format) {
    var kind = $("exKind").value, spec = exSpec();
    var fmt = format === "json" && $("exFhir").checked && kind === "patients" ? "fhir" : format;
    var btns = [$("exCsv"), $("exJson")];
    btns.forEach(function (b) { b.setAttribute("aria-busy", "true"); });
    $("exSize").textContent = "Building " + spec.count.toLocaleString() + " patients…";
    setTimeout(function () {
      var f;
      try { f = C.exportFile(spec, kind, fmt); }
      catch (e) { $("exSize").textContent = "Something went wrong building the file. Try fewer patients."; btns.forEach(function (b) { b.removeAttribute("aria-busy"); }); return; }
      var blob = new Blob([f.body], { type: f.type }), a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = f.name;
      a.hidden = true;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      btns.forEach(function (b) { b.removeAttribute("aria-busy"); });
      $("exSize").textContent = "Downloaded " + f.name + ", " + fmtBytes(blob.size) + ".";
    }, 30);
  }
  function openExport() {
    fillScope();
    syncExport();
    openDlg($("exportDlg"));
    $("exPrompt").focus();
  }

  // ------------------------------------------------------------ narrow screens: vitals become a tab
  var narrow = window.matchMedia ? window.matchMedia("(max-width: 1023px)") : { matches: false };
  var pickTab = function () {};
  function visibleTabs() {
    return Array.prototype.filter.call(document.querySelectorAll('.tabs [role="tab"]'), function (t) { return t.id !== "tab-vitals" || narrow.matches; });
  }
  function syncLayout() {
    var cur = document.querySelector('.tabs [aria-selected="true"]');
    if (narrow.matches && !syncLayout.done) pickTab($("tab-vitals"));
    else if (!narrow.matches && cur && cur.id === "tab-vitals") pickTab($("tab-time"));
    syncLayout.done = narrow.matches;
    $("q").placeholder = narrow.matches && window.innerWidth < 768 ? "Search" : "Search " + LIB.length + " conditions";
  }

  // ------------------------------------------------------------ clock
  var raf = null, lastTs = 0, PLAY_SECONDS = 24;
  function tick(ts) {
    if (!app.playing) return;
    if (lastTs) app.pos = Math.min(1, app.pos + (ts - lastTs) / 1000 / PLAY_SECONDS);
    lastTs = ts;
    render();
    if (app.pos >= 1) { stop(); return; }
    raf = requestAnimationFrame(tick);
  }
  function play() {
    if (app.pos >= 1) app.pos = 0;
    app.playing = true; lastTs = 0;
    $("play").setAttribute("aria-label", "Pause"); $("play").setAttribute("aria-pressed", "true");
    raf = requestAnimationFrame(tick);
  }
  function stop() {
    app.playing = false;
    if (raf) cancelAnimationFrame(raf);
    $("play").setAttribute("aria-label", "Play"); $("play").setAttribute("aria-pressed", "false");
  }

  // ------------------------------------------------------------ prediction record
  var KEY = "patientSimulator.predictions.v1";
  function loadPreds() {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function savePreds(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  // A prediction is the run's own forecast: when its key measure crosses the halfway mark, and where it ends.
  function predictionFor() {
    var m = model(app.id), sc = currentScenario(), lab = m.lab;
    var clock = S.makeClock(lab.clock.min, lab.clock.max, lab.clock.log);
    var max = lab.metric.max, start = lab.state(clock.toTime(0), sc).metric;
    var worseLow = start >= max * 0.9;
    var half = max / 2, cross = null;
    for (var k = 0; k <= 400; k++) {
      var tt = clock.toTime(k / 400), v = lab.state(tt, sc).metric;
      if (worseLow ? v < half : v > half) { cross = tt; break; }
    }
    var endV = lab.state(clock.toTime(1), sc).metric;
    var unit = lab.metric.unit || "";
    var claim = cross != null
      ? lab.metric.label + " " + (worseLow ? "falls below " : "rises above ") + half + unit + " by " + S.formatTime(cross)
      : lab.metric.label + " stays " + (worseLow ? "above " : "below ") + half + unit;
    claim += "; ends near " + endV + unit + " at " + S.formatTime(clock.toTime(1)) + ".";
    return { condition: m.label, scenario: sc.label, claim: claim };
  }
  function logPrediction() {
    var pr = predictionFor(), list = loadPreds();
    pr.id = "P" + Date.now().toString(36);
    pr.made = new Date().toISOString();
    pr.outcome = null;
    list.unshift(pr);
    var ok = savePreds(list);
    drawPreds(ok ? "Saved: " + pr.claim : "Your browser blocked local storage, so this forecast was not saved.");
  }
  function syncPredBtns() {
    var wrap = $("predBtns");
    wrap.innerHTML = "";
    var b = h("button", "btn btn-secondary");
    b.type = "button";
    b.textContent = "Save this forecast";
    b.appendChild(h("span", "btn-sub", model(app.id).label + ", " + currentScenario().label.toLowerCase()));
    b.addEventListener("click", logPrediction);
    wrap.appendChild(b);
  }
  function drawPreds(msg) {
    var list = loadPreds(), wrap = $("predOut");
    wrap.innerHTML = "";
    if (msg) { var m = h("p", "note", msg); m.setAttribute("role", "status"); wrap.appendChild(m); }
    var scored = list.filter(function (p) { return p.outcome === "hit" || p.outcome === "miss"; });
    var hits = scored.filter(function (p) { return p.outcome === "hit"; }).length;
    wrap.appendChild(h("p", "pred-score", list.length
      ? list.length + " saved, " + scored.length + " scored" + (scored.length ? ", " + Math.round(100 * hits / scored.length) + "% matched the outcome" : "") + "."
      : "Nothing saved yet."));
    $("clearPreds").hidden = !list.length;
    if (!list.length) return;
    var ol = h("ol", "preds");
    list.forEach(function (p) {
      var li = h("li", "pred" + (p.outcome ? " is-" + p.outcome : ""));
      var top = h("p", "pred-claim");
      top.appendChild(h("strong", null, p.condition + ", " + p.scenario.toLowerCase() + ". "));
      top.appendChild(document.createTextNode(p.claim));
      li.appendChild(top);
      li.appendChild(h("p", "pred-when muted", "Saved " + new Date(p.made).toLocaleString() + (p.outcome ? ". Scored: " + (p.outcome === "hit" ? "matched" : "did not match") : ". Not scored yet")));
      var row = h("div", "pred-btns");
      [["hit", "Matched"], ["miss", "Did not match"], [null, "Clear score"]].forEach(function (o) {
        var b = h("button", "btn btn-small", o[1]);
        b.type = "button";
        b.setAttribute("aria-label", o[1] + ": " + p.condition + ", " + p.scenario);
        b.addEventListener("click", function () {
          var all = loadPreds();
          all.forEach(function (x) { if (x.id === p.id) x.outcome = o[0]; });
          savePreds(all); drawPreds();
        });
        row.appendChild(b);
      });
      li.appendChild(row);
      ol.appendChild(li);
    });
    wrap.appendChild(ol);
  }

  // ------------------------------------------------------------ wire up
  function initTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
    pickTab = function (t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        $(x.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) t.focus();
      if (t.id === "tab-time" && ui.eventEls) keepInView($("time"), ui.eventEls[Math.max(0, ui.lastNow || 0)]);
    };
    tabs.forEach(function (t) {
      t.addEventListener("click", function () { pickTab(t); });
      t.addEventListener("keydown", function (e) {
        var vis = visibleTabs(), k = vis.indexOf(t), n = null;
        if (e.key === "ArrowRight") n = vis[(k + 1) % vis.length];
        else if (e.key === "ArrowLeft") n = vis[(k - 1 + vis.length) % vis.length];
        else if (e.key === "Home") n = vis[0];
        else if (e.key === "End") n = vis[vis.length - 1];
        if (n) { e.preventDefault(); pickTab(n, true); }
      });
    });
    syncLayout();
    if (narrow.addEventListener) narrow.addEventListener("change", syncLayout);
    else if (narrow.addListener) narrow.addListener(syncLayout);
  }
  function fromHash() {
    var hs = location.hash || "", m;
    if ((m = /^#c=([^&]+)(?:&s=(.+))?$/.exec(hs))) {
      var id = decodeURIComponent(m[1]);
      if (model(id)) {
        var sc = m[2] ? decodeURIComponent(m[2]) : null;
        if (sc && !model(id).lab.scenarios.some(function (s) { return s.id === sc; })) sc = null;
        open(id, { scenario: sc, keepHash: true });
        return true;
      }
    }
    if ((m = /^#q=(.*)$/.exec(hs))) {
      var q = "";
      try { q = decodeURIComponent(m[1]); } catch (e) { /* keep empty */ }
      if (q && ask(q, { keepHash: true })) return true;
    }
    return false;
  }
  function typing(el) {
    return el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
  }
  function init() {
    buildLibrary();
    Array.prototype.forEach.call(document.querySelectorAll(".js-count"), function (n) { n.textContent = String(LIB.length); });
    initTabs();
    initDialogs();

    $("askForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (qIndex >= 0) { pickHit(qIndex); return; }
      var q = $("q").value.trim();
      closeList();
      if (q && ask(q)) $("q").blur();
    });
    $("q").addEventListener("input", function () { hideAnswer(); drawList(); });
    $("q").addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); if ($("qList").hidden) drawList(); moveList(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); moveList(-1); }
      else if (e.key === "Escape") { closeList(); hideAnswer(); $("q").blur(); }
    });
    $("q").addEventListener("blur", function () { setTimeout(function () { closeList(); hideAnswer(); }, 150); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !typing(e.target) && !anyDlgOpen()) { e.preventDefault(); $("q").focus(); }
    });

    $("browseBtn").addEventListener("click", openBrowse);
    $("aboutBtn").addEventListener("click", openAbout);
    $("exportBtn").addEventListener("click", openExport);
    $("libQ").addEventListener("input", function () { app.libQ = this.value; drawRows(); });
    $("libQ").addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); var first = $("cards").querySelector(".lib-row"); if (first) first.click(); }
    });

    var exTimer = null;
    $("exPrompt").addEventListener("input", function () { clearTimeout(exTimer); exTimer = setTimeout(onPrompt, 180); });
    $("exPrompt").addEventListener("keydown", function (e) {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); clearTimeout(exTimer); onPrompt(); if (!$("exCsv").disabled) download("csv"); }
    });
    ["exScope", "exKind", "exCount", "exAge", "exSex", "exCare", "exSeed", "exFhir"].forEach(function (id) {
      $(id).addEventListener("change", function () { syncExport(); });
      $(id).addEventListener("input", function () { syncExport(); });
    });
    $("exForm").addEventListener("submit", function (e) { e.preventDefault(); });
    $("exCsv").addEventListener("click", function () { download("csv"); });
    $("exJson").addEventListener("click", function () { download("json"); });

    $("prevCond").addEventListener("click", function () { open(this.dataset.id); });
    $("nextCond").addEventListener("click", function () { open(this.dataset.id); });
    $("scenario").addEventListener("change", function () {
      stop();
      app.scenario = this.value;
      ui.lastNow = null;
      buildDetails(); drawMarks(); syncPredBtns(); render(); setHash();
    });
    $("clock").addEventListener("input", function () { stop(); app.pos = $("clock").value / 1000; render(); });
    $("play").addEventListener("click", function () { app.playing ? stop() : play(); });
    $("reset").addEventListener("click", function () { stop(); app.pos = 0; render(); });
    $("motion").addEventListener("click", function () {
      var off = document.body.classList.toggle("no-motion");
      $("motion").setAttribute("aria-pressed", off ? "true" : "false");
      $("motion").textContent = off ? "Play motion" : "Pause motion";
    });
    $("view3d").addEventListener("click", function () {
      use3d = !use3d;
      try { localStorage.setItem("sim-view", use3d ? "3d" : "flat"); } catch (e) { /* storage blocked */ }
      makeAnat(); syncViewBtn(); render();
    });
    document.addEventListener("sim3d:ready", function () { makeAnat(); syncViewBtn(); render(); });
    // a 3D model that cannot load falls back to the flat diagram for that condition
    document.addEventListener("sim3d:failed", function (e) {
      var id = e.detail && e.detail.id;
      if (!id) return;
      failed3d[id] = true;
      if (id === app.id) { makeAnat(); syncViewBtn(); render(); }
    });
    if (reduceMotion) {
      document.body.classList.add("no-motion");
      $("motion").setAttribute("aria-pressed", "true");
      $("motion").textContent = "Play motion";
    }
    $("clearPreds").addEventListener("click", function () {
      if (window.confirm("Clear every saved forecast in this browser?")) { savePreds([]); drawPreds(); }
    });

    if (!fromHash()) open(DEFAULT_ID, { keepHash: true });
    // a link to another condition on this page, or a typed address, changes only the hash
    window.addEventListener("hashchange", function () { fromHash(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
