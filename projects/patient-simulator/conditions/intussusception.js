/*
 * Condition model: intussusception (ileocolic, the common childhood form).
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * All numbers are simulator settings drawn from textbook descriptions, not published estimates.
 */
(function (S) {
  "use strict";
  var U = S.util, M = 1 / 12;

  // Untreated course, hours from the first bout of pain.
  function telescopeAt(t) { return 0.35 + 0.65 * U.ramp(t, 0, 24); }
  function perfusionAt(t) { return 1 - 0.75 * U.ramp(t, 10, 72); }
  var PERFORATION_H = 78;

  function plan(sc) {
    if (sc.treatAt == null) return null;
    var T = sc.treatAt, p = perfusionAt(T);
    return { T: T, perf: p, method: p > 0.55 ? "enema" : "surgery", resect: p < 0.4 };
  }

  var BASE_EVENTS = [
    { t: 0, kind: "symptom", text: "Sudden bouts of crampy pain; the baby screams and draws up the legs" },
    { t: 0.5, kind: "symptom", text: "Bouts repeat every 15 to 20 minutes, quiet in between" },
    { t: 2, kind: "symptom", text: "Vomiting" },
    { t: 4, kind: "symptom", text: "Sleepy and floppy between bouts" },
    { t: 8, kind: "sign", text: "Sausage-shaped mass can be felt in the right upper abdomen" },
    { t: 12, kind: "milestone", text: "Bowel wall swells; venous blood backs up" },
    { t: 16, kind: "sign", text: "Currant jelly stool (blood and mucus)" },
    { t: 24, kind: "symptom", text: "Vomit turns green (bilious)" },
    { t: 40, kind: "warning", text: "Bowel wall ischemia: fever and a faster heart rate" },
    { t: 60, kind: "warning", text: "Swollen, tender abdomen" },
    { t: PERFORATION_H, kind: "warning", text: "Perforation and peritonitis" }
  ];

  S.register({
    id: "intussusception",
    label: "Intussusception",
    organ: "gut",
    system: "children",
    regions: ["smallbowel", "colon"],
    keywords: ["intus+us+ce?ption", "intussus", "telescop"],
    codes: [{ code: "K56.1", display: "Intussusception" }],
    region: "Ileocecal region, right side of the abdomen",
    mechanism: "A segment of bowel slides into the next one, like a telescope. Here the end of the small bowel (ileum) is pulled into the colon, squeezing its own blood vessels.",
    diff: {
      who: "Mostly babies and toddlers, 6 months to 3 years",
      onset: "Sudden bouts of colicky pain, calm or sleepy between bouts",
      symptoms: "Crampy pain, drawing up the legs, vomiting",
      exam: "Sausage-shaped mass in the right upper abdomen",
      test: "Abdominal ultrasound",
      sign: "Target (doughnut) sign on cross-section",
      treatment: "Image-guided air or contrast enema pushes the bowel back",
      clock: "Hours to days: blood supply fails gradually as the wall swells",
      ifDelayed: "Ischemia, perforation, surgery with bowel removal"
    },

    // ---- side-by-side lab: one typical patient ----
    pair: "midgut",
    lab: {
      // Cause graph: what moves together, and why. Levels run 0 to 1 and follow the clock.
      graph: {
        nodes: [
          { id: "tele", col: 0, label: "Ileum telescoped into colon", lvl: function (s) { return s.view.treated ? 0 : U.ramp(s.view.telescope, 0.2, 0.6); } },
          { id: "obst", col: 1, label: "Bowel blocked", lvl: function (s) { return s.view.treated ? 0 : U.ramp(s.view.telescope, 0.3, 0.7); } },
          { id: "veins", col: 1, label: "Veins squeezed, wall swells", lvl: function (s) { return s.view.treated ? 0 : U.ramp(1 - s.view.perfusion, 0.01, 0.2); } },
          { id: "isch", col: 2, label: "Bowel wall ischemia", lvl: function (s) { return U.ramp(1 - s.view.perfusion, 0.25, 0.55); } },
          { id: "vomit", col: 2, label: "Vomiting", lvl: function (s, t) { return s.view.treated ? 0 : U.ramp(t, 1, 3); } },
          { id: "jelly", col: 3, label: "Currant jelly stool", lvl: function (s) { return U.ramp(1 - s.view.perfusion, 0.1, 0.3); } },
          { id: "lact", col: 3, label: "Lactate and heart rate rise", lvl: function (s) { return U.ramp(1 - s.view.perfusion, 0.35, 0.7); } },
          { id: "perf", col: 3, label: "Perforation, peritonitis", lvl: function (s) { return s.view.peritonitis ? 1 : 0; } }
        ],
        links: [
          ["tele", "obst", "The telescoped segment plugs the bowel"],
          ["tele", "veins", "The outer bowel squeezes the inner bowel's mesentery, veins first"],
          ["obst", "vomit", "Contents cannot pass, so they come back up"],
          ["veins", "isch", "Swelling raises wall pressure until arterial flow also fails"],
          ["veins", "jelly", "Congested lining bleeds and sheds mucus"],
          ["isch", "lact", "Starved tissue switches to anaerobic metabolism"],
          ["isch", "perf", "Dead wall tears open"]
        ]
      },
      patient: "9-month-old",
      anatomy: "gut",
      clock: { min: 0, max: 120, log: false },
      metric: { label: "Bowel blood flow", unit: "%", max: 100 },
      scenarios: [
        { id: "h6", label: "Caught at hour 6", treatAt: 6 },
        { id: "h30", label: "Caught at hour 30", treatAt: 30 },
        { id: "h60", label: "Caught at hour 60", treatAt: 60 },
        { id: "none", label: "Not treated", treatAt: null }
      ],
      defaultScenario: "h6",

      state: function (t, sc) {
        var pl = plan(sc);
        var treated = pl && t >= pl.T;
        var perf, tele, resected = false;
        if (!treated) {
          perf = perfusionAt(t);
          tele = telescopeAt(t);
        } else {
          tele = telescopeAt(pl.T) * (1 - U.ramp(t, pl.T + 1, pl.T + 2.5));
          resected = pl.resect && t >= pl.T + 3;
          perf = resected ? 1 : U.lerp(pl.perf, 1, U.ramp(t, pl.T + 2, pl.T + 14));
        }
        var perforated = !pl && t >= PERFORATION_H;
        var k = 1 - perf;
        var calm = treated ? U.ramp(t, pl.T + 2, pl.T + 14) : 0;
        var stage;
        if (treated) stage = resected ? "After surgery: damaged segment removed" : (t < pl.T + 2.5 ? "Being reduced" : "Reduced; bowel recovering");
        else if (perforated) stage = "Perforated; peritonitis";
        else if (perf < 0.5) stage = "Bowel wall ischemic";
        else if (t >= 12) stage = "Swollen, congested bowel";
        else stage = "Telescoped bowel, blood flow still good";
        return {
          stage: stage,
          view: { kind: "intussusception", telescope: tele, perfusion: perf, resected: resected, peritonitis: perforated, treated: !!treated },
          vitals: {
            hr: Math.round(U.lerp(128 + 15 + 40 * k + (perforated ? 15 : 0), 125, calm)),
            rr: Math.round(U.lerp(34 + 10 * k, 32, calm)),
            sbp: Math.round(90 - 15 * U.ramp(k, 0.5, 0.8) - (perforated ? 8 : 0)),
            temp: U.round(U.lerp(37.0 + 1.8 * U.ramp(k, 0.3, 0.7) + (perforated ? 0.4 : 0), 37.0, calm), 1)
          },
          markers: [
            { label: "Bowel blood flow", value: Math.round(perf * 100) + "%" },
            { label: "Lactate", value: U.round(1.1 + 3.4 * U.ramp(k, 0.35, 0.75), 1) + " mmol/L" }
          ],
          metric: Math.round(perf * 100)
        };
      },

      events: function (sc) {
        var pl = plan(sc);
        if (!pl) return BASE_EVENTS.slice();
        var T = pl.T;
        var ev = BASE_EVENTS.filter(function (e) { return e.t < T; });
        ev.push({ t: T, kind: "milestone", text: "Arrives at the emergency department" });
        ev.push({ t: T + 0.75, kind: "test", text: "Ultrasound: target sign in the right abdomen" });
        if (pl.method === "enema") {
          ev.push({ t: T + 1.5, kind: "treatment", text: "Image-guided air enema: bowel pushed back into place" });
          ev.push({ t: T + 14, kind: "milestone", text: "Feeding again; blood flow back to normal" });
          ev.push({ t: T + 24, kind: "milestone", text: "Home after a day of watching (it recurs in a minority)" });
        } else {
          ev.push({ t: T + 1.5, kind: "warning", text: "Too late or too sick for an enema" });
          ev.push({ t: T + 3, kind: "treatment", text: pl.resect ? "Surgery: dead segment removed, ends joined" : "Surgery: bowel reduced by hand" });
          ev.push({ t: T + 96, kind: "milestone", text: "Home after about four days" });
        }
        return ev;
      }
    },

    // ---- cohort: randomized synthetic patients ----
    ageBands: [
      { min: 3 * M, max: 6 * M, w: 0.15 },
      { min: 6 * M, max: 18 * M, w: 0.5 },
      { min: 18 * M, max: 3, w: 0.25 },
      { min: 3, max: 6, w: 0.1 }
    ],
    typicalAge: [3 * M, 6],
    maleShare: 0.6,
    delayHours: [4, 72],

    cohort: function (p, rng) {
      var h = p.delayHours, r = U.round;
      var ischemic = rng.chance(U.clamp(0.03 + 0.004 * h, 0, 0.35));
      var perforated = ischemic && rng.chance(0.2);
      var f = [], t = [];
      f.push({ label: "Intermittent colicky pain, drawing up of the legs", kind: "symptom" });
      if (rng.chance(0.75)) f.push({ label: h > 24 && rng.chance(0.5) ? "Bilious vomiting" : "Vomiting", kind: "symptom" });
      if (rng.chance(0.3)) f.push({ label: "Lethargy between bouts", kind: "symptom" });
      if (rng.chance(0.5)) f.push({ label: "Sausage-shaped mass, right upper abdomen", kind: "sign" });
      var jelly = rng.chance(ischemic ? 0.7 : (h > 24 ? 0.35 : 0.15));
      if (jelly) f.push({ label: "Currant jelly stool", kind: "sign" });
      if (perforated) f.push({ label: "Rigid, tender abdomen (peritonitis)", kind: "sign" });

      t.push({ h: 0, text: "First bout of crampy pain" });
      if (jelly) t.push({ h: r(h * rng.between(0.6, 0.95), 1), text: "Currant jelly stool" });
      t.push({ h: h, text: "Arrives at the emergency department" });
      t.push({ h: r(h + rng.between(0.5, 1.5), 1), text: "Ultrasound: target sign" });
      var treatment, outcome, los, treatedAt = r(h + rng.between(1.5, 3), 1);
      if (perforated) {
        treatment = "Emergency surgery with bowel resection (perforation rules out an enema)";
        t.push({ h: treatedAt, text: "Surgery" });
        los = rng.int(5, 10); outcome = "Recovered after resection";
      } else if (rng.chance(h > 48 || ischemic ? 0.7 : 0.85)) {
        treatment = "Air enema reduction";
        t.push({ h: treatedAt, text: "Air enema: reduced" });
        los = 1;
        outcome = rng.chance(0.1) ? "Reduced; recurred later and reduced again" : "Reduced; discharged after observation";
      } else {
        treatment = "Air enema failed; surgical reduction" + (ischemic ? " with resection" : "");
        t.push({ h: treatedAt, text: "Air enema: not reduced" });
        t.push({ h: r(treatedAt + rng.between(2, 5), 1), text: "Surgery" });
        los = rng.int(3, 6); outcome = "Recovered after surgery";
      }
      t.push({ h: r(h + 24 * los, 0), text: "Discharged (day " + los + ")" });
      return {
        findings: f, timeline: t, ischemic: ischemic, severe: perforated, treatedAt: treatedAt,
        imaging: { modality: "Abdominal ultrasound", sign: "Target (doughnut) sign; pseudokidney sign on the long axis" },
        treatment: treatment, outcome: outcome, lengthOfStayDays: los
      };
    }
  });
})(typeof window !== "undefined" ? window.SimCore : require("../sim-core.js"));
