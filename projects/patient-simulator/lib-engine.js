/*
 * Synthetic Patient Simulator: the case engine.
 * Turns any registered condition model (SimCore.MODELS[id]) into a playable case:
 * a patient arrives, every action costs time, and the model's own course decides the outcome.
 * No drug-level physiology here. The single decision that matters is how fast you recognise and treat.
 * Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.LibEngine = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var Physio = typeof module === "object" && module.exports ? require("./physio.js") : (typeof self !== "undefined" ? self : this).Physio;
  var Chem = typeof module === "object" && module.exports ? require("./chem.js") : (typeof self !== "undefined" ? self : this).Chem;

  var ECG = {
    normal: "normal rhythm", tachy: "fast regular rhythm", brady: "slow rhythm", af: "atrial fibrillation", svt: "fast narrow rhythm",
    vt: "ventricular tachycardia", vf: "ventricular fibrillation", flat: "no electrical activity", chb: "complete heart block",
    wide: "wide QRS complexes", peaked: "peaked T waves", ste: "ST elevation", std: "ST depression", tinv: "inverted T waves",
    low: "low-voltage complexes", "ste-q": "ST elevation with Q waves", "q-tinv": "Q waves and inverted T waves", hyperacute: "tall, hyperacute T waves"
  };
  function ecgLabel(code) { return code ? (ECG[code] || code) : null; }

  // Hours to plain words. Short spans in minutes, long ones in days or years.
  function fmtT(h) {
    if (h == null || !isFinite(h)) return "never";
    var a = Math.abs(h), s;
    if (a < 0.5 / 3600) return "0 min";
    if (a < 1 / 60) s = Math.max(1, Math.round(a * 3600)) + " s";
    else if (a < 1.5) s = Math.round(a * 60) + " min";
    else if (a < 48) s = (Math.round(a * 10) / 10) + " h";
    else if (a < 24 * 60) s = (Math.round(a / 24 * 10) / 10) + " days";
    else if (a < 24 * 365.25 * 2) s = Math.round(a / (24 * 30.44)) + " months";
    else s = (Math.round(a / (24 * 365.25) * 10) / 10) + " years";
    return (h < 0 ? "-" : "") + s;
  }

  var SHORT = { lad: "Stent (PCI)", intussusception: "Air enema", midgut: "Surgery", sigmoid: "Scope" };

  function plan(m) {
    var L = m.lab, max = L.metric.max || 100;
    var invert = /blood flow/i.test(L.metric.label);
    function bad(s) { var v = s.metric / max; return Math.max(0, Math.min(1, invert ? 1 - v : v)); }
    var treat = L.scenarios.filter(function (s) { return s.treatAt != null && !s.variant; }).sort(function (a, b) { return a.treatAt - b.treatAt; });
    var watchOnly = L.scenarios.some(function (s) { return !!s.variant; }) || !treat.length;
    var tMax = L.clock.max, base = L.events({ treatAt: null });
    var P = { invert: invert, bad: bad, watchOnly: watchOnly, tMax: tMax, tMin: L.clock.min || 0, log: !!L.clock.log, treatment: L.treatment || m.diff.treatment };
    P.short = SHORT[m.id] || (treat.length ? treat[0].label.replace(/\s+(at|in)\s+.*$/i, "") : "Treatment");
    if (watchOnly) return P;
    var T1 = treat[0].treatAt, firstTest = Infinity;
    base.forEach(function (e) { if (e.kind === "test" && e.t < firstTest) firstTest = e.t; });
    var t0 = Math.min(firstTest, 0.6 * T1);
    if (!(t0 > 0)) t0 = 0.3 * T1;
    var B = T1 - t0;
    P.t0 = t0; P.budget = B;
    P.dur = { exam: 0.15 * B, bloods: 0.2 * B, key: 0.35 * B, prep: 0.2 * B, support: 0.04 * B };
    P.step = 0.25 * B;
    P.bench = treat.map(function (s) { return { label: s.label, treatAt: s.treatAt, final: bad(L.state(tMax, { treatAt: s.treatAt })) }; });
    P.never = bad(L.state(tMax, { treatAt: null }));
    return P;
  }

  // The untreated course (or any scenario) sampled for the chart.
  function curve(m, sc, n) {
    var L = m.lab, P = plan(m), out = [], a = Math.max(P.tMin, 1e-3), b = P.tMax, i, t;
    n = n || 72;
    for (i = 0; i <= n; i++) {
      t = P.log ? a * Math.pow(b / a, i / n) : P.tMin + (b - P.tMin) * i / n;
      out.push({ t: t, v: P.bad(L.state(t, sc)) });
    }
    return out;
  }

  // The same condition in a changed patient, on the wall clock. Before treatment the disease clock runs at the speed the
  // physiology gives this patient with no support; after treatment recovery follows its own course. For the typical patient
  // the two clocks are the same. Returns tau(t), its inverse wall(tau), and the disease-clock time of treatment.
  function path(m, pf, pt, ref, treatAt) {
    if (!pt || !pt.changed) return { tau: function (t) { return t; }, wall: function (x) { return x; }, tauTreat: treatAt, changed: false };
    var L = m.lab, P = plan(m), a = Math.max(P.tMin, 1e-3), b = P.tMax, n = 240, ts = [a], taus = [a], tauTreat = null, i, t0, t1, tau, v;
    function sp(x) { var s = L.state(x, { treatAt: null }); return Physio.compute(pf, pt, s, ref, Physio.NONE, { bad: P.bad(s) }).speed; }
    for (i = 0; i < n; i++) {
      t0 = ts[i]; t1 = P.log ? a * Math.pow(b / a, (i + 1) / n) : a + (b - a) * (i + 1) / n; tau = taus[i];
      if (treatAt != null && tauTreat == null && treatAt <= t0) tauTreat = tau;
      if (tauTreat != null) tau += t1 - t0;
      else { v = sp(tau); if (treatAt != null && treatAt < t1) { tau += (treatAt - t0) * v; tauTreat = Math.min(tau, b); tau += t1 - treatAt; } else tau += (t1 - t0) * v; }
      ts.push(t1); taus.push(Math.min(tau, b));
    }
    function interp(xs, ys, x) { if (x <= xs[0]) return ys[0] - (xs[0] - x); var j; for (j = 1; j < xs.length; j++) if (x <= xs[j]) return xs[j] > xs[j - 1] ? ys[j - 1] + (ys[j] - ys[j - 1]) * (x - xs[j - 1]) / (xs[j] - xs[j - 1]) : ys[j - 1]; return ys[ys.length - 1]; }
    return { tau: function (t) { return Math.max(0, interp(ts, taus, t)); }, wall: function (x) { return Math.max(0, interp(taus, ts, x)); }, tauTreat: tauTreat, changed: true };
  }

  function hash(str) { var h = 2166136261, i; for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  // Three look-alikes for a mystery case: same system first, then anything sharing a region.
  function lookalikes(m, S, seed) {
    var pool = S.ORDER.map(function (id) { return S.MODELS[id]; }).filter(function (x) { return x.id !== m.id; });
    function score(x) {
      var s = x.system === m.system ? 2 : 0;
      x.regions.forEach(function (r) { if (m.regions.indexOf(r) >= 0) s += 1; });
      return s + (hash(x.id + "|" + m.id + "|" + (seed || 0)) % 1000) / 1000;
    }
    var pick = pool.map(function (x) { return { x: x, s: score(x) }; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3).map(function (o) { return o.x.id; });
    pick.push(m.id);
    return pick.sort(function (a, b) { return hash(a + (seed || 0)) - hash(b + (seed || 0)); });
  }

  function create(m, S, opts) {
    opts = opts || {};
    var L = m.lab, P = plan(m);
    if (P.watchOnly) return null;
    var pf = Physio.profile(m.id), pt = opts.patient || Physio.patient(L.patient), ref = L.state(P.tMax, { treatAt: P.bench[0].treatAt }).vitals;
    // Two clocks. t is the clock on the wall. tau is how far the disease has run: support can slow it, the wrong support can speed it.
    var g = {
      model: m, plan: P, profile: pf, patient: pt, ref: ref, t: P.t0, tau: P.t0, treatAt: null, tauTreat: null, did: { exam: null, bloods: null, key: null },
      sup: { o2: 0, vent: 0, fluid: 0, press: 0, blood: 0 }, used: {}, feed: [], track: [], over: null, wrong: [], mystery: !!opts.mystery, solved: !opts.mystery,
      choices: opts.mystery ? lookalikes(m, S, opts.seed) : null
    };
    var seen = {};
    function sc() { return { treatAt: g.tauTreat }; }
    function state(tau) { return L.state(tau == null ? g.tau : tau, sc()); }
    function isDead(s) { return !!(s.view && s.view.dead === true); }
    function push(t, kind, text) { if (seen[kind + text]) return; seen[kind + text] = 1; g.feed.push({ t: t, kind: kind, text: text }); }
    function physio(tau, sup) { var s = state(tau); return Physio.compute(pf, pt, s, ref, sup || g.sup, { bad: P.bad(s) }); }
    function speed() { return g.tauTreat != null ? 1 : physio(g.tau).speed; }      // once the cause is treated, recovery follows its own course
    function mark() { g.track.push({ t: g.t, v: P.bad(state()) }); }
    g.setPatient = function (p) { pt = p; g.patient = p; };        // a changed patient takes effect from this moment on

    // Move the wall clock. The disease clock follows at its current speed. Story events surface when the disease reaches them.
    function advance(to) {
      if (g.over) return;
      var from = g.t, tau0 = g.tau, n = 16, i, dt = (to - from) / n, treated = g.tauTreat != null, stamps = [[tau0, from]];
      for (i = 0; i < n && !g.over; i++) {
        var step = dt * speed();
        if (g.tau + step >= P.tMax) { g.t += dt * (P.tMax - g.tau) / step; g.tau = P.tMax; g.over = "end"; }
        else { g.tau += step; g.t += dt; }
        if (isDead(state())) g.over = "died";
        stamps.push([g.tau, g.t]); mark();
      }
      function wall(tau) { for (var j = 1; j < stamps.length; j++) if (tau <= stamps[j][0]) { var a = stamps[j - 1], b = stamps[j]; return b[0] > a[0] ? a[1] + (b[1] - a[1]) * (tau - a[0]) / (b[0] - a[0]) : b[1]; } return g.t; }
      L.events(sc()).forEach(function (e) {
        if (e.t <= tau0 || e.t > g.tau) return;
        if (e.kind === "test" && !treated) return;
        push(wall(e.t), e.kind, e.text);
      });
      g.feed.sort(function (a, b) { return a.t - b.t; });
      if (g.over === "died") push(g.t, "warning", state().stage);
    }

    function act(kind, arg) {
      if (g.over) return { ok: false };
      var s, txt;
      if (kind === "exam" || kind === "bloods" || kind === "key") {
        if (g.did[kind] != null) return { ok: false };
        advance(g.t + P.dur[kind]);
        g.did[kind] = g.t;
        if (g.over === "died") return { ok: true };
        s = state();
        if (kind === "exam") push(g.t, "result", "Exam: " + m.diff.exam);
        else if (kind === "bloods") {
          var p0 = physio(g.tau, Physio.NONE);
          txt = Chem.markers(s.markers, pt, pt.changed ? Chem.compute(pf, pt, s, p0, { bad: P.bad(s) }) : null).map(function (k) { return k.label + " " + k.value; }).join("; ");
          if (s.ecg) txt += (txt ? "; " : "") + "ECG: " + ecgLabel(s.ecg);
          push(g.t, "result", "Bedside tests: " + (txt || "nothing specific"));
        } else {
          push(g.t, "result", m.diff.test + ". Finding: " + m.diff.sign);
          L.events({ treatAt: null }).filter(function (e) { return e.kind === "test" && e.t <= g.tau; }).slice(-2).forEach(function (e) { push(g.t, "test", e.text); });
        }
        return { ok: true };
      }
      if (kind === "support") {                                     // arg = { key, level }
        var def = Physio.SUPPORTS.filter(function (x) { return x.key === arg.key; })[0];
        if (!def || g.sup[arg.key] === arg.level) return { ok: false };
        var up = arg.level > g.sup[arg.key];
        if (up) advance(g.t + P.dur.support);                       // starting something takes hands and minutes; stopping it does not
        if (g.over) return { ok: true };
        g.sup[arg.key] = arg.level; if (arg.level) g.used[arg.key] = Math.max(g.used[arg.key] || 0, arg.level);
        push(g.t, arg.level ? "treatment" : "milestone", def.says[arg.level] + ".");
        mark();
        return { ok: true };
      }
      if (kind === "wait") {
        var next = null;
        L.events(sc()).forEach(function (e) { if (e.t > g.tau + 1e-9 && (e.kind !== "test" || g.tauTreat != null) && (next == null || e.t < next)) next = e.t; });
        advance(g.t + ((next == null ? P.tMax : next) - g.tau) / speed() + 1e-9);
        return { ok: true };
      }
      if (kind === "outcome") { var guard = 0; while (!g.over && guard++ < 60) advance(g.t + (P.tMax - g.tau) / speed() + 1e-9); if (!g.over) g.over = "end"; return { ok: true }; }
      if (kind === "treat") {
        if (g.tauTreat != null) return { ok: false };
        if (g.mystery && !g.solved) {
          if (arg !== m.id) {
            g.wrong.push(arg);
            var other = S.MODELS[arg];
            advance(g.t + P.dur.prep);
            if (!g.over) push(g.t, "warning", "Treated as " + (other ? other.label.toLowerCase() : "something else") + ". No improvement, and time lost.");
            return { ok: true, wrong: true };
          }
          g.solved = true;
        }
        advance(g.t + P.dur.prep);                                  // the treatment takes a moment to set up; the patient can die first
        if (g.over) return { ok: true, late: true };
        g.treatAt = g.t; g.tauTreat = g.tau;
        L.events(sc()).forEach(function (e) { if (e.kind === "treatment" && e.t <= g.tauTreat + 1e-9) push(g.t, e.kind, e.text); });
        g.feed.sort(function (a, b) { return a.t - b.t; });
        mark();
        return { ok: true };
      }
      return { ok: false };
    }

    function result() {
      var end = L.state(P.tMax, sc()), fin = P.bad(end), r = {
        treated: g.tauTreat != null, treatAt: g.treatAt, tauTreat: g.tauTreat, sinceArrival: g.treatAt != null ? g.treatAt - P.t0 : null,
        bought: g.treatAt != null ? g.treatAt - g.tauTreat : g.t - g.tau,
        final: fin, finalText: L.metric.label + ": " + end.metric + (L.metric.unit || ""), stage: end.stage, died: g.over === "died" || isDead(end),
        never: P.never, bench: P.bench, did: g.did, used: g.used, wrong: g.wrong.slice(), confirmed: g.did.key != null && (g.treatAt == null || g.did.key <= g.treatAt)
      };
      if (!r.treated) r.grade = "Not treated";
      else if (g.tauTreat <= P.bench[0].treatAt * 1.02) r.grade = "Fast";
      else if (P.bench[1] && g.tauTreat <= P.bench[1].treatAt) r.grade = "Some delay";
      else if (g.tauTreat <= P.bench[P.bench.length - 1].treatAt) r.grade = "Late";
      else r.grade = "Very late";
      r.saved = Math.max(0, P.never - fin);
      return r;
    }

    // What the monitor is asking for right now, in plain words. Only suggests support that this physiology rewards.
    function need() {
      if (g.over || g.tauTreat != null) return null;
      var p = physio(g.tau, Physio.NONE), k = pf.k;
      if (p.arrest) return null;
      if (p.d0.vent > 0.3 && k.vent >= 0.2 && !g.sup.vent) return { key: "vent", text: "Breathing is failing. Support the airway and breathing while you work." };
      if (p.d0.o2 > 0.2 && (k.o2 >= 0.1 || k.vent >= 0.2) && !g.sup.o2 && !g.sup.vent && !pf.o2harm) return { key: "o2", text: "Oxygen is low. Give oxygen while you work." };
      if (p.d0.perf > 0.25 && k.perf >= 0.3 && (pf.circ === "hypo" || pf.circ === "dist") && !g.sup.fluid) return { key: "fluid", text: "Blood pressure is low. Start fluids while you work." };
      return null;
    }
    function coach() {
      if (g.over) return { step: "outcome", text: "The case has ended. Open the debrief." };
      if (g.tauTreat != null) return { step: "outcome", text: "Treatment is under way. Watch what happens next, or jump to the outcome." };
      var nd = need(); if (nd) return { step: "support", key: nd.key, text: nd.text };
      if (g.did.exam == null) return { step: "exam", text: "Start by examining the patient." };
      if (g.did.key == null) return { step: "key", text: g.mystery && !g.solved ? "Order the confirming test to see the finding." : "Confirm what this is: " + m.diff.test + "." };
      if (g.mystery && !g.solved) return { step: "treat", text: "You have the finding. Decide what this is and treat it." };
      return { step: "treat", text: "Treat now. " + m.diff.clock + "." };
    }

    // The story so far: what the patient noticed before arriving.
    var before = L.events({ treatAt: null }).filter(function (e) { return e.t <= P.t0 && e.kind !== "test"; });
    if (!before.length) before = L.events({ treatAt: null }).slice(0, 1);
    before.forEach(function (e) { push(Math.min(e.t, P.t0), e.kind === "test" ? "symptom" : e.kind, e.text); });
    mark();

    g.state = state; g.act = act; g.result = result; g.coach = coach; g.physio = physio; g.speed = speed; g.advance = advance;
    return g;
  }

  // Region names used by condition models, mapped to mesh names in the body model.
  var ART = ["arteries_abdomen", "arteries_thorax", "arteries_head", "arteries_arm_l", "arteries_arm_r", "arteries_leg_l", "arteries_leg_r", "arteries_pelvis"];
  var VEN = ["veins_abdomen", "veins_thorax", "veins_arm_l", "veins_arm_r", "veins_leg_l", "veins_leg_r", "veins_pelvis"];
  var REGION_KEYS = {
    brain: ["brain", "cerebellum", "brainstem"], spine: ["spinal_cord"], eyes: ["eye_l", "eye_r"],
    throat: ["pharynx", "larynx", "tongue"], airway: ["trachea", "bronchi", "larynx"], lungs: ["lung_l", "lung_r"],
    heart: ["heart", "coronary_arteries"], aorta: ["aorta"], pulmonary: ["pulmonary_vessels"],
    arteries: ["aorta", "carotid_l", "carotid_r", "coronary_arteries"].concat(ART),
    veins: ["vena_cava_inferior", "vena_cava_superior"].concat(VEN),
    legs: ["arteries_leg_l", "arteries_leg_r", "veins_leg_l", "veins_leg_r", "calf_l", "calf_r", "shin_muscles_l", "shin_muscles_r"],
    arms: ["arteries_arm_l", "arteries_arm_r", "veins_arm_l", "veins_arm_r"],
    liver: ["liver"], gallbladder: ["gallbladder"], pancreas: ["pancreas"], spleen: ["spleen"], stomach: ["stomach"],
    esophagus: ["esophagus"], appendix: ["appendix"], smallbowel: ["small_intestine"], colon: ["colon"],
    kidneys: ["kidney_l", "kidney_r"], adrenals: ["adrenal_l", "adrenal_r"], bladder: ["bladder"],
    thyroid: ["larynx", "trachea"], pituitary: ["pituitary"], thymus: ["thymus"], uterus: ["uterus"],
    ovaries: ["ovary_l", "ovary_r", "fallopian_tubes"], testes: ["reproductive"],
    muscles: ["@muscles"], bones: ["@skeleton"], skin: ["skin"], whole: ["skin"],
    blood: ["aorta", "vena_cava_inferior", "vena_cava_superior", "pulmonary_vessels", "spleen"].concat(ART, VEN)
  };
  var REGION_NAMES = {
    brain: "Brain", spine: "Spinal cord", eyes: "Eyes", throat: "Throat", airway: "Airway", lungs: "Lungs", heart: "Heart",
    aorta: "Aorta", pulmonary: "Lung arteries", arteries: "Arteries", veins: "Veins", legs: "Legs", arms: "Arms", liver: "Liver",
    gallbladder: "Gallbladder", pancreas: "Pancreas", spleen: "Spleen", stomach: "Stomach", esophagus: "Esophagus",
    smallbowel: "Small bowel", colon: "Colon", appendix: "Appendix", kidneys: "Kidneys", adrenals: "Adrenal glands",
    bladder: "Bladder", thyroid: "Thyroid (neck)", pituitary: "Pituitary", uterus: "Uterus", ovaries: "Ovaries and tubes", testes: "Testes",
    muscles: "Muscles", skin: "Skin", blood: "Blood", bones: "Bones", whole: "Whole body", thymus: "Thymus"
  };
  function meshesFor(regions) {
    var out = [];
    (regions || []).forEach(function (r) { (REGION_KEYS[r] || []).forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); }); });
    return out;
  }

  return { plan: plan, curve: curve, path: path, create: create, lookalikes: lookalikes, fmtT: fmtT, ecgLabel: ecgLabel, REGION_KEYS: REGION_KEYS, REGION_NAMES: REGION_NAMES, meshesFor: meshesFor };
});
