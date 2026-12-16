/*
 * Condition model: acute occlusion of the left anterior descending (LAD) coronary artery
 * (anterior ST-elevation myocardial infarction).
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var U = S.util, H = 1, DAY = 24;

  // Wavefront of cell death, from the inner wall outward: starts about 20 to 30 minutes
  // after the artery closes and is largely complete by about 6 hours.
  function necrosisAt(t) { return 0.9 * U.logRamp(t, 0.4, 6); }

  function course(sc) {
    var T = sc.treatAt;
    return { T: T, final: T == null ? null : necrosisAt(T) };
  }

  var BASE_EVENTS = [
    { t: 0, kind: "symptom", text: "A clot blocks the LAD. Crushing chest pain, sweating, nausea" },
    { t: 1 / 60, kind: "milestone", text: "Within a minute, the septum and apex stop contracting" },
    { t: 0.1, kind: "test", text: "ECG: tall, peaked (hyperacute) T waves" },
    { t: 0.25, kind: "test", text: "ECG: ST elevation in V1 to V4" },
    { t: 0.4, kind: "warning", text: "Irreversible muscle death begins at the inner wall" },
    { t: 1.5, kind: "test", text: "High-sensitivity troponin starts to rise" },
    { t: 3, kind: "warning", text: "Muscle death spreads toward the outer wall" },
    { t: 6, kind: "warning", text: "Most of the territory at risk is dead" },
    { t: 12, kind: "test", text: "ECG: Q waves form" },
    { t: 24, kind: "test", text: "Troponin near its peak" },
    { t: 2 * DAY, kind: "warning", text: "Breathless, fluid in the lungs: the pump is failing" },
    { t: 3 * DAY, kind: "warning", text: "Days 3 to 14: highest risk of wall rupture (rare)" },
    { t: 21 * DAY, kind: "warning", text: "Thin scar; risk of aneurysm and clot at the apex" },
    { t: 42 * DAY, kind: "milestone", text: "Scar has matured" }
  ];

  S.register({
    id: "lad",
    label: "LAD occlusion",
    organ: "heart",
    system: "heart",
    regions: ["heart"],
    keywords: ["\\blad\\b", "left anterior descending", "anterior (stemi|mi|infarct)", "heart attack", "stemi", "myocardial infarction", "heart blockage"],
    codes: [{ code: "I21.02", display: "ST elevation (STEMI) myocardial infarction involving left anterior descending coronary artery" }],
    region: "Left anterior descending artery; septum, front wall and apex of the left ventricle",
    mechanism: "A clot forms on a ruptured plaque and closes the LAD. The muscle it feeds stops squeezing within a minute and starts to die within about half an hour, from the inner wall outward.",
    diff: {
      who: "Adults with coronary risk factors: smoking, diabetes, high cholesterol, high blood pressure",
      onset: "Sudden, over minutes",
      symptoms: "Crushing chest pain, sweating, breathlessness, nausea",
      exam: "Often few signs early; signs of pump failure if the infarct is large",
      test: "12-lead ECG within minutes, then troponin and coronary angiography",
      sign: "ST elevation in the front-facing leads (V1 to V4)",
      treatment: "Open the artery fast: PCI with a stent, or clot-dissolving drugs when PCI is far away",
      clock: "Minutes to hours: death of muscle starts at about 20 to 30 minutes, largely complete by about 6 hours",
      ifDelayed: "Bigger scar, heart failure, rhythm problems, aneurysm"
    },

    pair: "mvp",
    lab: {
      graph: {
        nodes: [
          { id: "clot", col: 0, label: "Clot blocks the LAD", lvl: function (s) { return s.view.occluded ? 1 : 0; } },
          { id: "isch", col: 1, label: "Septum and apex starved of oxygen", lvl: function (s) { return s.view.ischemic ? 1 : 0; } },
          { id: "pain", col: 2, label: "Chest pain; adrenaline surge", lvl: function (s, t) { return s.view.ischemic && t < 6 ? 1 : 0; } },
          { id: "wall", col: 2, label: "Wall stops squeezing", lvl: function (s) { return 1 - s.view.motion; } },
          { id: "dead", col: 2, label: "Muscle cells die", lvl: function (s) { return U.ramp(s.view.dead, 0.02, 0.6); } },
          { id: "hr", col: 3, label: "Heart rate and pressure up", lvl: function (s, t) { return s.view.ischemic && t < 6 ? 1 : 0; } },
          { id: "ef", col: 3, label: "Ejection fraction falls", lvl: function (s) { return U.ramp(62 - s.view.ef, 5, 25); } },
          { id: "trop", col: 3, label: "Troponin leaks into blood", lvl: function (s, t) { return s.view.dead > 0.02 && t > 1 && t < 14 * 24 ? 1 : 0; } },
          { id: "ecg", col: 3, label: "ST elevation, then Q waves", lvl: function (s) { return s.ecg === "normal" ? 0 : (s.ecg === "tinv" ? 0.4 : 1); } },
          { id: "lungs", col: 4, label: "Fluid backs into lungs", lvl: function (s) { return s.view.ef < 42 ? 1 : 0; } },
          { id: "scar", col: 4, label: "Scar, aneurysm risk", lvl: function (s, t) { return t > 7 * 24 ? U.ramp(s.view.dead, 0.1, 0.6) : 0; } }
        ],
        links: [
          ["clot", "isch", "The LAD feeds the septum, front wall and apex"],
          ["isch", "pain", "Starved muscle signals pain; the body releases adrenaline"],
          ["isch", "wall", "Without oxygen, muscle stops contracting within a minute"],
          ["isch", "dead", "After about 20 to 30 minutes, cells start to die"],
          ["isch", "ecg", "Injured muscle changes the heart's electrical signal"],
          ["pain", "hr", "Adrenaline speeds the heart and raises pressure"],
          ["wall", "ef", "Less muscle squeezing means less blood pumped per beat"],
          ["dead", "trop", "Dying cells release troponin"],
          ["ef", "lungs", "The weak left ventricle backs blood up into the lungs"],
          ["dead", "scar", "Dead muscle is replaced by thin scar over weeks"]
        ]
      },
      patient: "58-year-old",
      anatomy: "heart",
      clock: { min: 1 / 60, max: 42 * DAY, log: true },
      metric: { label: "Muscle lost in the LAD territory", unit: "%", max: 100 },
      scenarios: [
        { id: "m60", label: "Artery opened at 60 min", treatAt: 1 },
        { id: "h3", label: "Artery opened at 3 hours", treatAt: 3 },
        { id: "h12", label: "Artery opened at 12 hours", treatAt: 12 },
        { id: "none", label: "Artery never opened", treatAt: null }
      ],
      defaultScenario: "m60",

      state: function (t, sc) {
        var c = course(sc);
        var reperfused = c.T != null && t >= c.T;
        var dead = reperfused ? c.final : necrosisAt(t);
        var ischemic = !reperfused;
        // Salvaged muscle stays stunned for days, then recovers over about two weeks.
        var motion = reperfused ? (1 - dead) * U.ramp(t, c.T + DAY, c.T + 14 * DAY) : 0;
        var ef = Math.round(62 - 30 * (1 - motion) * U.lerp(0.55, 1, dead));
        var failing = ef < 42 && t > 6;

        // Troponin, as a multiple of the upper reference limit. Peaks earlier after reperfusion.
        var peak = reperfused ? 12 : 24;
        var size = c.T != null && t >= c.T ? c.final : necrosisAt(Math.min(t, 24));
        var amp = 15 + 700 * size;
        var trop = amp * U.logRamp(t, 0.75, peak) * (t > peak ? Math.exp(-(t - peak) / (3.5 * DAY)) : 1);

        var ecg;
        if (t < 0.15) ecg = "hyperacute";
        else if (ischemic) ecg = dead > 0.3 && t > 8 ? (t > 3 * DAY ? "q-tinv" : "ste-q") : "ste";
        else if (t < c.T + 1.5) ecg = "ste";
        else ecg = c.final > 0.3 ? "q-tinv" : "tinv";

        var stage;
        if (reperfused) stage = t < c.T + DAY ? "Artery open; salvaged muscle stunned" : (motion > 0.5 * (1 - dead) ? "Salvaged muscle squeezing again" : "Recovering; scar forming");
        else if (t < 0.4) stage = "Ischemic but still alive";
        else if (dead < 0.6) stage = "Dying from the inner wall outward";
        else if (t < 3 * DAY) stage = "Infarct complete";
        else stage = "Scar forming";

        return {
          stage: stage,
          view: { kind: "lad", ischemic: ischemic, dead: dead, motion: motion, reperfused: reperfused, occluded: !reperfused, ef: ef },
          ecg: ecg,
          vitals: {
            hr: Math.round(ischemic && t < 6 ? 96 : (failing ? 104 : 76)),
            sbp: Math.round(ischemic && t < 6 ? 148 : (failing ? 102 : 128)),
            rr: Math.round(failing ? 24 : (ischemic && t < 6 ? 20 : 16)),
            spo2: failing ? 92 : 97
          },
          markers: [
            { label: "Ejection fraction", value: ef + "%" },
            { label: "Troponin", value: trop < 1 ? "normal" : Math.round(trop) + "x upper limit" }
          ],
          metric: Math.round(dead * 100)
        };
      },

      events: function (sc) {
        var c = course(sc);
        if (c.T == null) return BASE_EVENTS.slice();
        var T = c.T;
        var ev = BASE_EVENTS.filter(function (e) { return e.t < T - 0.3; });
        ev.push({ t: T - 0.3, kind: "milestone", text: "In the cath lab" });
        ev.push({ t: T, kind: "treatment", text: "PCI: stent opens the LAD, blood flow restored" });
        ev.push({ t: T + 1.5, kind: "test", text: "ST elevation settles" });
        ev.push({ t: T + 12, kind: "test", text: "Troponin peaks early, a sign of reperfusion" });
        if (c.final > 0.3) ev.push({ t: T + DAY, kind: "test", text: "ECG: Q waves and inverted T waves" });
        else ev.push({ t: T + DAY, kind: "test", text: "ECG: inverted T waves, no deep Q waves" });
        ev.push({ t: T + 14 * DAY, kind: "milestone", text: "Stunned muscle recovers its squeeze" });
        ev.push({ t: T + 28 * DAY, kind: "milestone", text: c.final > 0.5 ? "Large scar; heart failure treatment needed" : (c.final > 0.15 ? "Moderate scar" : "Small scar; pump function close to normal") });
        return ev;
      }
    }
  });
})(typeof window !== "undefined" ? window.SimCore : require("../sim-core.js"));
