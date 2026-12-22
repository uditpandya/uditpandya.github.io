/*
 * Synthetic Patient Simulator: the condition library.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 *
 * Most conditions are written as a short declarative spec, and SimCore.define(spec) turns the
 * spec into a full lab model the page can play on its clock. A spec describes ONE typical patient:
 * how the untreated course runs (key frames on the clock), what treatment does when it comes,
 * and the chain of cause and effect. Every number is a simulator setting chosen to mirror how
 * standard textbooks describe the condition, not a published estimate.
 * The treated outcome of 24 conditions is checked against published patient data (tools/evidence.js). See NOTES.md.
 *
 * Spec fields
 *   id, label, system, region      system: one of S.SYSTEMS; region: a body region key or a list
 *   patient                        "62-year-old man"
 *   sex                            "f" or "m" (optional; "f" shows the female pelvis)
 *   keywords, code                 regex strings for the question box; [ICD-10 code, display]
 *   where, mechanism               one sentence each
 *   facts                          { who, onset, symptoms, exam, test, sign, treatment, clock, ifDelayed, mimics }
 *   clock                          { max: hours, log: true|false }
 *   harm                           { label } the 0 to 100 measure drawn on the trend chart
 *   course                         [{ t, hr, sbp, rr, spo2, temp, harm, stage, ecg? }] untreated key frames
 *   markers                        [{ label, unit, at: [[t, v]], after, digits }]
 *   events                         [[t, kind, text]] untreated; kind: symptom|test|warning|milestone|treatment
 *   baseline                       { hr, sbp, rr, spo2, temp } where vital signs settle after recovery
 *                                    (max is extended when recovery from the latest treatment would run past it)
 *   treat                          { name, short, at: [hours], recover, keep, events: [[dt, kind, text]],
 *                                    stages: [[dt, text]], ecg }
 *   chain                          [{ label, at, why, row? }] cause and effect, in order
 */
