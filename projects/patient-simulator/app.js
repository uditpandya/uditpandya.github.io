/*
 * Patient simulator page: question box, shared clock, side-by-side lab, cohort and prediction record.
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

  // ------------------------------------------------------------ state
  var app = {
    panes: [
      { key: "A", model: "intussusception", scenario: null, custom: null },
      { key: "B", model: "midgut", scenario: null, custom: null }
    ],
    clock: null, pos: 0, playing: false, lastSpec: null, cohort: [], seed: 7
  };

  function model(id) { return S.MODELS[id]; }
  function scenarioList(p) {
    var list = model(p.model).lab.scenarios.slice();
    if (p.custom) list.push(p.custom);
    return list;
  }
  function currentScenario(p) {
    var list = scenarioList(p);
    for (var i = 0; i < list.length; i++) if (list[i].id === p.scenario) return list[i];
    var def = model(p.model).lab.defaultScenario;
    for (var j = 0; j < list.length; j++) if (list[j].id === def) return list[j];
    return list[0];
  }
  // Turn a treatment time from the question into one of the model's scenarios, or a custom one.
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
    var custom = { id: "custom", label: head + " at " + S.formatTime(hours), treatAt: hours, variant: def.variant };
    return { scenario: "custom", custom: custom };
  }
  function ghostFor(m, sc) {
    if (sc.treatAt == null) return null;
    var nulls = m.lab.scenarios.filter(function (s) { return s.treatAt == null && s.variant === sc.variant; });
    return nulls[0] || null;
  }

  // ------------------------------------------------------------ panes
  var ui = [];
  // 3D models where WebGL works; the flat diagrams stay as the fallback and as a choice.
  var use3d = true;
  try { if (window.localStorage && localStorage.getItem("sim-view") === "flat") use3d = false; } catch (e) { /* storage blocked */ }
  function has3d(m) { return !!(window.SimAnatomy3D && window.SimAnatomy3D.supports(m)); }
  function makeAnat(u, m) {
    if (u.anat && u.anat.dispose) u.anat.dispose();
    u.fig.innerHTML = "";
    u.anat = null;
    if (use3d && has3d(m)) {
      try { u.anat = window.SimAnatomy3D.build(u.fig, m); } catch (e) { u.anat = null; }
    }
    u.fig.classList.toggle("is-3d", !!u.anat);
    if (!u.anat) { u.fig.innerHTML = ""; u.anat = A.build(u.fig, m); }
  }
  function rebuildAnatomy() {
    if (!ui[0] || !ui[1]) { syncViewBtn(); return; }
    ui.forEach(function (u, i) { if (u) makeAnat(u, model(app.panes[i].model)); });
    syncViewBtn();
    render();
  }
  function syncViewBtn() {
    var b = $("view3d");
    if (!b) return;
    var any = app.panes.some(function (p) { return has3d(model(p.model)); });
    b.hidden = !any;
    b.textContent = use3d ? "Show flat diagrams" : "Show 3D models";
  }
  function colHead(el, m, sub) {
    el.innerHTML = "";
    var hd = h("div", "col-head");
    hd.appendChild(h("span", "dot"));
    hd.appendChild(h("h3", null, m.label));
    el.appendChild(hd);
    if (sub) el.appendChild(h("p", "col-sub", sub));
  }
  function buildPane(i) {
    var p = app.panes[i], m = model(p.model), key = p.key, host = $("pane" + key);
    var side = i ? "right" : "left";
    if (ui[i] && ui[i].anat && ui[i].anat.dispose) ui[i].anat.dispose();
    host.innerHTML = "";
    host.setAttribute("aria-label", (i ? "Right" : "Left") + " model: " + m.label);
    var u = { host: host };

    var head = h("div", "stage-head");
    var pick = h("div", "stage-pick");
    var condSel = h("select", "stage-title");
    condSel.setAttribute("aria-label", "Condition on the " + side);
    S.ORDER.forEach(function (id) {
      var o = h("option", null, model(id).label);
      o.value = id; if (id === p.model) o.selected = true;
      condSel.appendChild(o);
    });
    condSel.addEventListener("change", function () {
      p.model = condSel.value; p.scenario = null; p.custom = null;
      setClock(); buildAll(); render();
    });
    pick.appendChild(condSel);
    head.appendChild(pick);
    var scSel = h("select", "stage-scenario");
    scSel.setAttribute("aria-label", "What-if timing on the " + side);
    scenarioList(p).forEach(function (s) {
      var o = h("option", null, s.label);
      o.value = s.id; if (s.id === currentScenario(p).id) o.selected = true;
      scSel.appendChild(o);
    });
    scSel.addEventListener("change", function () { p.scenario = scSel.value; buildPane(i); drawMarks(); syncPredBtns(); render(); });
    head.appendChild(scSel);
    host.appendChild(head);

    var view = h("div", "stage-view");
    u.stage = h("p", "stage-now");
    view.appendChild(u.stage);
    u.fig = h("div", "pane-anat");
    view.appendChild(u.fig);
    host.appendChild(view);
    makeAnat(u, m);
    if (m.lab.anatomy === "heart") {
      var mon = h("div", "stage-ecg");
      var ecgHost = h("div", "pane-ecg");
      mon.appendChild(ecgHost);
      u.ecgText = h("p", "pane-ecg-text");
      mon.appendChild(u.ecgText);
      host.appendChild(mon);
      u.ecg = A.buildEcg(ecgHost);
      var es = ecgHost.querySelector("svg");
      if (es) es.setAttribute("preserveAspectRatio", "none");
    }
    u.vitals = h("ul", "readout");
    u.vitals.setAttribute("aria-label", "Vital signs and markers");
    host.appendChild(u.vitals);

    // details, one column per side in each tab
    var sc = currentScenario(p);
    var over = $("over" + key);
    colHead(over, m, sc.label);
    var dl = h("dl", "facts");
    [["Typical patient", m.lab.patient], ["Where", m.region], ["How it happens", m.mechanism]].forEach(function (r) {
      dl.appendChild(h("dt", null, r[0]));
      dl.appendChild(h("dd", null, r[1]));
    });
    over.appendChild(dl);

    var trend = $("trend" + key);
    colHead(trend, m, m.lab.metric.label);
    var chartHost = h("div", "chart-host");
    trend.appendChild(chartHost);
    u.chart = A.buildChart(chartHost, m, sc, app.clock, ghostFor(m, sc));
    if (ghostFor(m, sc)) trend.appendChild(h("p", "col-note", "Dashed line: the same case left untreated."));

    var time = $("time" + key);
    colHead(time, m, sc.label);
    u.events = h("ol", "events");
    time.appendChild(u.events);
    u.eventList = m.lab.events(sc).slice().sort(function (a, b) { return a.t - b.t; });
    u.eventEls = u.eventList.map(function (e) {
      var li = h("li", "ev ev-" + e.kind);
      li.appendChild(h("span", "ev-t", S.formatTime(e.t)));
      li.appendChild(h("span", "ev-x", e.text));
      u.events.appendChild(li);
      return li;
    });

    var cause = $("cause" + key);
    colHead(cause, m, "What moves together, and why");
    var gHost = h("div", "graph-host");
    cause.appendChild(gHost);
    u.graph = A.buildGraph(gHost, m);
    u.why = h("ul", "why");
    cause.appendChild(u.why);
    ui[i] = u;
  }

  // Event marks on the clock, one row per side.
  function drawMarks() {
    var wrap = $("marks");
    if (!wrap || !app.clock) return;
    wrap.innerHTML = "";
    ui.forEach(function (u, i) {
      if (!u) return;
      u.eventList.forEach(function (e) {
        var pos = app.clock.toPos(e.t);
        if (!(pos >= 0 && pos <= 1)) return;
        var mk = h("span", "mark mark-" + (i ? "b" : "a") + " mark-" + e.kind);
        mk.style.left = (pos * 100).toFixed(2) + "%";
        mk.title = S.formatTime(e.t) + ": " + e.text;
        wrap.appendChild(mk);
      });
    });
  }

  function buildAll() {
    buildPane(0); buildPane(1); buildDiff(); drawMarks(); syncPredBtns();
  }

  function setClock() {
    app.clock = S.sharedClock(app.panes[0].model, app.panes[1].model);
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

  function renderPane(i, t) {
    var p = app.panes[i], m = model(p.model), u = ui[i], sc = currentScenario(p);
    var st = m.lab.state(t, sc);
    u.anat.update(st.view, { hr: st.vitals.hr });
    u.anat.svg.setAttribute("aria-label", m.label + " at " + S.formatTime(t) + ": " + st.stage);
    if (u.ecg) { u.ecg.update(st.ecg); var et = A.ECG_TEXT[st.ecg] || st.ecg; u.ecgText.textContent = "ECG: " + et.charAt(0).toUpperCase() + et.slice(1); }
    u.stage.textContent = st.stage;
    u.vitals.innerHTML = "";
    var v = st.vitals;
    chip(u.vitals, "Heart rate", v.hr + "/min");
    if (v.sbp != null) chip(u.vitals, "Systolic BP", v.sbp + " mmHg");
    if (v.rr != null) chip(u.vitals, "Breaths", v.rr + "/min");
    if (v.temp != null) chip(u.vitals, "Temperature", v.temp + " \u00b0C");
    if (v.spo2 != null) chip(u.vitals, "SpO2", v.spo2 + "%");
    (st.markers || []).forEach(function (mk) { chip(u.vitals, mk.label, mk.value, "rd-marker"); });
    u.chart.update(app.clock.toPos(t));
    var lastPast = -1;
    u.eventList.forEach(function (e, k) {
      var past = e.t <= t + 1e-9;
      u.eventEls[k].classList.toggle("is-past", past);
      u.eventEls[k].classList.remove("is-now");
      if (past) lastPast = k;
    });
    if (lastPast >= 0) u.eventEls[lastPast].classList.add("is-now");
    var active = u.graph.update(st, t);
    u.why.innerHTML = "";
    if (!active.length) u.why.appendChild(h("li", "muted", "Nothing is moving yet at this time."));
    active.forEach(function (a) {
      var li = h("li");
      li.appendChild(h("strong", null, a.from + " \u2192 " + (/^[A-Z][a-z]/.test(a.to) ? a.to.charAt(0).toLowerCase() + a.to.slice(1) : a.to) + ": "));
      li.appendChild(document.createTextNode(a.why + "."));
      u.why.appendChild(li);
    });
    return st;
  }

  function render() {
    var t = app.clock.toTime(app.pos);
    $("clockTime").textContent = S.formatTime(t);
    $("clock").value = Math.round(app.pos * 1000);
    $("clock").style.setProperty("--pos", (app.pos * 100).toFixed(2) + "%");
    $("clock").setAttribute("aria-valuetext", S.formatTime(t) + " after onset");
    $("clockMin").textContent = S.formatTime(app.clock.toTime(0));
    $("clockMax").textContent = S.formatTime(app.clock.toTime(1));
    $("clockScale").textContent = app.clock.log ? "Log scale" : "";
    renderPane(0, t); renderPane(1, t);
  }

  // ------------------------------------------------------------ differentiator
  function buildDiff() {
    var a = model(app.panes[0].model), b = model(app.panes[1].model);
    var t = $("diff");
    t.innerHTML = "";
    var cap = h("caption", null, a.id === b.id ? a.label + " (same condition in both panes; only the timing differs)" : a.label + " compared with " + b.label);
    t.appendChild(cap);
    var thead = h("thead"), tr = h("tr");
    [["", "row"], [a.label, "col"], [b.label, "col"]].forEach(function (c) { var th = h("th", null, c[0]); th.scope = "col"; tr.appendChild(th); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = h("tbody");
    S.FIELD_ORDER.forEach(function (f) {
      var r = h("tr"), th = h("th", null, f[1]);
      th.scope = "row"; r.appendChild(th);
      r.appendChild(h("td", null, a.diff[f[0]] || ""));
      r.appendChild(h("td", null, a.id === b.id ? "Same" : (b.diff[f[0]] || "")));
      tb.appendChild(r);
    });
    t.appendChild(tb);
  }

  // ------------------------------------------------------------ question box
  function ask(text, opts) {
    opts = opts || {};
    var spec = S.parsePrompt(text);
    app.lastSpec = spec;
    var conds = spec.conditions, times = spec.times || [];
    var aId, bId;
    if (conds.length >= 2) { aId = conds[0]; bId = conds[1]; }
    else if (times.length >= 2) { aId = bId = conds[0]; }
    else { aId = conds[0]; bId = model(conds[0]).pair || conds[0]; }
    var pA = app.panes[0], pB = app.panes[1];
    pA.model = aId; pB.model = bId; pA.custom = pB.custom = null; pA.scenario = pB.scenario = null;
    if (times.length) {
      var ra = scenarioForTime(model(aId), times[0]); pA.scenario = ra.scenario; pA.custom = ra.custom;
      if (times.length > 1) { var rb = scenarioForTime(model(bId), times[1]); pB.scenario = rb.scenario; pB.custom = rb.custom; }
    }
    setClock(); buildAll();
    // Start the clock where the two runs begin to differ, if there is a treatment time.
    var tA = currentScenario(pA).treatAt, tB = currentScenario(pB).treatAt;
    var marks = [tA, tB].filter(function (x) { return x != null; });
    app.pos = marks.length && times.length ? Math.min(0.98, app.clock.toPos(Math.max.apply(null, marks)) + 0.02) : 0;
    render();

    var out = $("answer");
    out.innerHTML = "";
    var line = h("p", "answer-main");
    var sa = currentScenario(pA), sb = currentScenario(pB);
    line.textContent = "Showing " + model(aId).label + " (" + sa.label.toLowerCase() + ") next to " +
      (aId === bId ? "the same condition (" + sb.label.toLowerCase() + ")" : model(bId).label + " (" + sb.label.toLowerCase() + ")") + ".";
    out.appendChild(line);
    spec.notes.forEach(function (n) { out.appendChild(h("p", "note", n)); });

    if (spec.wantsCohort && conds.some(function (c) { return model(c).cohort; })) {
      $("cohortQ").value = text;
      runCohort(spec);
      if (!opts.quiet) out.appendChild(h("p", null, "Generated a cohort below: " + S.describeSpec(spec) + "."));
    }
    if (!opts.keepHash) {
      try { history.replaceState(null, "", "#q=" + encodeURIComponent(text)); } catch (e) { /* ignore */ }
    }
    if (opts.scroll && $("lab").scrollIntoView) $("lab").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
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
    app.cohortSpec = s;
    app.cohort = S.generate(s, app.seed);
    drawCohort();
  }
  function drawCohort() {
    var wrap = $("cohortOut");
    wrap.innerHTML = "";
    if (!app.cohort.length) { wrap.appendChild(h("p", "muted", "No cohort yet. Ask for patients above, or press Generate.")); $("exportBtn").disabled = true; return; }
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
      b.setAttribute("aria-label", "Open " + p.id + " in the left model");
      b.addEventListener("click", function () { openInLab(p); });
      td.appendChild(b); r.appendChild(td);
      tb.appendChild(r);
    });
    t.appendChild(tb);
    scroller.appendChild(t);
    wrap.appendChild(scroller);
  }
  function openInLab(p) {
    stop();
    var pA = app.panes[0], m = model(p.condition);
    pA.model = p.condition;
    var r = scenarioForTime(m, p.treatedAtHours);
    pA.scenario = r.scenario; pA.custom = r.custom;
    if (pA.custom) pA.custom.label = p.id + ": treated at " + S.formatTime(p.treatedAtHours);
    if (app.panes[1].model === p.condition) { /* keep pane B as a comparison */ }
    setClock(); buildAll();
    app.pos = Math.min(0.98, app.clock.toPos(p.hoursToPresentation));
    render();
    if ($("lab").scrollIntoView) $("lab").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
  function exportCohort() {
    var bundle = S.toFhirBundle(app.cohort, { seed: app.seed, prompt: $("q").value });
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
  function predictionFor(i) {
    var p = app.panes[i], m = model(p.model), sc = currentScenario(p), lab = m.lab;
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
  function logPrediction(i) {
    var pr = predictionFor(i), list = loadPreds();
    pr.id = "P" + Date.now().toString(36);
    pr.made = new Date().toISOString();
    pr.outcome = null;
    list.unshift(pr);
    var ok = savePreds(list);
    drawPreds(ok ? "Logged: " + pr.claim : "Your browser blocked local storage, so this prediction was not saved.");
  }
  function syncPredBtns() {
    var wrap = $("predBtns");
    if (!wrap) return;
    wrap.innerHTML = "";
    app.panes.forEach(function (p, i) {
      var b = h("button", "cta cta-quiet");
      b.type = "button";
      b.textContent = "Save the " + (i ? "right" : "left") + " forecast";
      b.appendChild(h("span", "cta-sub", model(p.model).label + ", " + currentScenario(p).label.toLowerCase()));
      b.addEventListener("click", function () { logPrediction(i); });
      wrap.appendChild(b);
    });
  }
  function drawPreds(msg) {
    var list = loadPreds(), wrap = $("predOut");
    wrap.innerHTML = "";
    if (msg) { var m = h("p", "note", msg); m.setAttribute("role", "status"); wrap.appendChild(m); }
    var scored = list.filter(function (p) { return p.outcome === "hit" || p.outcome === "miss"; });
    var hits = scored.filter(function (p) { return p.outcome === "hit"; }).length;
    var sum = h("p", "pred-score");
    sum.textContent = list.length
      ? list.length + " logged, " + scored.length + " scored" + (scored.length ? ", " + Math.round(100 * hits / scored.length) + "% matched the outcome" : "") + "."
      : "Nothing saved yet.";
    wrap.appendChild(sum);
    if (!list.length) return;
    var ol = h("ol", "preds");
    list.forEach(function (p) {
      var li = h("li", "pred" + (p.outcome ? " is-" + p.outcome : ""));
      var top = h("p", "pred-claim");
      top.appendChild(h("strong", null, p.condition + ", " + p.scenario.toLowerCase() + ". "));
      top.appendChild(document.createTextNode(p.claim));
      li.appendChild(top);
      var when = h("p", "pred-when muted", "Logged " + new Date(p.made).toLocaleString() + (p.outcome ? ". Scored: " + (p.outcome === "hit" ? "matched" : "did not match") : ". Not scored yet"));
      li.appendChild(when);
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
  function init() {
    initTabs();
    $("askForm").addEventListener("submit", function (e) {
      e.preventDefault(); stop();
      var q = $("q").value.trim();
      if (q) ask(q, { scroll: true });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-q]"), function (b) {
      b.addEventListener("click", function () { $("q").value = b.getAttribute("data-q"); stop(); ask(b.getAttribute("data-q"), { scroll: true }); });
    });
    $("clock").addEventListener("input", function () { stop(); app.pos = $("clock").value / 1000; render(); });
    $("play").addEventListener("click", function () { app.playing ? stop() : play(); });
    $("reset").addEventListener("click", function () { stop(); app.pos = 0; render(); });
    $("motion").addEventListener("click", function () {
      var off = document.body.classList.toggle("no-motion");
      $("motion").setAttribute("aria-pressed", off ? "true" : "false");
      $("motion").textContent = off ? "Turn animation on" : "Turn animation off";
    });
    $("view3d").addEventListener("click", function () {
      use3d = !use3d;
      try { localStorage.setItem("sim-view", use3d ? "3d" : "flat"); } catch (e) { /* storage blocked */ }
      rebuildAnatomy();
    });
    document.addEventListener("sim3d:ready", rebuildAnatomy);
    if (reduceMotion) {
      document.body.classList.add("no-motion");
      $("motion").setAttribute("aria-pressed", "true");
      $("motion").textContent = "Turn animation on";
    }
    $("genBtn").addEventListener("click", function () {
      var s = parseInt($("seed").value, 10);
      app.seed = isFinite(s) ? s : 7;
      runCohort(S.parsePrompt($("cohortQ").value || "20 patients with intussusception or midgut volvulus"));
    });
    $("exportBtn").addEventListener("click", exportCohort);
    $("clearPreds").addEventListener("click", function () {
      if (window.confirm("Clear every logged prediction in this browser?")) { savePreds([]); drawPreds(); }
    });

    var start = "Intussusception vs midgut volvulus";
    var m = /^#q=(.*)$/.exec(location.hash || "");
    if (m) { try { start = decodeURIComponent(m[1]); } catch (e) { /* keep default */ } }
    $("q").value = start;
    ask(start, { quiet: true, keepHash: !m });
    drawCohort();
    drawPreds();
    syncViewBtn();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
