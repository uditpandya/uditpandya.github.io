/*
 * Condition model: midgut volvulus with malrotation (the newborn form of volvulus).
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var U = S.util, M = 1 / 12;

  // The twist chokes the superior mesenteric artery, so blood flow falls fast.
  function perfusionAt(t) { return 1 - 0.92 * U.ramp(t, 0.5, 12); }

  function plan(sc) {
    if (sc.treatAt == null) return null;
    var T = sc.treatAt, p = perfusionAt(T);
    return { T: T, perf: p, outcome: p > 0.7 ? "full" : (p > 0.35 ? "partial" : "extensive") };
  }

  var BASE_EVENTS = [
    { t: 0, kind: "symptom", text: "Feeding well, then sudden green (bilious) vomiting" },
    { t: 1, kind: "symptom", text: "Irritable, refuses feeds" },
    { t: 2.5, kind: "symptom", text: "Vomits green again" },
    { t: 4, kind: "sign", text: "Belly starts to swell" },
    { t: 6, kind: "warning", text: "Blood in stool: the bowel lining is dying" },
    { t: 8, kind: "warning", text: "Pale, mottled skin and a racing heart: shock" },
    { t: 12, kind: "warning", text: "Most of the small bowel is now necrotic" },
    { t: 18, kind: "warning", text: "Without surgery this is fatal" }
  ];

  S.register({
    id: "midgut",
    label: "Midgut volvulus",
    organ: "gut",
    system: "children",
    regions: ["smallbowel"],
    keywords: ["midgut", "mid-gut", "malrotation"],
    codes: [
      { code: "K56.2", display: "Volvulus" },
      { code: "Q43.3", display: "Congenital malformations of intestinal fixation" }
    ],
    region: "Root of the small bowel mesentery, center of the abdomen",
    mechanism: "The bowel never settled into its normal position before birth (malrotation). It hangs on a narrow stalk that can twist around the superior mesenteric artery and cut off blood to most of the small bowel.",
    diff: {
      who: "Mostly newborns, usually in the first month of life",
      onset: "Sudden, in a baby who was feeding well",
      symptoms: "Bilious (green) vomiting: an emergency until proven otherwise",
      exam: "Belly may look normal at first; swelling and tenderness come late",
      test: "Upper GI contrast study; ultrasound",
      sign: "Corkscrew duodenum on contrast; whirlpool sign on ultrasound",
      treatment: "Emergency surgery (Ladd procedure) to untwist the bowel",
      clock: "Hours: the twist chokes off the artery to most of the small bowel",
      ifDelayed: "Loss of most of the small bowel (short bowel syndrome), or death"
    },

    pair: "intussusception",
    lab: {
      graph: {
        nodes: [
          { id: "malrot", col: 0, label: "Malrotation: narrow mesentery", lvl: function () { return 1; } },
          { id: "twist", col: 1, label: "Bowel twists around the SMA", lvl: function (s) { return s.view.twist; } },
          { id: "duo", col: 2, label: "Duodenum kinked", lvl: function (s) { return s.view.twist; } },
          { id: "sma", col: 2, label: "Artery to small bowel choked", lvl: function (s) { return s.view.twist > 0.5 ? 1 : 0; } },
          { id: "vomit", col: 3, label: "Green (bilious) vomiting", lvl: function (s) { return s.view.twist; } },
          { id: "isch", col: 3, label: "Small bowel ischemia", lvl: function (s) { return U.ramp(1 - s.view.perfusion, 0.1, 0.5); } },
          { id: "blood", col: 4, label: "Bloody stool, lactate up", lvl: function (s) { return U.ramp(1 - s.view.perfusion, 0.4, 0.7); } },
          { id: "shock", col: 4, label: "Shock: heart rate up, pressure down", lvl: function (s) { return U.ramp(1 - s.view.perfusion, 0.5, 0.85); } }
        ],
        links: [
          ["malrot", "twist", "A narrow base lets the whole midgut spin on its stalk"],
          ["twist", "duo", "The twist starts at the duodenum"],
          ["twist", "sma", "The SMA and its vein run through the twisted stalk"],
          ["duo", "vomit", "The block is below where bile enters, so the vomit is green"],
          ["sma", "isch", "Most of the small bowel depends on this one artery"],
          ["isch", "blood", "The lining dies first and bleeds"],
          ["isch", "shock", "Fluid loss and toxins from dead bowel drop the blood pressure"]
        ]
      },
      patient: "6-day-old newborn",
      anatomy: "gut",
      clock: { min: 0, max: 120, log: false },
      metric: { label: "Bowel blood flow", unit: "%", max: 100 },
      scenarios: [
        { id: "h3", label: "Surgery at hour 3", treatAt: 3 },
        { id: "h8", label: "Surgery at hour 8", treatAt: 8 },
        { id: "h14", label: "Surgery at hour 14", treatAt: 14 },
        { id: "none", label: "Not treated", treatAt: null }
      ],
      defaultScenario: "h8",

      state: function (t, sc) {
        var pl = plan(sc);
        var treated = pl && t >= pl.T;
        var perf, twist = 1, resected = 0;
        if (!treated) perf = perfusionAt(t);
        else {
          twist = 1 - U.ramp(t, pl.T, pl.T + 1);
          resected = pl.outcome === "full" ? 0 : (t >= pl.T + 1.5 ? (pl.outcome === "partial" ? 0.25 : 0.75) : 0);
          perf = U.lerp(pl.perf, 1, U.ramp(t, pl.T + 0.5, pl.T + 6));
        }
        var k = 1 - perf;
        var calm = treated ? U.ramp(t, pl.T + 2, pl.T + 24) : 0;
        var stage;
        if (treated) stage = t < pl.T + 1.5 ? "In surgery: untwisting" : (resected > 0.5 ? "After surgery: most small bowel removed" : (resected > 0 ? "After surgery: a dead segment removed" : "Untwisted; bowel pinks up"));
        else if (perf < 0.3) stage = "Small bowel necrotic";
        else if (perf < 0.7) stage = "Twisted; bowel dusky and ischemic";
        else stage = "Twisted; blood flow falling";
        return {
          stage: stage,
          view: { kind: "midgut", twist: twist, perfusion: perf, resected: resected, treated: !!treated },
          vitals: {
            hr: Math.round(U.lerp(140 + 55 * k, 140, calm)),
            rr: Math.round(U.lerp(45 + 18 * k, 44, calm)),
            sbp: Math.round(U.lerp(68 - 22 * U.ramp(k, 0.4, 0.9), 68, calm)),
            temp: U.round(U.lerp(36.9 + 0.6 * k, 36.9, calm), 1)
          },
          markers: [
            { label: "Bowel blood flow", value: Math.round(perf * 100) + "%" },
            { label: "Lactate", value: U.round(1.2 + 6 * U.ramp(k, 0.3, 0.85), 1) + " mmol/L" }
          ],
          metric: Math.round(perf * 100)
        };
      },

      events: function (sc) {
        var pl = plan(sc);
        if (!pl) return BASE_EVENTS.slice();
        var T = pl.T;
        var ev = BASE_EVENTS.filter(function (e) { return e.t < T - 1; });
        ev.push({ t: Math.max(0.5, T - 1.5), kind: "milestone", text: "Seen urgently for green vomiting" });
        ev.push({ t: Math.max(0.75, T - 1), kind: "test", text: "Upper GI contrast: corkscrew duodenum; ultrasound whirlpool sign" });
        ev.push({ t: T, kind: "treatment", text: "Ladd procedure: bowel untwisted counterclockwise" });
        if (pl.outcome === "full") {
          ev.push({ t: T + 1.5, kind: "milestone", text: "All bowel pinks up; nothing removed" });
          ev.push({ t: T + 24 * 6, kind: "milestone", text: "Home in about a week" });
        } else if (pl.outcome === "partial") {
          ev.push({ t: T + 1.5, kind: "treatment", text: "A dead segment is removed" });
          ev.push({ t: T + 24 * 10, kind: "milestone", text: "Home in about ten days" });
        } else {
          ev.push({ t: T + 1.5, kind: "warning", text: "Most of the small bowel is dead and removed" });
          ev.push({ t: T + 24, kind: "warning", text: "Short bowel syndrome: long-term IV nutrition likely" });
        }
        return ev;
      }
    },

    ageBands: [
      { min: 0, max: 1 * M, w: 0.6 },
      { min: 1 * M, max: 1, w: 0.25 },
      { min: 1, max: 12, w: 0.15 }
    ],
    typicalAge: [0, 1],
    maleShare: 0.5,
    delayHours: [1, 24],

    cohort: function (p, rng) {
      var h = p.delayHours, r = U.round;
      var ischemic = rng.chance(U.clamp(0.1 + 0.015 * h, 0, 0.5));
      var extensive = ischemic && rng.chance(0.25);
      var f = [], t = [];
      f.push({ label: rng.chance(0.95) ? "Bilious (green) vomiting" : "Vomiting and feeding refusal", kind: "symptom" });
      if (rng.chance(0.6)) f.push({ label: "Irritable, stopped feeding", kind: "symptom" });
      if (rng.chance(ischemic ? 0.7 : 0.2)) f.push({ label: "Abdominal distension", kind: "sign" });
      if (ischemic && rng.chance(0.6)) f.push({ label: "Blood in stool", kind: "sign" });
      if (ischemic) f.push({ label: "Tender abdomen, poor perfusion", kind: "sign" });

      t.push({ h: 0, text: "Sudden green vomiting" });
      t.push({ h: h, text: "Arrives at the emergency department" });
      var unstable = ischemic && rng.chance(0.4);
      t.push({ h: r(h + (unstable ? 0.5 : rng.between(0.5, 1.5)), 1), text: unstable ? "Unstable: straight to surgery" : "Upper GI contrast: corkscrew duodenum" });
      var treatedAt = r(h + rng.between(1.5, 3), 1);
      t.push({ h: treatedAt, text: "Ladd procedure" + (ischemic ? (extensive ? "; large necrotic segment removed" : "; short segment removed") : "") });
      var los = extensive ? rng.int(20, 45) : (ischemic ? rng.int(8, 14) : rng.int(5, 9));
      t.push({ h: r(h + 24 * los, 0), text: "Discharged (day " + los + ")" });
      return {
        findings: f, timeline: t, ischemic: ischemic, severe: extensive, treatedAt: treatedAt,
        imaging: unstable
          ? { modality: "None before surgery", sign: "Diagnosed in the operating room" }
          : { modality: "Upper GI contrast study and ultrasound", sign: "Corkscrew duodenum, abnormal duodenojejunal position; whirlpool sign" },
        treatment: "Emergency Ladd procedure" + (ischemic ? " with bowel resection" : ""),
        outcome: extensive ? "Survived with major small bowel loss; at risk of short bowel syndrome" : "Recovered after Ladd procedure",
        lengthOfStayDays: los
      };
    }
  });
})(typeof window !== "undefined" ? window.SimCore : require("../sim-core.js"));