(function (S) {
  "use strict";
  var U = S.util;

  S.SYSTEMS = [
    { id: "heart", label: "Heart and vessels" },
    { id: "lungs", label: "Lungs and airway" },
    { id: "brain", label: "Brain and nerves" },
    { id: "gut", label: "Belly" },
    { id: "infection", label: "Infection and immune" },
    { id: "metabolic", label: "Hormones and metabolism" },
    { id: "toxic", label: "Poisoning and environment" },
    { id: "women", label: "Pregnancy, women's and men's health" },
    { id: "children", label: "Children and newborns" },
    { id: "blood", label: "Blood and cancer" }
  ];
  S.REGIONS = ["brain", "spine", "eyes", "throat", "airway", "lungs", "heart", "aorta", "pulmonary", "arteries", "veins",
    "legs", "arms", "liver", "gallbladder", "pancreas", "spleen", "stomach", "esophagus", "smallbowel", "colon", "appendix",
    "kidneys", "adrenals", "bladder", "thyroid", "pituitary", "uterus", "ovaries", "testes", "muscles", "skin", "blood", "bones", "whole"];
  var KINDS = { symptom: 1, test: 1, warning: 1, milestone: 1, treatment: 1 };
  var VITALS = ["hr", "sbp", "rr", "spo2", "temp"];

  // Interpolate a value through key frames [[t, v]], on log time when the clock is log.
  function interp(frames, t, log) {
    if (!frames.length) return null;
    if (t <= frames[0][0]) return frames[0][1];
    for (var i = 1; i < frames.length; i++) {
      var a = frames[i - 1], b = frames[i];
      if (t <= b[0]) {
        if (b[0] === a[0]) return b[1];
        var k = log && a[0] > 0 ? (Math.log(t) - Math.log(a[0])) / (Math.log(b[0]) - Math.log(a[0])) : (t - a[0]) / (b[0] - a[0]);
        k = k * k * (3 - 2 * k);
        return a[1] + (b[1] - a[1]) * k;
      }
    }
    return frames[frames.length - 1][1];
  }
  function lastAt(list, t, key) {
    var out = null;
    for (var i = 0; i < list.length; i++) if (list[i][key] <= t) out = list[i];
    return out;
  }
  function fmt(v, digits) {
    if (v == null) return "";
    return digits ? String(U.round(v, digits)) : String(Math.round(v));
  }

  function check(spec) {
    var e = [];
    ["id", "label", "system", "region", "patient", "where", "mechanism", "facts", "clock", "harm", "course", "baseline", "treat", "chain", "events"].forEach(function (k) {
      if (spec[k] == null) e.push("missing " + k);
    });
    if (e.length) return e;
    if (!S.SYSTEMS.some(function (s) { return s.id === spec.system; })) e.push("unknown system " + spec.system);
    [].concat(spec.region).forEach(function (r) { if (S.REGIONS.indexOf(r) < 0) e.push("unknown region " + r); });
    var last = -1;
    spec.course.forEach(function (f, i) {
      if (!(f.t >= last)) e.push("course out of order at " + i);
      last = f.t;
      VITALS.concat(["harm"]).forEach(function (k) { if (typeof f[k] !== "number") e.push("course[" + i + "]." + k + " missing"); });
      if (f.harm < 0 || f.harm > 100) e.push("course[" + i + "].harm out of range");
    });
    if (!spec.course[0] || !spec.course[0].stage) e.push("first course frame needs a stage");
    spec.events.forEach(function (ev, i) { if (!KINDS[ev[1]]) e.push("events[" + i + "] bad kind " + ev[1]); });
    (spec.treat.events || []).forEach(function (ev, i) { if (!KINDS[ev[1]]) e.push("treat.events[" + i + "] bad kind " + ev[1]); });
    if (!spec.treat.at || !spec.treat.at.length) e.push("treat.at needs at least one time");
    spec.treat.at.forEach(function (T) { if (T > spec.clock.max) e.push("treat.at " + T + " beyond clock"); });
    VITALS.forEach(function (k) { if (typeof spec.baseline[k] !== "number") e.push("baseline." + k + " missing"); });
    if (spec.chain.length < 3) e.push("chain needs at least 3 steps");
    spec.course.forEach(function (f, i) { if (f.ecg && S.ECG_PATTERNS.indexOf(f.ecg) < 0) e.push("course[" + i + "].ecg unknown " + f.ecg); });
    if (spec.treat.ecg && S.ECG_PATTERNS.indexOf(spec.treat.ecg) < 0) e.push("treat.ecg unknown " + spec.treat.ecg);
    return e;
  }

  function define(spec) {
    var errs = check(spec);
    if (errs.length) throw new Error("Condition " + (spec.id || "?") + ": " + errs.join("; "));
    var log = spec.clock.log !== false;
    var C = spec.course, Tr = spec.treat;
    var frames = {};
    VITALS.concat(["harm"]).forEach(function (k) { frames[k] = C.map(function (f) { return [f.t, f[k]]; }); });
    var stages = C.filter(function (f) { return f.stage; });
    var ecgs = C.filter(function (f) { return f.ecg; });
    var regions = [].concat(spec.region);
    var recover = Tr.recover || 24, keep = Tr.keep == null ? 0.3 : Tr.keep;
    var deathAt = null;
    C.forEach(function (f) { if (deathAt == null && f.hr === 0 && f.sbp === 0) deathAt = f.t; });
    // The clock runs long enough for the latest treatable patient to finish recovering. Stopping sooner reads the outcome
    // halfway through recovery, which makes late treatment look worse than its own settings say.
    var clockMax = Math.max(spec.clock.max, C[C.length - 1].t + recover);

    function untreated(k, t) { return interp(frames[k], t, log); }

    var scenarios = Tr.at.map(function (T) {
      return { id: "t" + String(T).replace(".", "_"), label: (Tr.short || "Treated") + " at " + S.formatTime(T), treatAt: T };
    });
    scenarios.push({ id: "none", label: "Never treated", treatAt: null });

    function state(t, sc) {
      var T = sc.treatAt, treated = T != null && t >= T && (deathAt == null || T < deathAt);
      var k = treated ? U.ramp(t, T, T + recover) : 0;
      var vit = {};
      VITALS.forEach(function (key) {
        var at = untreated(key, treated ? T : t);
        var to = (Tr.vitals && Tr.vitals[key] != null) ? Tr.vitals[key] : spec.baseline[key];
        vit[key] = at + (to - at) * k;
      });
      var hT = untreated("harm", treated ? T : t);
      var harm = treated ? hT * U.lerp(1, keep, k) : hT;
      var stage;
      if (treated) {
        var ts = (Tr.stages || [[0, "Treated"]]).filter(function (s) { return s[0] <= t - T; });
        stage = (ts[ts.length - 1] || Tr.stages[0])[1];
      } else stage = lastAt(stages, t, "t").stage;
      var ecg = null;
      if (ecgs.length) ecg = treated && Tr.ecg && t > T + Math.min(1, recover / 4) ? Tr.ecg : lastAt(ecgs, treated ? T : t, "t").ecg;
      var dead = !treated && deathAt != null && t >= deathAt;
      var markers = (spec.markers || []).map(function (m) {
        var v0 = interp(m.at, treated ? T : t, log), v = treated && m.after != null ? v0 + (m.after - v0) * k : v0;
        return { label: m.label, value: fmt(v, m.digits) + (m.unit ? " " + m.unit : "") };
      });
      var temp = U.round(vit.temp, 1);
      return {
        stage: stage,
        ecg: ecg,
        view: {
          kind: "body", id: spec.id, regions: regions, sex: spec.sex || null,
          harm: harm / 100, active: !treated && !dead && t > 0, treated: treated, healing: k, dead: dead,
          t: t, tEff: treated ? T : t, hr: Math.round(vit.hr), rr: Math.round(vit.rr), spo2: Math.round(vit.spo2), sbp: Math.round(vit.sbp)
        },
        vitals: {
          hr: Math.round(vit.hr), sbp: Math.round(vit.sbp), rr: Math.round(vit.rr), spo2: Math.round(vit.spo2),
          temp: temp
        },
        markers: markers,
        metric: Math.round(harm)
      };
    }

    function events(sc) {
      var T = sc.treatAt;
      var base = spec.events.map(function (e) { return { t: e[0], kind: e[1], text: e[2] }; });
      if (T == null || (deathAt != null && T >= deathAt)) return base;
      var ev = base.filter(function (e) { return e.t < T; });
      (Tr.events || [[0, "treatment", Tr.name]]).forEach(function (e) { ev.push({ t: T + e[0], kind: e[1], text: e[2] }); });
      return ev;
    }

    // Cause and effect: each step lights when the untreated process reaches it, and fades as care works.
    var nodes = spec.chain.map(function (c, i) {
      return {
        id: "n" + i, col: c.row != null ? c.row : i, label: c.label,
        lvl: function (s, t) {
          var V = s.view;
          if (V.tEff < c.at) return 0;
          return V.treated ? 1 - 0.75 * V.healing : 1;
        }
      };
    });
    var links = [];
    spec.chain.forEach(function (c, i) {
      if (i === 0) return;
      var from = c.from != null ? c.from : (c.row != null ? lastRowBefore(spec.chain, c.row) : i - 1);
      links.push(["n" + from, "n" + i, c.why || ""]);
    });
    function lastRowBefore(chain, row) {
      for (var j = chain.length - 1; j >= 0; j--) if ((chain[j].row != null ? chain[j].row : j) === row - 1) return j;
      return 0;
    }

    var f = spec.facts;
    S.SPEC_KEEP[spec.id] = keep;
    S.register({
      id: spec.id,
      label: spec.label,
      system: spec.system,
      regions: regions,
      sex: spec.sex || null,
      organ: regions[0],
      keywords: spec.keywords || [],
      codes: spec.code ? [{ code: spec.code[0], display: spec.code[1] }] : [],
      region: spec.where,
      mechanism: spec.mechanism,
      blurb: spec.blurb || f.sign,
      diff: { who: f.who, onset: f.onset, symptoms: f.symptoms, exam: f.exam, test: f.test, sign: f.sign, treatment: f.treatment, clock: f.clock, ifDelayed: f.ifDelayed, mimics: f.mimics },
      hasEcg: ecgs.length > 0,
      lab: {
        graph: { nodes: nodes, links: links },
        patient: spec.patient,
        anatomy: "body",
        clock: { min: log ? Math.max(1 / 60, spec.clock.min || 1 / 60) : (spec.clock.min || 0), max: clockMax, log: log },
        metric: { label: spec.harm.label, unit: "%", max: 100 },
        scenarios: scenarios,
        defaultScenario: scenarios[Math.min(Tr.default || 0, scenarios.length - 2)].id,
        treatment: Tr.name,
        state: state,
        events: events
      }
    });
  }

  S.SPEC_KEEP = {};       // the share of harm that stays after treatment, by condition
  S.define = define;
  S.checkSpec = check;
  S.ECG_PATTERNS = ["normal", "tachy", "brady", "af", "svt", "vt", "vf", "flat", "chb", "wide", "peaked", "ste", "std", "tinv", "low", "ste-q", "q-tinv"];
  if (typeof module !== "undefined" && module.exports) module.exports = S;
})(typeof window !== "undefined" ? window.SimCore : require("./sim-core.js"));
