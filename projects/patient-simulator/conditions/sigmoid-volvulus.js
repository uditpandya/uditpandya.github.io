/*
 * Condition model: sigmoid volvulus (the adult form of volvulus).
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var U = S.util;

  function distensionAt(t) { return 0.2 + 0.8 * U.ramp(t, 0, 48); }
  function perfusionAt(t) { return 1 - 0.8 * U.ramp(t, 60, 120); }

  function plan(sc) {
    if (sc.treatAt == null) return null;
    var T = sc.treatAt, p = perfusionAt(T);
    return { T: T, perf: p, method: p > 0.6 ? "scope" : "surgery" };
  }

  var BASE_EVENTS = [
    { t: 0, kind: "symptom", text: "No bowel movement; the belly begins to swell" },
    { t: 8, kind: "symptom", text: "Crampy lower abdominal pain" },
    { t: 20, kind: "symptom", text: "No gas passed" },
    { t: 30, kind: "sign", text: "Belly hugely swollen and lopsided" },
    { t: 48, kind: "symptom", text: "Nausea and vomiting" },
    { t: 70, kind: "warning", text: "Twisted loop losing its blood supply: fever, tenderness" },
    { t: 100, kind: "warning", text: "Gangrene of the sigmoid loop" },
    { t: 115, kind: "warning", text: "High risk of perforation" }
  ];

  S.register({
    id: "sigmoid",
    label: "Sigmoid volvulus",
    organ: "gut",
    system: "gut",
    regions: ["colon"],
    keywords: ["sigmoid"],
    codes: [{ code: "K56.2", display: "Volvulus" }],
    region: "Sigmoid colon, lower left abdomen",
    mechanism: "A long, floppy sigmoid colon twists on its own narrow base. The closed loop fills with gas and stretches until its blood supply fails.",
    diff: {
      who: "Mostly older adults, often with long-standing constipation",
      onset: "Builds over hours to days",
      symptoms: "Crampy pain, no stool or gas, hugely swollen belly",
      exam: "Marked, lopsided abdominal distension",
      test: "Abdominal X-ray, then CT",
      sign: "Coffee bean sign on X-ray; whirl sign on CT",
      treatment: "Untwist through a flexible scope, then planned surgery because it often comes back",
      clock: "Days: blood supply fails late as the loop stretches",
      ifDelayed: "Gangrene or perforation needs emergency resection"
    },

    pair: "midgut",
    lab: {
      graph: {
        nodes: [
          { id: "long", col: 0, label: "Long sigmoid on a narrow base", lvl: function () { return 1; } },
          { id: "twist", col: 1, label: "Loop twists on its base", lvl: function (s) { return s.view.twist; } },
          { id: "closed", col: 2, label: "Closed loop fills with gas", lvl: function (s) { return s.view.twist * s.view.distension; } },
          { id: "obst", col: 2, label: "No stool or gas passed", lvl: function (s) { return s.view.twist; } },
          { id: "stretch", col: 3, label: "Wall stretched thin", lvl: function (s) { return s.view.twist * U.ramp(s.view.distension, 0.5, 1); } },
          { id: "belly", col: 3, label: "Huge, lopsided belly; faster breathing", lvl: function (s) { return U.ramp(s.view.distension, 0.4, 0.9); } },
          { id: "isch", col: 4, label: "Blood supply fails", lvl: function (s) { return U.ramp(1 - s.view.perfusion, 0.1, 0.4); } },
          { id: "gang", col: 4, label: "Gangrene: fever, lactate up", lvl: function (s) { return U.ramp(1 - s.view.perfusion, 0.45, 0.7); } }
        ],
        links: [
          ["long", "twist", "Its two ends sit close together, so it can rotate"],
          ["twist", "closed", "Both ends are shut, so gas has nowhere to go"],
          ["twist", "obst", "The twist blocks the colon"],
          ["closed", "stretch", "Pressure keeps rising inside the loop"],
          ["closed", "belly", "The loop can fill much of the abdomen and push up the diaphragm"],
          ["stretch", "isch", "Wall tension and the twisted vessels starve the wall"],
          ["isch", "gang", "Dead wall lets bacteria and toxins through"]
        ]
      },
      patient: "74-year-old",
      anatomy: "gut",
      clock: { min: 0, max: 120, log: false },
      metric: { label: "Bowel blood flow", unit: "%", max: 100 },
      scenarios: [
        { id: "h24", label: "Scope at hour 24", treatAt: 24 },
        { id: "h60", label: "Scope at hour 60", treatAt: 60 },
        { id: "h100", label: "Seen at hour 100", treatAt: 100 },
        { id: "none", label: "Not treated", treatAt: null }
      ],
      defaultScenario: "h24",

      state: function (t, sc) {
        var pl = plan(sc);
        var treated = pl && t >= pl.T;
        var perf, dist, twist = 1, resected = false;
        if (!treated) { perf = perfusionAt(t); dist = distensionAt(t); }
        else {
          twist = 1 - U.ramp(t, pl.T, pl.T + 0.5);
          dist = distensionAt(pl.T) * (1 - 0.8 * U.ramp(t, pl.T, pl.T + 2));
          resected = pl.method === "surgery" && t >= pl.T + 1;
          perf = resected ? 1 : U.lerp(pl.perf, 1, U.ramp(t, pl.T, pl.T + 12));
        }
        var k = 1 - perf;
        var calm = treated ? U.ramp(t, pl.T + 2, pl.T + 24) : 0;
        var stage;
        if (treated) stage = resected ? "After emergency surgery: loop removed" : (t < pl.T + 2 ? "Untwisted with a scope; deflating" : "Untwisted; surgery planned to stop it coming back");
        else if (perf < 0.45) stage = "Gangrene in the twisted loop";
        else if (perf < 0.85) stage = "Loop stretched; blood supply failing";
        else stage = "Closed loop filling with gas";
        return {
          stage: stage,
          view: { kind: "sigmoid", twist: twist, distension: dist, perfusion: perf, resected: resected, treated: !!treated },
          vitals: {
            hr: Math.round(U.lerp(84 + 10 * dist + 38 * k, 80, calm)),
            rr: Math.round(U.lerp(16 + 4 * dist + 6 * k, 16, calm)),
            sbp: Math.round(U.lerp(134 - 28 * U.ramp(k, 0.4, 0.8), 132, calm)),
            temp: U.round(U.lerp(36.8 + 1.6 * U.ramp(k, 0.2, 0.6), 36.8, calm), 1)
          },
          markers: [
            { label: "Bowel blood flow", value: Math.round(perf * 100) + "%" },
            { label: "Lactate", value: U.round(1.0 + 4 * U.ramp(k, 0.25, 0.75), 1) + " mmol/L" }
          ],
          metric: Math.round(perf * 100)
        };
      },

      events: function (sc) {
        var pl = plan(sc);
        if (!pl) return BASE_EVENTS.slice();
        var T = pl.T;
        var ev = BASE_EVENTS.filter(function (e) { return e.t < T - 2; });
        ev.push({ t: T - 2, kind: "milestone", text: "Arrives at the emergency department" });
        ev.push({ t: T - 1.5, kind: "test", text: "Abdominal X-ray: coffee bean sign" });
        ev.push({ t: T - 1, kind: "test", text: "CT: whirl sign of the mesentery, bird's beak narrowing" });
        if (pl.method === "scope") {
          ev.push({ t: T, kind: "treatment", text: "Flexible sigmoidoscopy untwists the loop; rectal tube left in" });
          ev.push({ t: T + 72, kind: "treatment", text: "Planned sigmoid colectomy, because recurrence is common" });
          ev.push({ t: T + 24 * 8, kind: "milestone", text: "Home after about a week" });
        } else {
          ev.push({ t: T, kind: "warning", text: "Signs of gangrene: no scope, straight to surgery" });
          ev.push({ t: T + 1, kind: "treatment", text: "Emergency sigmoid resection with an end colostomy" });
          ev.push({ t: T + 24 * 14, kind: "milestone", text: "Home after about two weeks" });
        }
        return ev;
      }
    },

    ageBands: [
      { min: 40, max: 60, w: 0.15 },
      { min: 60, max: 80, w: 0.55 },
      { min: 80, max: 95, w: 0.3 }
    ],
    typicalAge: [40, 95],
    maleShare: 0.65,
    delayHours: [12, 120],

    cohort: function (p, rng) {
      var h = p.delayHours, r = U.round;
      var gangrene = rng.chance(U.clamp(0.05 + 0.0015 * h, 0, 0.25));
      var f = [], t = [];
      f.push({ label: "Marked, lopsided abdominal distension", kind: "sign" });
      if (rng.chance(0.85)) f.push({ label: "Crampy abdominal pain", kind: "symptom" });
      if (rng.chance(0.8)) f.push({ label: "No stool or gas passed", kind: "symptom" });
      if (rng.chance(h > 48 ? 0.5 : 0.25)) f.push({ label: "Nausea and vomiting", kind: "symptom" });
      if (rng.chance(0.6)) f.push({ label: "Long-standing constipation", kind: "history" });
      if (rng.chance(0.25)) f.push({ label: "Similar episode before", kind: "history" });
      if (gangrene) f.push({ label: "Fever, tender abdomen, peritonitis", kind: "sign" });

      t.push({ h: 0, text: "Belly starts to swell, no bowel movement" });
      t.push({ h: h, text: "Arrives at the emergency department" });
      t.push({ h: r(h + rng.between(0.5, 1.5), 1), text: "Abdominal X-ray: coffee bean sign" });
      var treatedAt = r(h + rng.between(3, 8), 1);
      var treatment, outcome, los;
      if (gangrene) {
        treatment = "Emergency sigmoid resection (gangrene rules out scope untwisting)";
        t.push({ h: treatedAt, text: "Surgery: gangrenous loop removed, end colostomy" });
        los = rng.int(10, 20); outcome = "Recovered after emergency surgery, with a colostomy";
      } else if (rng.chance(0.8)) {
        var planned = rng.chance(0.7);
        treatment = "Endoscopic detorsion" + (planned ? ", then planned sigmoid colectomy" : "; surgery offered to prevent recurrence");
        t.push({ h: treatedAt, text: "Flexible sigmoidoscopy: untwisted" });
        if (planned) t.push({ h: r(h + 24 * rng.between(2, 4), 0), text: "Planned sigmoid colectomy" });
        los = planned ? rng.int(6, 10) : rng.int(2, 4);
        outcome = planned ? "Recovered; recurrence risk removed with surgery" : "Recovered; at risk of recurrence";
      } else {
        treatment = "Scope untwisting failed; sigmoid colectomy";
        t.push({ h: treatedAt, text: "Flexible sigmoidoscopy: could not untwist" });
        t.push({ h: r(treatedAt + rng.between(4, 8), 1), text: "Surgery: sigmoid colectomy" });
        los = rng.int(7, 12); outcome = "Recovered after surgery";
      }
      t.push({ h: r(h + 24 * los, 0), text: "Discharged (day " + los + ")" });
      return {
        findings: f, timeline: t, ischemic: gangrene, severe: gangrene, treatedAt: treatedAt,
        imaging: { modality: "Abdominal X-ray, then CT", sign: "Coffee bean sign on X-ray; whirl sign and bird's beak on CT" },
        treatment: treatment, outcome: outcome, lengthOfStayDays: los
      };
    }
  });
})(typeof window !== "undefined" ? window.SimCore : require("../sim-core.js"));
