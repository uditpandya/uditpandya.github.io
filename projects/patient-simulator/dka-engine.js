/*
 * Patient simulator prototype: diabetic ketoacidosis on a shared physiology state.
 * Licensed under the Apache License, Version 2.0.
 *
 * One patient, one set of coupled quantities (glucose, ketones, acid-base, potassium, volume),
 * and orders that act on those quantities. Vital signs and lab values are read from the state.
 * Rules only: no language model, no network. Runs in the browser and in Node.
 *
 * Thresholds marked tier 1 come from the 2024 consensus report (see CLAIMS). Every rate constant
 * is a simulator setting (tier S), tuned so the course matches how the report describes it.
 * Synthetic data for education and product testing. Not medical advice.
 */
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory();
  else root.DKA = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var SOURCES = {
    consensus: {
      label: "Umpierrez GE, et al. Hyperglycaemic crises in adults with diabetes: a consensus report. Diabetologia 2024;67:1455-1479",
      url: "https://doi.org/10.1007/s00125-024-06183-8"
    },
    textbook: { label: "Standard biochemistry and physiology, authored for this prototype. The content pipeline replaces these with database-backed claims.", url: "" },
    setting: { label: "Simulator setting: a tuned value with no single source.", url: "" }
  };

  // Tier 1 = guideline or consensus report. T = textbook, prototype only. S = simulator setting.
  var CLAIMS = {
    "dx": { tier: "1", src: "consensus", text: "DKA is diagnosed from three findings together: diabetes or a glucose of 200 mg/dL (11.1 mmol/L) or more, beta-hydroxybutyrate of 3.0 mmol/L or more, and pH below 7.3 or bicarbonate below 18 mmol/L." },
    "severity": { tier: "1", src: "consensus", text: "Moderate DKA: beta-hydroxybutyrate 3.0 to 6.0 mmol/L, pH 7.0 to 7.25, bicarbonate 10 to under 15 mmol/L. Severe: beta-hydroxybutyrate above 6.0, pH below 7.0, bicarbonate below 10." },
    "fluid-rate": { tier: "1", src: "consensus", text: "Isotonic saline or a balanced crystalloid at 500 to 1000 mL/h for the first 2 to 4 hours in adults without kidney or heart compromise. Deficits are corrected over 24 to 48 hours." },
    "fluid-type": { tier: "1", src: "consensus", text: "Large volumes of 0.9% saline can cause a normal anion gap (hyperchloraemic) acidosis. Balanced crystalloids were associated with faster resolution in observational and pooled studies; large trials are still needed." },
    "fluid-glucose": { tier: "1", src: "consensus", text: "Fluids alone can lower glucose by about 50 to 70 mg/dL per hour without insulin." },
    "insulin-rate": { tier: "1", src: "consensus", text: "Fixed-rate intravenous insulin at 0.1 units/kg/h. Reduce to 0.05 units/kg/h once glucose is below 250 mg/dL (13.9 mmol/L), and hold glucose near 200 mg/dL until ketoacidosis resolves." },
    "k-hold": { tier: "1", src: "consensus", text: "If potassium is below 3.5 mmol/L, delay insulin and replace potassium at 10 mmol/h until it is above 3.5, to avoid life-threatening arrhythmia and respiratory muscle weakness." },
    "k-replace": { tier: "1", src: "consensus", text: "Start potassium replacement once it falls below 5.0 mmol/L, typically 20 to 30 mmol in each litre of fluid, aiming for 4 to 5 mmol/L. Total body potassium is depleted by about 3 to 6 mmol/kg." },
    "k-severe": { tier: "1", src: "consensus", text: "Hypokalaemia below 3.5 mmol/L occurs in about 55% of treated DKA. A potassium of 2.5 mmol/L or less was associated with about a threefold increase in mortality." },
    "dextrose": { tier: "1", src: "consensus", text: "Add 5 to 10% dextrose once glucose is below 250 mg/dL (13.9 mmol/L), so insulin can continue until ketones clear." },
    "eugly": { tier: "1", src: "consensus", text: "Euglycaemic DKA is ketoacidosis with glucose under 200 mg/dL, now most often linked to SGLT2 inhibitors. Dextrose 5 to 10% is added to fluids or started at the same time." },
    "hypo": { tier: "1", src: "consensus", text: "Hypoglycaemia below 70 mg/dL (3.9 mmol/L) occurs in 16 to 28% of treated DKA; severe hypoglycaemia below 40 mg/dL in about 2%." },
    "bicarb": { tier: "1", src: "consensus", text: "Routine bicarbonate is not recommended. It is considered only if pH is below 7.0." },
    "resolution": { tier: "1", src: "consensus", text: "DKA has resolved when ketones are below 0.6 mmol/L and venous pH is 7.3 or more or bicarbonate is 18 mmol/L or more. The anion gap should not be used." },
    "overlap": { tier: "1", src: "consensus", text: "Give subcutaneous insulin 1 to 2 hours before stopping the intravenous infusion." },
    "basal-early": { tier: "1", src: "consensus", text: "Several studies found that a low dose of basal insulin given during the infusion shortened time to resolution and prevented rebound hyperglycaemia, without more hypoglycaemia. Practice varies." },
    "monitor": { tier: "1", src: "consensus", text: "Capillary glucose every 1 to 2 hours. Electrolytes, creatinine, ketones and venous pH every 4 hours until resolution. Potassium 2 hours after starting insulin, then every 4 hours." },
    "edema": { tier: "1", src: "consensus", text: "Cerebral oedema is thought to occur in fewer than 0.1% of adult episodes, with reported mortality near 30%." },
    "bx-lipolysis": { tier: "T", src: "textbook", text: "Insulin restrains hormone-sensitive lipase in fat cells. Without insulin, stored triglyceride is broken down and free fatty acids pour into the blood." },
    "bx-ketogenesis": { tier: "T", src: "textbook", text: "In liver mitochondria fatty acids are oxidised to acetyl-CoA. When supply outruns the citric acid cycle, HMG-CoA synthase commits the surplus to acetoacetate and beta-hydroxybutyrate." },
    "bx-cpt1": { tier: "T", src: "textbook", text: "Carnitine palmitoyltransferase 1 is the gate into the mitochondrion. Insulin keeps it shut through malonyl-CoA; low insulin and high glucagon open it." },
    "bx-buffer": { tier: "T", src: "textbook", text: "Each ketoacid releases a hydrogen ion that is buffered by bicarbonate, so bicarbonate falls roughly in step with the rise in ketoacids. The lungs lower carbon dioxide to hold the pH up." },
    "bx-glucose": { tier: "T", src: "textbook", text: "Low insulin lets the liver release glucose from glycogen and make new glucose, while muscle and fat stop taking it up through GLUT4." },
    "bx-diuresis": { tier: "T", src: "textbook", text: "Glucose above the kidney's reabsorption limit stays in the urine and holds water with it. The result is litres of water, sodium and potassium lost." },
    "bx-potassium": { tier: "T", src: "textbook", text: "Insulin drives potassium into cells through the sodium-potassium pump. Acidosis and insulin lack move it out, so the blood level can look normal while the body is depleted." },
    "set-rates": { tier: "S", src: "setting", text: "How fast each quantity moves in this simulation is a tuned setting, chosen so that the modelled course agrees with the consensus report's description." }
  };

  var PATIENTS = {
    standard: {
      id: "standard", label: "Missed insulin", kg: 60,
      line: "19-year-old man with type 1 diabetes. Stopped insulin two days ago during a stomach bug.",
      story: "Thirsty, vomiting, breathing fast. Brought in by a housemate.",
      hr0: 72, sbp0: 118, cr0: 0.8, thr: 180, prod: 26, sK: 1.0,
      init: { G: 540, BHB: 5.9, V: 5.0, K: 5.3, NaC: 139, debt: 60 }
    },
    lowk: {
      id: "lowk", label: "Low potassium on arrival", kg: 70,
      line: "24-year-old man with type 1 diabetes. Three days of vomiting and very little to eat or drink.",
      story: "Weak, cramping, breathing fast. The first potassium is the result that changes the plan.",
      hr0: 74, sbp0: 120, cr0: 0.9, thr: 180, prod: 24, sK: 0.65,
      init: { G: 470, BHB: 5.4, V: 6.0, K: 3.2, NaC: 141, debt: 90 }
    },
    eugly: {
      id: "eugly", label: "Normal glucose, on an SGLT2 inhibitor", kg: 85,
      line: "54-year-old man with type 2 diabetes on an SGLT2 inhibitor. Two days of poor intake after dental surgery.",
      story: "Nauseated and short of breath. The glucose meter reads almost normal.",
      hr0: 78, sbp0: 128, cr0: 1.0, thr: 60, prod: 16, sK: 0.8,
      init: { G: 186, BHB: 5.2, V: 3.2, K: 4.6, NaC: 138, debt: 50 }
    }
  };

  var TESTS = {
    exam: { label: "Examine the patient", mins: 3 },
    finger: { label: "Fingerstick glucose", mins: 2 },
    ketone: { label: "Bedside ketones", mins: 3 },
    vbg: { label: "Venous blood gas", mins: 10 },
    bmp: { label: "Electrolytes and kidney function", mins: 45 },
    ecg: { label: "12-lead ECG", mins: 5 }
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function r2(v) { return Math.round(v * 100) / 100; }

  // Everything a clinician can observe, read from the hidden state.
  function derive(s, p) {
    var perf = clamp(1 - (s.V - 1) / 9, 0.15, 1);
    var lact = 1.1 + Math.max(0, s.V - 4) * 0.55;
    var keto = 2.5 * Math.max(0, s.BHB - 0.5);
    // Chloride from saline lowers bicarbonate only as ketones clear: it replaces ketoanions lost in the urine.
    var clEff = Math.min(s.cl, 0.6 * Math.max(0, (s.kp || keto) - keto));
    var hco3 = clamp(24 - keto - clEff - Math.max(0, lact - 2) + s.bic, 2, 28);
    var sbp = Math.max(40, p.sbp0 - 5.5 * Math.max(0, s.V - 1.5));
    var gcs = 15;
    if (hco3 < 12) gcs = 14;
    if (hco3 < 7) gcs = 12;
    if (hco3 < 5) gcs = 9;
    if (sbp < 80) gcs -= 3;
    if (s.G < 50) gcs = Math.min(gcs, 10);
    if (s.G < 35) gcs = Math.min(gcs, 6);
    gcs = clamp(gcs, 3, 15);
    var pco2 = Math.min(40, 1.5 * hco3 + 8 + 4 + 1.5 * (15 - gcs));
    var ph = 6.1 + Math.log(hco3 / (0.0307 * pco2)) / Math.LN10;
    var na = s.NaC - 1.6 * Math.max(0, s.G - 100) / 100;
    var ag = 9 + keto + Math.max(0, lact - 2);
    var overload = s.V < -1 ? -1 - s.V : 0;
    var hr = p.hr0 + 9.5 * clamp(s.V, 0, 10) + (hco3 < 12 ? 6 : 0) + (s.G < 60 ? 18 : 0) + overload * 8;
    var rr = clamp(14 + 1.15 * Math.max(0, 24 - hco3) + overload * 5, 12, 38);
    if (gcs <= 8) rr = Math.min(rr, 12);
    var ecg = s.K >= 6.5 ? "peaked" : s.K < 3.0 ? "uwave" : hr > 100 ? "tachy" : "normal";
    return {
      G: s.G, BHB: s.BHB, K: s.K, V: s.V, I: s.I + s.Ib, clEff: clEff,
      perf: perf, lact: lact, HCO3: hco3, pCO2: pco2, pH: ph, Na: na, AG: ag, Cl: na - hco3 - ag,
      osm: 2 * na + s.G / 18, hr: hr, sbp: sbp, rr: rr, gcs: gcs,
      spo2: clamp(98 - overload * 6, 70, 99),
      urine: perf * (55 + 0.55 * Math.max(0, s.G - p.thr)),
      creat: p.cr0 + 0.13 * Math.max(0, s.V), ecg: ecg,
      // Live fluxes, used by the mechanism map. Units are per hour.
      fx: {
        lipolysis: clamp(1 - 2.2 * (s.I + s.Ib), 0, 1),
        ketoMake: 0.2 * clamp(1 - 2.2 * (s.I + s.Ib), 0, 1),
        ketoClear: (0.12 + 0.88 * Math.min(1, s.I + s.Ib)) * 1.25 * s.BHB / (s.BHB + 2.5),
        glucoseOut: p.prod * (1 - Math.min(1, s.I + s.Ib)),
        uptake: 55 * Math.min(1.6, s.I + s.Ib) * s.G / (s.G + 60),
        spill: perf * 0.12 * Math.max(0, s.G - p.thr),
        kIn: Math.min(1, s.I + s.Ib)
      }
    };
  }

  function severity(d) {
    if (d.BHB < 0.6 && (d.pH >= 7.3 || d.HCO3 >= 18)) return "resolved";
    if (d.pH < 7.0 || d.HCO3 < 10 || d.BHB > 6) return "severe";
    if (d.pH <= 7.25 || d.HCO3 < 15) return "moderate";
    if (d.BHB >= 3 || d.pH < 7.3 || d.HCO3 < 18) return "mild";
    return "clearing";
  }

  function create(patientId) {
    var p = PATIENTS[patientId] || PATIENTS.standard;
    var s = { G: p.init.G, BHB: p.init.BHB, V: p.init.V, K: p.init.K, NaC: p.init.NaC, debt: p.init.debt, cl: 0, bic: 0, I: 0, Ib: 0, Kb: 0, kp: 0 };
    var d0 = derive(s, p);
    s.Kb = p.init.K - p.sK * (3 * Math.max(0, 7.4 - d0.pH) + 0.7);

    var sim = {
      p: p, s: s, t: 0, status: "active", ending: null,
      rx: { fluidType: "saline", fluidRate: 0, insulin: 0, kMode: "off", dex: 0, basalAt: null },
      totals: { saline: 0, balanced: 0, k: 0, insulin: 0, dextrose: 0 },
      known: {}, pending: [], log: [], series: [], marks: {},
      track: {
        tFluids: null, tInsulin: null, kKnownAtInsulin: null, kTrueAtInsulin: null, rateAtInsulin: null,
        tK: null, tDex: null, gAtDex: null, tReduce: null, gAtReduce: null, minG: s.G, minK: s.K, maxK: s.K,
        bicarb: [], tBasal: null, tIvStop: null, tResolvedTrue: null, tDeclared: null,
        fingerTimes: [], kTimes: [], ketoneTimes: [], insulinUnder35: false, rebound: false, tHypo: null, tHypoK: null
      }
    };

    function note(kind, text, sev, claim) {
      sim.log.push({ t: sim.t, kind: kind, text: text, sev: sev || "", claim: claim || "" });
    }
    function mark(code) { if (sim.marks[code] == null) { sim.marks[code] = sim.t; return true; } return false; }
    function kRate() {
      var m = sim.rx.kMode;
      if (m === "off") return 0;
      // Bags are capped at a safe infusion rate however fast the fluid runs.
      if (m === "20perL") return Math.min(20, 20 * sim.rx.fluidRate);
      if (m === "30perL") return Math.min(20, 30 * sim.rx.fluidRate);
      if (m === "10ph") return 10;
      if (m === "20ph") return 20;
      return 0;
    }
    sim.kRate = kRate;
    sim.view = function () { return derive(s, p); };
    sim.severity = function () { return severity(derive(s, p)); };

    function record() {
      var d = derive(s, p);
      sim.series.push({ t: sim.t, G: d.G, BHB: d.BHB, pH: d.pH, HCO3: d.HCO3, K: d.K, V: d.V });
    }
    record();

    function setKnown(key, v, at) {
      if (!sim.known[key]) sim.known[key] = { v: v, t: at, hist: [] };
      sim.known[key].v = v; sim.known[key].t = at;
      sim.known[key].hist.push({ t: at, v: v });
    }

    function examText(d) {
      var out = [];
      out.push(d.gcs >= 15 ? "Alert and oriented." : d.gcs >= 13 ? "Drowsy but rousable, answers slowly." : d.gcs >= 9 ? "Confused, opens eyes to voice only." : "Unresponsive to voice.");
      out.push(d.V > 6.5 ? "Cold hands, capillary refill 4 seconds, very dry mouth." : d.V > 3 ? "Dry mouth, capillary refill 3 seconds, skin tents." : d.V > 1 ? "Mouth slightly dry, refill under 2 seconds." : d.V < -1 ? "Crackles at both lung bases, ankles puffy." : "Well perfused, mouth moist.");
      out.push(d.HCO3 < 15 ? "Deep, sighing breaths at " + Math.round(d.rr) + " a minute. Fruity smell on the breath." : "Breathing easy at " + Math.round(d.rr) + " a minute.");
      out.push(d.BHB > 3 ? "Belly soft, tender all over, no guarding." : "Belly soft and not tender.");
      if (d.K < 3.0) out.push("Legs weak, reflexes reduced.");
      if (d.G < 60) out.push("Sweaty and shaky.");
      return out.join(" ");
    }

    function deliver(job) {
      var d = job.snap, at = job.drawn, txt = "";
      if (job.test === "finger") { setKnown("G", Math.round(d.G), at); txt = "Fingerstick glucose " + Math.round(d.G) + " mg/dL"; sim.track.fingerTimes.push(at); }
      if (job.test === "ketone") { setKnown("BHB", r1(d.BHB), at); txt = "Ketones (beta-hydroxybutyrate) " + r1(d.BHB) + " mmol/L"; sim.track.ketoneTimes.push(at); }
      if (job.test === "vbg") {
        setKnown("pH", r2(d.pH), at); setKnown("pCO2", Math.round(d.pCO2), at); setKnown("HCO3", r1(d.HCO3), at);
        setKnown("K", r1(d.K), at); setKnown("lact", r1(d.lact), at); setKnown("G", Math.round(d.G), at);
        sim.track.kTimes.push(at);
        txt = "Venous gas: pH " + r2(d.pH).toFixed(2) + ", pCO2 " + Math.round(d.pCO2) + ", bicarbonate " + r1(d.HCO3) + ", potassium " + r1(d.K).toFixed(1) + ", lactate " + r1(d.lact);
      }
      if (job.test === "bmp") {
        setKnown("Na", Math.round(d.Na), at); setKnown("K", r1(d.K), at); setKnown("Cl", Math.round(d.Cl), at);
        setKnown("HCO3", r1(d.HCO3), at); setKnown("AG", Math.round(d.AG), at); setKnown("creat", r1(d.creat), at); setKnown("G", Math.round(d.G), at);
        sim.track.kTimes.push(at);
        txt = "Electrolytes: sodium " + Math.round(d.Na) + ", potassium " + r1(d.K).toFixed(1) + ", chloride " + Math.round(d.Cl) + ", bicarbonate " + r1(d.HCO3) + ", anion gap " + Math.round(d.AG) + ", creatinine " + r1(d.creat);
      }
      if (job.test === "ecg") {
        var e = { normal: "Sinus rhythm, normal intervals.", tachy: "Sinus tachycardia, otherwise normal.", peaked: "Tall peaked T waves: think high potassium.", uwave: "Flat T waves with U waves: think low potassium." }[d.ecg];
        setKnown("ecg", e, at); txt = "ECG: " + e;
      }
      if (job.test === "exam") { var x = examText(d); setKnown("exam", x, at); txt = "Exam: " + x; }
      note("result", txt, "", "");
    }

    sim.order = function (code, arg) {
      if (sim.status !== "active") return;
      var rx = sim.rx, tr = sim.track, d = derive(s, p);
      if (TESTS[code]) {
        sim.pending.push({ test: code, label: TESTS[code].label, drawn: sim.t, due: sim.t + TESTS[code].mins / 60, snap: d });
        note("order", TESTS[code].label + " requested", "", "");
        return;
      }
      if (code === "fluid") {
        rx.fluidType = arg.type; rx.fluidRate = arg.rate;
        if (arg.rate > 0 && tr.tFluids == null) tr.tFluids = sim.t;
        note("order", arg.rate > 0 ? (arg.type === "saline" ? "0.9% saline" : "Balanced crystalloid") + " at " + Math.round(arg.rate * 1000) + " mL/h" : "Fluids stopped", "", "fluid-rate");
      }
      if (code === "insulin") {
        var was = rx.insulin; rx.insulin = arg;
        if (arg > 0 && was === 0) {
          var kk = sim.known.K;
          if (tr.tInsulin == null) {
            tr.tInsulin = sim.t; tr.kKnownAtInsulin = kk ? kk.v : null; tr.kTrueAtInsulin = s.K; tr.rateAtInsulin = arg; tr.gAtInsulin = s.G;
            if (!kk) note("flag", "Insulin started before any potassium result.", "warn", "k-hold");
          }
          if (s.K < 3.5) { tr.insulinUnder35 = true; note("flag", "Insulin running with potassium below 3.5 mmol/L.", "bad", "k-hold"); }
        }
        if (arg > 0 && arg < was && tr.tReduce == null) { tr.tReduce = sim.t; tr.gAtReduce = s.G; }
        if (arg === 0 && was > 0) { tr.tIvStop = sim.t; }
        note("order", arg > 0 ? "Insulin infusion " + arg.toFixed(2) + " units/kg/h (" + r1(arg * p.kg) + " units/h)" : "Insulin infusion stopped", "", "insulin-rate");
      }
      if (code === "bolus") { s.Ib += 0.8; sim.totals.insulin += 0.1 * p.kg; note("order", "Insulin bolus 0.1 units/kg (" + r1(0.1 * p.kg) + " units)", "", "insulin-rate"); }
      if (code === "potassium") {
        rx.kMode = arg;
        if (arg !== "off" && tr.tK == null) tr.tK = sim.t;
        var lab = { off: "Potassium replacement stopped", "20perL": "Potassium 20 mmol in each litre of fluid", "30perL": "Potassium 30 mmol in each litre of fluid", "10ph": "Potassium 10 mmol/h", "20ph": "Potassium 20 mmol/h (central line, cardiac monitor)" }[arg];
        note("order", lab, "", "k-replace");
        if (arg !== "off" && s.K > 5.5) note("flag", "Potassium given while the level is above 5.5 mmol/L.", "warn", "k-replace");
      }
      if (code === "dextrose") {
        rx.dex = arg;
        if (arg > 0 && tr.tDex == null) { tr.tDex = sim.t; tr.gAtDex = s.G; }
        note("order", arg > 0 ? arg + "% dextrose at 125 mL/h" : "Dextrose stopped", "", "dextrose");
      }
      if (code === "bicarb") {
        tr.bicarb.push({ t: sim.t, pH: d.pH });
        s.bic += 2; s.Kb -= 0.25;
        note("order", "Sodium bicarbonate 100 mmol", "", "bicarb");
        if (d.pH >= 7.0) note("flag", "Bicarbonate given with pH at or above 7.0.", "warn", "bicarb");
      }
      if (code === "basal") {
        if (rx.basalAt == null) { rx.basalAt = sim.t; tr.tBasal = sim.t; note("order", "Subcutaneous basal insulin given", "", "overlap"); }
      }
    };

    sim.canResolve = function () {
      var k = sim.known;
      return !!(k.BHB && k.BHB.v < 0.6 && ((k.pH && k.pH.v >= 7.3) || (k.HCO3 && k.HCO3.v >= 18)));
    };
    sim.declare = function () {
      if (sim.status !== "active") return;
      sim.track.tDeclared = sim.t;
      sim.status = "ended"; sim.ending = "declared";
      note("event", "Case handed over.", "", "resolution");
    };

    function end(code, text) {
      if (sim.status !== "active") return;
      sim.status = "ended"; sim.ending = code;
      note("event", text, "bad", "");
    }

    // Advance the hidden state by one simulated minute.
    function tick() {
      var dt = 1 / 60, rx = sim.rx, tr = sim.track;
      var basal = rx.basalAt == null ? 0 : 0.38 * clamp((sim.t - rx.basalAt) / 1.5, 0, 1);
      s.I += (rx.insulin / 0.1 + basal - s.I) * dt / 0.35;
      s.Ib *= Math.exp(-dt / 0.35);
      var ie = s.I + s.Ib, ie1 = Math.min(1, ie);
      var d = derive(s, p);
      var dexL = rx.dex > 0 ? 0.125 : 0, fluid = rx.fluidRate, gph = rx.dex * 10 * dexL;

      sim.totals[rx.fluidType] += fluid * dt;
      sim.totals.insulin += rx.insulin * p.kg * dt;
      sim.totals.dextrose += gph * dt;
      s.kp = Math.max(s.kp, 2.5 * Math.max(0, s.BHB - 0.5));
      s.cl = Math.max(0, s.cl + (rx.fluidType === "saline" ? 1.0 : 0.12) * fluid * dt - 0.18 * d.perf * dt);
      s.NaC += (140.5 - s.NaC) * 0.05 * fluid * dt;
      s.bic = Math.max(0, s.bic - 0.5 * dt);

      s.V += (-(fluid + dexL) + (d.urine + 40 + (s.BHB > 3 ? 50 : 0)) / 1000) * dt;

      var dG = p.prod * (1 - ie1) - 55 * Math.min(1.6, ie) * s.G / (s.G + 60) - d.perf * 0.12 * Math.max(0, s.G - p.thr)
        - 22 * fluid * (s.G / 400) + gph * 3.2 * (60 / p.kg);
      s.G = Math.max(18, s.G + dG * dt);

      var dB = 0.2 * clamp(1 - 2.2 * ie, 0, 1) + (s.V > 6 ? 0.03 : 0) - (0.12 + 0.88 * ie1) * 1.25 * s.BHB / (s.BHB + 2.5);
      s.BHB = Math.max(0.1, s.BHB + dB * dt);

      var kIn = kRate(), uptake = s.debt > 0 ? 6 * ie1 : 0, urineK = 3 * d.perf * (s.K / 4.5);
      s.debt -= uptake * dt; sim.totals.k += kIn * dt;
      s.Kb += (kIn - urineK - uptake) / (1.5 * p.kg) * dt;
      var kTarget = s.Kb + p.sK * (3 * Math.max(0, 7.4 - d.pH) + 0.7 * (1 - ie1));
      s.K += (kTarget - s.K) * dt / 0.3;

      sim.t += dt;
      d = derive(s, p);
      tr.minG = Math.min(tr.minG, s.G); tr.minK = Math.min(tr.minK, s.K); tr.maxK = Math.max(tr.maxK, s.K);
      if (tr.tInsulin != null) tr.minKRx = Math.min(tr.minKRx == null ? 9 : tr.minKRx, s.K);
      if (rx.insulin > 0 && s.K < 3.5) tr.insulinUnder35 = true;

      // Events, each announced once.
      if (s.G < 70 && mark("hypo")) { tr.tHypo = sim.t; note("event", "The patient is sweaty and shaky. Something has changed.", "warn", "hypo"); }
      if (s.G < 40 && mark("hypo40")) note("event", "Seizure. Glucose is critically low.", "bad", "hypo");
      if (s.K < 3.5 && mark("hypok")) tr.tHypoK = sim.t;
      if (s.K < 3.0 && mark("hypok3")) note("event", "Monitor shows flat T waves and extra beats. The patient says his legs feel heavy.", "warn", "k-severe");
      if (s.K <= 2.5 && mark("hypok25")) note("event", "Runs of ventricular tachycardia on the monitor.", "bad", "k-severe");
      if (s.K >= 6.5 && mark("hyperk")) note("event", "Monitor shows tall peaked T waves.", "warn", "k-replace");
      if (d.sbp < 85 && mark("shock")) note("event", "Blood pressure is falling. Hands are cold.", "bad", "fluid-rate");
      if (s.V < -1.5 && mark("overload")) note("event", "New crackles in the lungs and falling oxygen saturation.", "warn", "fluid-rate");
      if (d.gcs <= 12 && mark("gcs")) note("event", "The patient is harder to rouse.", "bad", "");
      if (tr.tResolvedTrue == null && severity(d) === "resolved") tr.tResolvedTrue = sim.t;
      if (tr.tResolvedTrue != null && s.BHB > 1.5 && mark("rebound")) { tr.rebound = true; note("event", "Nausea is back and breathing is faster again.", "warn", "overlap"); }

      if (s.K <= 2.3) end("arrest-lowk", "Cardiac arrest: ventricular fibrillation with a potassium of " + r1(s.K) + ".");
      else if (s.K >= 7.5) end("arrest-highk", "Cardiac arrest with a potassium of " + r1(s.K) + ".");
      else if (s.V >= 10.5) end("shock", "Cardiac arrest from untreated volume loss.");
      else if (d.pH < 6.8) end("acid", "Cardiac arrest with a pH of " + r2(d.pH) + ".");
      else if (s.G < 25) end("hypo", "Unrousable with a glucose of " + Math.round(s.G) + ". Emergency team called.");
      else if (s.V < -3.2) end("overload", "Respiratory failure from fluid overload. Emergency team called.");

      for (var i = sim.pending.length - 1; i >= 0; i--) {
        if (sim.pending[i].due <= sim.t + 1e-9) { deliver(sim.pending[i]); sim.pending.splice(i, 1); }
      }
      if (Math.round(sim.t * 60) % 5 === 0) record();
    }

    sim.step = function (minutes) {
      for (var i = 0; i < minutes && sim.status === "active"; i++) tick();
    };

    sim.debrief = function () { return debrief(sim); };
    return sim;
  }

  function hm(t) {
    if (t == null) return "never";
    var m = Math.round(t * 60), h = Math.floor(m / 60);
    return h ? h + " h " + (m % 60) + " min" : m + " min";
  }
  function maxGap(times, start, endT) {
    var prev = start, g = 0;
    times.forEach(function (x) { if (x >= start) { g = Math.max(g, x - prev); prev = x; } });
    return Math.max(g, endT - prev);
  }

  // Score the run against the consensus report. Every line names the claim it rests on.
  function debrief(sim) {
    var tr = sim.track, p = sim.p, out = [], endT = sim.t, d = derive(sim.s, p);
    function add(grade, title, detail, claim) { out.push({ grade: grade, title: title, detail: detail, claim: claim }); }

    if (tr.tFluids == null) add("bad", "No fluids were given", "Volume loss was never treated.", "fluid-rate");
    else add(tr.tFluids <= 0.5 ? "good" : "warn", "Fluids started at " + hm(tr.tFluids), "Total given: " + r1(sim.totals.saline + sim.totals.balanced) + " L (" + r1(sim.totals.saline) + " L saline, " + r1(sim.totals.balanced) + " L balanced).", "fluid-rate");

    if (tr.tInsulin == null) add("bad", "Insulin was never started", "Fluids lower glucose but do not stop ketone production.", "insulin-rate");
    else {
      if (tr.kKnownAtInsulin == null) add(tr.kTrueAtInsulin < 3.5 ? "bad" : "warn", "Insulin started before a potassium result", "The true level at that moment was " + r1(tr.kTrueAtInsulin) + " mmol/L." + (tr.kTrueAtInsulin < 3.5 ? " Below 3.5 the report says to replace potassium first." : ""), "k-hold");
      else if (tr.kTrueAtInsulin < 3.5) add("bad", "Insulin started with potassium at " + r1(tr.kTrueAtInsulin) + " mmol/L", "Below 3.5 the report says to replace potassium first.", "k-hold");
      else add("good", "Potassium was known (" + r1(tr.kKnownAtInsulin) + " mmol/L) before insulin", "Insulin began at " + hm(tr.tInsulin) + ".", "k-hold");
      var want = tr.gAtInsulin < 250 ? 0.05 : 0.1, got = tr.rateAtInsulin;
      add(Math.abs(got - want) <= 0.021 || (want === 0.05 && got <= 0.121 && got >= 0.029) ? "good" : "warn", "Starting insulin rate " + got.toFixed(2) + " units/kg/h", "The report's fixed rate is 0.1 units/kg/h, falling to 0.05 once glucose is under 250 mg/dL.", "insulin-rate");
    }

    var lowK = tr.minKRx == null ? tr.minK : tr.minKRx, startedLow = p.init.K < 3.5;
    if (tr.minK <= 2.5) add("bad", "Potassium fell to " + r1(tr.minK) + " mmol/L", "This is the range tied to higher mortality.", "k-severe");
    else if (lowK < 3.0) add("bad", "Potassium fell to " + r1(lowK) + " mmol/L on insulin", "Replacement was too little or too late.", "k-replace");
    else if (lowK < 3.5 && !startedLow) add("warn", "Potassium dipped to " + r1(lowK) + " mmol/L", "Common during treatment, and avoidable with earlier replacement.", "k-severe");
    else if (lowK < 3.5) add("info", "Potassium dipped back to " + r1(lowK) + " mmol/L once insulin started", "Expected when the starting level is low. Replacement kept pace. Total replaced: " + Math.round(sim.totals.k) + " mmol.", "k-severe");
    else add("good", "Potassium stayed at or above 3.5 mmol/L on insulin", "Lowest value " + r1(lowK) + ". Total replaced: " + Math.round(sim.totals.k) + " mmol.", "k-replace");
    if (tr.maxK >= 6.0 && tr.tK != null) add("warn", "Potassium rose to " + r1(tr.maxK) + " mmol/L", "Replacement ran while the level was already high.", "k-replace");

    if (tr.minG < 40) add("bad", "Glucose fell to " + Math.round(tr.minG) + " mg/dL", "Severe hypoglycaemia. Dextrose was needed sooner, with a lower insulin rate.", "hypo");
    else if (tr.minG < 70) add("bad", "Glucose fell to " + Math.round(tr.minG) + " mg/dL", "Hypoglycaemia. Add dextrose and halve the insulin rate once glucose is under 250.", "hypo");
    else if (tr.tDex != null) add(tr.gAtDex <= 260 ? "good" : "info", "Dextrose added with glucose at " + Math.round(tr.gAtDex) + " mg/dL", "Lowest glucose in the run: " + Math.round(tr.minG) + " mg/dL.", "dextrose");
    else if (tr.minG < 250 && tr.tInsulin != null) add("warn", "Glucose went under 250 mg/dL with no dextrose running", "Lowest glucose: " + Math.round(tr.minG) + " mg/dL.", "dextrose");

    tr.bicarb.forEach(function (b) {
      add(b.pH < 7.0 ? "info" : "warn", "Bicarbonate given at pH " + r2(b.pH).toFixed(2), b.pH < 7.0 ? "Within the range where the report says it may be considered." : "Not indicated at this pH.", "bicarb");
    });

    if (tr.tInsulin != null) {
      var gG = maxGap(tr.fingerTimes.concat((sim.known.G ? sim.known.G.hist : []).map(function (h) { return h.t; })).sort(function (a, b) { return a - b; }), tr.tInsulin, endT);
      add(gG <= 2.1 ? "good" : "warn", "Longest gap between glucose checks: " + hm(gG), "The report asks for a check every 1 to 2 hours.", "monitor");
      var gK = maxGap(tr.kTimes.slice().sort(function (a, b) { return a - b; }), tr.tInsulin, endT);
      add(gK <= 4.2 ? "good" : "warn", "Longest gap between potassium checks: " + hm(gK), "Two hours after insulin starts, then every 4 hours.", "monitor");
    }

    var resolved = severity(d) === "resolved";
    if (sim.ending === "declared") {
      if (!resolved) add("bad", "Handed over before DKA had resolved", "Ketones " + r1(d.BHB) + " mmol/L, pH " + r2(d.pH).toFixed(2) + ", bicarbonate " + r1(d.HCO3) + ".", "resolution");
      else add("good", "DKA resolved at " + hm(tr.tResolvedTrue), "Ketones " + r1(d.BHB) + " mmol/L, pH " + r2(d.pH).toFixed(2) + ", bicarbonate " + r1(d.HCO3) + ".", "resolution");
      if (tr.tIvStop != null && tr.tBasal == null) add("bad", "Infusion stopped with no subcutaneous insulin on board", "Ketones will return within hours.", "overlap");
      else if (tr.tIvStop != null && tr.tIvStop - tr.tBasal < 0.95) add("warn", "Only " + hm(tr.tIvStop - tr.tBasal) + " of overlap before stopping the infusion", "The report asks for 1 to 2 hours.", "overlap");
      else if (tr.tIvStop != null) add("good", "Subcutaneous insulin overlapped the infusion by " + hm(tr.tIvStop - tr.tBasal), "", "overlap");
      else if (tr.tBasal == null) add("info", "Still on the infusion at handover", "Subcutaneous insulin has not been started.", "overlap");
    } else if (sim.ending) {
      add("bad", "The case ended in a critical event", sim.log[sim.log.length - 1].text, "");
    }
    if (tr.rebound) add("bad", "Ketoacidosis came back after it had cleared", "Insulin cover lapsed.", "overlap");
    if (sim.totals.saline > 3 && d.clEff > 2.5) add("info", "Saline left a chloride acidosis of about " + r1(d.clEff) + " mmol/L", "It lowers bicarbonate with a normal anion gap and can delay the resolution criteria.", "fluid-type");

    var bad = out.filter(function (x) { return x.grade === "bad"; }).length, warn = out.filter(function (x) { return x.grade === "warn"; }).length;
    return {
      lines: out, bad: bad, warn: warn, resolved: resolved && sim.ending === "declared",
      tResolved: tr.tResolvedTrue, elapsed: endT,
      headline: sim.ending && sim.ending !== "declared" ? "The patient did not make it through this run" : resolved ? (bad ? "Resolved, with harm along the way" : warn ? "Resolved, with points to tighten" : "Resolved cleanly") : "Not resolved at handover"
    };
  }

  // The reference path: the consensus report followed step by step. Drives Watch mode and the tests.
  function autopilot(sim) {
    var a = sim.auto || (sim.auto = { lastFinger: -9, lastGas: -9, lastBmp: -9, lastKet: -9, stopAt: null });
    var k = sim.known, rx = sim.rx, p = sim.p, t = sim.t, eug = p.thr < 100;
    function pendingHas(test) { return sim.pending.some(function (j) { return j.test === test; }); }
    if (t < 0.001 && !a.started) {
      a.started = true;
      ["exam", "finger", "ketone", "vbg", "bmp", "ecg"].forEach(function (x) { sim.order(x); });
      a.lastFinger = a.lastGas = a.lastBmp = a.lastKet = 0;
      sim.order("fluid", { type: "saline", rate: 1.0 });
      if (eug) sim.order("dextrose", 10);
      return;
    }
    if (rx.fluidRate === 1.0 && t >= 2) sim.order("fluid", { type: "saline", rate: 0.5 });
    if (rx.fluidRate === 0.5 && t >= 4) sim.order("fluid", { type: "saline", rate: 0.25 });
    // Hydration is judged at the bedside; the reference path reads it from the state.
    if (rx.fluidRate === 0.25 && sim.s.V < 0.6) sim.order("fluid", { type: "saline", rate: 0.125 });
    if (rx.fluidRate === 0.125 && sim.s.V < -0.1) sim.order("fluid", { type: "saline", rate: 0 });

    if (t - a.lastFinger >= 1 && !pendingHas("finger")) { sim.order("finger"); a.lastFinger = t; }
    var gasEvery = (k.K && k.K.v < 3.6) || a.stopAt != null ? 1 : 2;
    if (t - a.lastGas >= gasEvery && !pendingHas("vbg")) { sim.order("vbg"); a.lastGas = t; }
    if (t - a.lastKet >= 2 && !pendingHas("ketone")) { sim.order("ketone"); a.lastKet = t; }
    if (t - a.lastBmp >= 4 && !pendingHas("bmp")) { sim.order("bmp"); a.lastBmp = t; }

    if (k.K) {
      var want = k.K.v < 3.5 ? "20ph" : k.K.v < 5.0 ? "30perL" : "off";
      if (want === "30perL" && rx.fluidRate <= 0.25 && k.K.v < 4.0) want = "10ph";
      if (want !== rx.kMode) sim.order("potassium", want);
      if (rx.insulin === 0 && sim.track.tIvStop == null && k.K.v >= 3.5) sim.order("insulin", eug ? 0.05 : 0.1);
    }
    if (k.G && rx.insulin > 0) {
      if (k.G.v < 250 && rx.insulin > 0.05) sim.order("insulin", 0.05);
      if (k.G.v < 250 && rx.dex === 0) sim.order("dextrose", 5);
      if (k.G.v < 150 && rx.dex === 5) sim.order("dextrose", 10);
      if (k.G.v > 260 && rx.dex === 10 && !eug) sim.order("dextrose", 5);
    }
    if (sim.canResolve() && rx.basalAt == null) { sim.order("basal"); a.stopAt = t + 1.5; }
    if (a.stopAt != null && t >= a.stopAt && rx.insulin > 0) { sim.order("insulin", 0); if (rx.dex) sim.order("dextrose", 0); a.doneAt = t + 0.5; }
    if (a.doneAt != null && t >= a.doneAt) sim.declare();
  }

  return { create: create, derive: derive, severity: severity, autopilot: autopilot, PATIENTS: PATIENTS, TESTS: TESTS, CLAIMS: CLAIMS, SOURCES: SOURCES, hm: hm };
});
