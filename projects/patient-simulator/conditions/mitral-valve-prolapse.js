/*
 * Condition model: mitral valve prolapse (MVP).
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 * Most people with MVP never progress; the progressive course shows what happens in the minority who do.
 */
(function (S) {
  "use strict";
  var U = S.util, DAY = 24, YEAR = 24 * 365.25;

  var GRADES = ["none", "trace", "mild", "moderate", "severe"];
  function gradeLabel(g) { return GRADES[Math.max(0, Math.min(4, Math.round(g + 0.5)))] ; }

  function course(sc, t) {
    var y = t / YEAR, prog = sc.variant === "progressive";
    var R = sc.treatAt != null ? sc.treatAt / YEAR : null;
    var repaired = R != null && y >= R;
    var mrNat = prog ? 3.4 * U.ramp(y, 6, 22) : 0.2;
    var laNat = prog ? 0.55 * U.ramp(y, 10, 26) : 0;
    var lvNat = prog ? 0.2 * U.ramp(y, 16, 28) : 0;
    var mr = mrNat, la = laNat, lv = lvNat;
    if (repaired) {
      mr = 0.2;
      var laAtR = prog ? 0.55 * U.ramp(R, 10, 26) : 0;
      la = laAtR * (1 - 0.4 * U.ramp(y, R, R + 2));
      lv = (prog ? 0.2 * U.ramp(R, 16, 28) : 0) * (1 - 0.6 * U.ramp(y, R, R + 2));
    }
    var af = prog && !repaired && y >= 24;
    var hf = prog && !repaired && y >= 28;
    return { y: y, mr: mr, la: la, lv: lv, af: af, hf: hf, repaired: repaired, prog: prog };
  }

  S.register({
    id: "mvp",
    label: "Mitral valve prolapse",
    organ: "heart",
    system: "heart",
    regions: ["heart"],
    keywords: ["mitral valve prolapse", "\\bmvp\\b", "prolapse", "mitral"],
    codes: [{ code: "I34.1", display: "Nonrheumatic mitral (valve) prolapse" }],
    region: "Mitral valve, between the left atrium and left ventricle",
    mechanism: "The mitral leaflets are floppy and a little too large. When the ventricle squeezes, they billow back into the left atrium. In most people that is all; in some the valve starts to leak and the leak slowly grows.",
    diff: {
      who: "Often young adults; affects roughly 2 to 3 percent of people",
      onset: "Present for years; often found by chance",
      symptoms: "Usually none; some have palpitations or atypical chest pain",
      exam: "Mid-systolic click, followed by a murmur if the valve leaks",
      test: "Echocardiogram",
      sign: "Leaflet billows more than 2 mm past the valve ring into the left atrium in systole",
      treatment: "Watchful follow-up; valve repair if the leak becomes severe",
      clock: "Years to decades, and in most people it never progresses",
      ifDelayed: "Severe leak, enlarged left atrium, atrial fibrillation, heart failure"
    },

    pair: "lad",
    lab: {
      graph: {
        nodes: [
          { id: "leaf", col: 0, label: "Floppy, oversized leaflets", lvl: function () { return 1; } },
          { id: "billow", col: 1, label: "Leaflets billow into left atrium", lvl: function (s) { return s.view.repaired ? 0 : 1; } },
          { id: "click", col: 2, label: "Mid-systolic click", lvl: function (s) { return s.view.repaired ? 0 : 1; } },
          { id: "leak", col: 2, label: "Valve leaks backward", lvl: function (s) { return U.ramp(s.view.mr, 0.5, 3); } },
          { id: "murmur", col: 3, label: "Murmur after the click", lvl: function (s) { return U.ramp(s.view.mr, 0.6, 1.5); } },
          { id: "la", col: 3, label: "Left atrium stretches", lvl: function (s) { return U.ramp(s.view.la, 0.05, 0.5); } },
          { id: "lv", col: 3, label: "Ventricle overloaded", lvl: function (s) { return U.ramp(s.view.lv, 0.02, 0.18); } },
          { id: "af", col: 4, label: "Atrial fibrillation, stroke risk", lvl: function (s) { return s.view.af ? 1 : 0; } },
          { id: "hf", col: 4, label: "Breathless; heart failure", lvl: function (s) { return s.view.mr >= 2.5 && !s.view.repaired ? 1 : 0; } }
        ],
        links: [
          ["leaf", "billow", "Excess leaflet tissue bulges back when the ventricle squeezes"],
          ["billow", "click", "The click is the slack chordae snapping tight"],
          ["billow", "leak", "In some people the leaflets stop meeting properly"],
          ["leak", "murmur", "Blood squirting backward makes the murmur"],
          ["leak", "la", "Each beat pushes extra blood back into the atrium"],
          ["leak", "lv", "The ventricle must pump the leaked blood again"],
          ["la", "af", "A stretched atrium loses its orderly rhythm"],
          ["lv", "hf", "Over time the overloaded ventricle tires"]
        ]
      },
      patient: "30-year-old at diagnosis",
      anatomy: "heart",
      clock: { min: DAY, max: 35 * YEAR, log: true },
      metric: { label: "Mitral leak (0 none, 4 severe)", unit: "", max: 4 },
      scenarios: [
        { id: "benign", label: "Stays benign (most people)", variant: "benign", treatAt: null },
        { id: "repair", label: "Leak grows; repaired at year 18", variant: "progressive", treatAt: 18 * YEAR },
        { id: "norepair", label: "Leak grows; never repaired", variant: "progressive", treatAt: null }
      ],
      defaultScenario: "repair",

      state: function (t, sc) {
        var c = course(sc, t);
        var stage;
        if (c.repaired) stage = "Valve repaired; heart remodeling back";
        else if (c.hf) stage = "Heart failure from a severe leak";
        else if (c.af) stage = "Severe leak with atrial fibrillation";
        else if (c.mr >= 2.5) stage = "Severe leak; left atrium enlarging";
        else if (c.mr >= 1.5) stage = "Moderate leak";
        else if (c.mr >= 0.6) stage = "Mild leak";
        else stage = "Billowing leaflet, no real leak";
        return {
          stage: stage,
          view: { kind: "mvp", mr: c.mr, la: c.la, lv: c.lv, af: c.af, repaired: c.repaired },
          ecg: c.af ? "af" : "normal",
          vitals: {
            hr: c.af ? 108 : (c.hf ? 92 : 68),
            sbp: c.hf ? 108 : 118,
            rr: c.hf ? 22 : 14,
            spo2: c.hf ? 94 : 98
          },
          markers: [
            { label: "Mitral leak", value: gradeLabel(c.mr) },
            { label: "Left atrium", value: c.la > 0.3 ? "enlarged" : (c.la > 0.1 ? "mildly enlarged" : "normal") }
          ],
          metric: U.round(Math.min(4, c.mr), 1)
        };
      },

      events: function (sc) {
        var Y = YEAR, ev = [
          { t: DAY, kind: "sign", text: "Routine exam: a click in mid-systole" },
          { t: 14 * DAY, kind: "test", text: "Echo: leaflet billows into the left atrium in systole" }
        ];
        if (sc.variant !== "progressive") {
          ev.push({ t: 2 * Y, kind: "milestone", text: "Follow-up echo: no significant leak" });
          ev.push({ t: 10 * Y, kind: "milestone", text: "Still no significant leak; normal heart size" });
          ev.push({ t: 30 * Y, kind: "milestone", text: "Decades later, still benign" });
          return ev;
        }
        var R = sc.treatAt != null ? sc.treatAt : null;
        var prog = [
          { t: 8 * Y, kind: "milestone", text: "A mild leak (mitral regurgitation) appears" },
          { t: 12 * Y, kind: "sign", text: "A murmur now follows the click" },
          { t: 15 * Y, kind: "warning", text: "Moderate leak; left atrium starts to enlarge" },
          { t: 18 * Y - 30 * DAY, kind: "warning", text: "Severe leak; breathless on exertion" },
          { t: 24 * Y, kind: "warning", text: "Atrial fibrillation: irregular, fast heartbeat; stroke risk" },
          { t: 28 * Y, kind: "warning", text: "Left ventricle stretches; heart failure" }
        ];
        prog.forEach(function (e) { if (R == null || e.t < R) ev.push(e); });
        if (R != null) {
          ev.push({ t: R, kind: "treatment", text: "Surgical mitral valve repair" });
          ev.push({ t: R + 30 * DAY, kind: "milestone", text: "Leak gone; breathing back to normal" });
          ev.push({ t: R + 2 * Y, kind: "milestone", text: "Left atrium smaller; normal rhythm holds" });
        }
        return ev;
      }
    }
  });
})(typeof window !== "undefined" ? window.SimCore : require("../sim-core.js"));
