/*
 * Patient simulator page: search, one condition on the stage at a time, the library, cohort and prediction record.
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
  var DEFAULT_ID = "lad", PREVIEW = 12;

  // ------------------------------------------------------------ state
  var app = { id: DEFAULT_ID, scenario: null, custom: null, clock: null, pos: 0, playing: false, filter: "all", showAll: false, cohort: [], seed: 7 };
  var LIB = [];

  function model(id) { return S.MODELS[id]; }
  function systemOf(m) { return m.system || "other"; }
  function systemLabel(id) {
    for (var i = 0; i < S.SYSTEMS.length; i++) if (S.SYSTEMS[i].id === id) return S.SYSTEMS[i].label;
    return "Other";
  }
  function blurbOf(m) { return m.blurb || (m.diff && m.diff.sign) || ""; }
  function sentence(s) { s = String(s || "").trim(); return s && !/[.!?]$/.test(s) ? s + "." : s; }
  function spanText(m) {
    var c = S.makeClock(m.lab.clock.min, m.lab.clock.max, m.lab.clock.log);
    return "Plays over " + S.formatTime(c.toTime(1));
  }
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
    b.textContent = use3d ? "Show flat diagram" : "Show 3D anatomy";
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
  function buildStage() {
    var m = model(app.id), lab = m.lab, sc = currentScenario();
    $("condSys").textContent = systemLabel(systemOf(m));
    $("condTitle").textContent = m.label;
    $("condBlurb").textContent = sentence(blurbOf(m));
    document.title = m.label + " · Synthetic patient simulator · Udit Pandya";

    var list = navList(), k = list.indexOf(app.id);
    var prev = list[(k - 1 + list.length) % list.length], next = list[(k + 1) % list.length];
    $("condPos").textContent = (k + 1) + " of " + list.length;
    $("prevCond").setAttribute("aria-label", "Previous condition: " + model(prev).label);
    $("nextCond").setAttribute("aria-label", "Next condition: " + model(next).label);
    $("prevCond").dataset.id = prev; $("nextCond").dataset.id = next;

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
    markCurrentCard();
    syncPredBtns();
  }
  function buildDetails() {
    var m = model(app.id), lab = m.lab, sc = currentScenario(), d = m.diff || {};
    var over = $("over");
    colHead(over, m.label, sc.label);
    over.appendChild(factList([
      ["Typical patient", lab.patient],
      ["Where", m.region],
      ["How it happens", m.mechanism],
      ["Treatment in this run", sc.treatAt != null ? (lab.treatment || d.treatment) + ", starting at " + S.formatTime(sc.treatAt) + "." : "None. This run shows the untreated course."]
    ]));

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
    var rows = S.FIELD_ORDER.map(function (f) { return [f[1], d[f[0]]]; });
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
    buildStage();
    app.pos = opts.pos != null ? opts.pos : 0;
    render();
    if (!opts.keepHash) setHash();
    if (opts.scroll && $("lab").scrollIntoView) $("lab").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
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
    var out = $("answer");
    out.innerHTML = "";
    if (!hits.length) {
      out.appendChild(h("p", "answer-main", "Nothing in the library matches “" + text + "” yet. Try one of these, or browse all " + LIB.length + " conditions below."));
      var sug = h("div", "suggest");
      ["heart attack", "stroke", "sepsis", "pulmonary embolism"].forEach(function (q) {
        var b = h("button", "pill", q.charAt(0).toUpperCase() + q.slice(1));
        b.type = "button";
        b.addEventListener("click", function () { $("q").value = q; ask(q, { scroll: true }); });
        sug.appendChild(b);
      });
      out.appendChild(sug);
      return false;
    }
    var m = model(hits[0]), times = S.parsePrompt(text).times || [], o = { scroll: opts.scroll, keepHash: opts.keepHash };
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
    $("answer").innerHTML = "";
    if (times.length) { ask(model(id).label + " " + q.replace(/[a-z]+/i, ""), { scroll: true }); return; }
    open(id, { scroll: true });
  }

  // ------------------------------------------------------------ library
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
      b.addEventListener("click", function () { app.filter = c.id; app.showAll = false; drawChips(); drawCards(); });
      wrap.appendChild(b);
    });
  }
  function drawCards() {
    var list = filtered(), wrap = $("cards");
    var limit = app.filter === "all" && !app.showAll ? PREVIEW : list.length;
    wrap.innerHTML = "";
    list.slice(0, limit).forEach(function (id) {
      var m = model(id), li = h("li"), b = h("button", "lib-card sys-" + systemOf(m));
      b.type = "button";
      b.dataset.id = id;
      b.appendChild(h("span", "lib-sys", systemLabel(systemOf(m))));
      b.appendChild(h("span", "lib-name", m.label));
      b.appendChild(h("span", "lib-sign", sentence(blurbOf(m))));
      b.appendChild(h("span", "lib-meta", spanText(m) + " · " + m.lab.scenarios.length + " what-ifs"));
      if (id === app.id) b.setAttribute("aria-current", "true");
      b.addEventListener("click", function () { open(id, { scroll: true }); });
      li.appendChild(b);
      wrap.appendChild(li);
    });
    $("libCount").textContent = app.filter === "all" ? "" : list.length + " in " + systemLabel(app.filter).toLowerCase();
    var more = $("moreCards");
    more.hidden = limit >= list.length;
    more.textContent = "Show all " + list.length + " conditions";
  }
  function markCurrentCard() {
    Array.prototype.forEach.call(document.querySelectorAll(".lib-card"), function (b) {
      if (b.dataset.id === app.id) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
    });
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

  // ------------------------------------------------------------ cohort
  function runCohort(spec) {
    var s = {
      count: spec.count, age: spec.age, sex: spec.sex,
      conditions: spec.conditions.filter(function (c) { return model(c).cohort; })
    };
    if (!s.conditions.length) s.conditions = ["intussusception", "midgut"];
    app.cohort = S.generate(s, app.seed);
    drawCohort();
  }
  function drawCohort() {
    var wrap = $("cohortOut");
    wrap.innerHTML = "";
    if (!app.cohort.length) { wrap.appendChild(h("p", "muted", "No cohort yet. Describe the patients above and press Generate.")); $("exportBtn").disabled = true; return; }
    $("exportBtn").disabled = false;
    wrap.appendChild(h("p", "muted", app.cohort.length + " synthetic patients, seed " + app.seed + ". Same seed, same patients."));
    var scroller = h("div", "table-scroll");
    var t = h("table", "cohort");
    var hr = h("tr");
    ["ID", "Condition", "Age", "Sex", "Hours to care", "Imaging", "Treatment", "Outcome", ""].forEach(function (c) {
      var th = h("th", null, c); th.scope = "col"; hr.appendChild(th);
    });
    var thead = h("thead"); thead.appendChild(hr); t.appendChild(thead);
    var tb = h("tbody");
    app.cohort.forEach(function (p) {
      var r = h("tr");
      [p.id, p.conditionLabel, p.ageLabel + (p.atypicalAge ? " (atypical)" : ""), p.sex, String(p.hoursToPresentation), p.imaging.sign, p.treatment, p.outcome].forEach(function (c) { r.appendChild(h("td", null, c)); });
      var td = h("td"), b = h("button", "btn btn-small", "Open");
      b.type = "button";
      b.setAttribute("aria-label", "Open " + p.id + " in the simulator");
      b.addEventListener("click", function () { openPatient(p); });
      td.appendChild(b); r.appendChild(td);
      tb.appendChild(r);
    });
    t.appendChild(tb);
    scroller.appendChild(t);
    wrap.appendChild(scroller);
  }
  function openPatient(p) {
    var m = model(p.condition), r = scenarioForTime(m, p.treatedAtHours);
    if (r.custom) r.custom.label = p.id + ": treated at " + S.formatTime(p.treatedAtHours);
    var clock = S.makeClock(m.lab.clock.min, m.lab.clock.max, m.lab.clock.log);
    open(p.condition, { scenario: r.scenario, custom: r.custom, pos: Math.min(0.98, clock.toPos(p.hoursToPresentation)), scroll: true });
  }
  function exportCohort() {
    var bundle = S.toFhirBundle(app.cohort, { seed: app.seed, prompt: $("cohortQ").value });
    var blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/fhir+json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "synthetic-cohort-seed-" + app.seed + ".json";
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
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
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.seg [role="tab"]'));
    function pick(t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute("aria-selected", on ? "true" : "false");
        x.tabIndex = on ? 0 : -1;
        $(x.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) t.focus();
    }
    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { pick(t); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = tabs[(k + 1) % tabs.length];
        else if (e.key === "ArrowLeft") n = tabs[(k - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") n = tabs[0];
        else if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); pick(n, true); }
      });
    });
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
  function init() {
    buildLibrary();
    Array.prototype.forEach.call(document.querySelectorAll(".js-count"), function (n) { n.textContent = String(LIB.length); });
    $("q").placeholder = "Search " + LIB.length + " conditions";
    initTabs();

    $("askForm").addEventListener("submit", function (e) {
      e.preventDefault();
      if (qIndex >= 0) { pickHit(qIndex); return; }
      var q = $("q").value.trim();
      closeList();
      if (q) ask(q, { scroll: true });
    });
    $("q").addEventListener("input", drawList);
    $("q").addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); if ($("qList").hidden) drawList(); moveList(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); moveList(-1); }
      else if (e.key === "Escape") closeList();
    });
    $("q").addEventListener("blur", function () { setTimeout(closeList, 120); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-open]"), function (b) {
      if (!model(b.getAttribute("data-open"))) { b.hidden = true; return; }
      b.addEventListener("click", function () { $("answer").innerHTML = ""; open(b.getAttribute("data-open"), { scroll: true }); });
    });
    $("prevCond").addEventListener("click", function () { open(this.dataset.id); });
    $("nextCond").addEventListener("click", function () { open(this.dataset.id); });
    $("scenario").addEventListener("change", function () {
      stop();
      app.scenario = this.value;
      buildDetails(); drawMarks(); syncPredBtns(); render(); setHash();
    });
    $("clock").addEventListener("input", function () { stop(); app.pos = $("clock").value / 1000; render(); });
    $("play").addEventListener("click", function () { app.playing ? stop() : play(); });
    $("reset").addEventListener("click", function () { stop(); app.pos = 0; render(); });
    $("motion").addEventListener("click", function () {
      var off = document.body.classList.toggle("no-motion");
      $("motion").setAttribute("aria-pressed", off ? "true" : "false");
      $("motion").textContent = off ? "Play animation" : "Pause animation";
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
      $("motion").textContent = "Play animation";
    }
    $("moreCards").addEventListener("click", function () {
      app.showAll = true; drawCards();
      var b = $("cards").children[PREVIEW] && $("cards").children[PREVIEW].querySelector("button");
      if (b) b.focus();
    });
    $("genBtn").addEventListener("click", function () {
      var s = parseInt($("seed").value, 10);
      app.seed = isFinite(s) ? s : 7;
      runCohort(S.parsePrompt($("cohortQ").value || "20 patients with intussusception or midgut volvulus"));
    });
    $("exportBtn").addEventListener("click", exportCohort);
    $("clearPreds").addEventListener("click", function () {
      if (window.confirm("Clear every saved forecast in this browser?")) { savePreds([]); drawPreds(); }
    });

    drawChips();
    drawCards();
    if (!fromHash()) open(DEFAULT_ID, { keepHash: true });
    // a link to another condition on this page, or a typed address, changes only the hash
    window.addEventListener("hashchange", function () { fromHash(); });
    drawCohort();
    drawPreds();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
