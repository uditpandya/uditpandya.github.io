/*
 * Synthetic Patient Simulator: core engine.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 *
 * The engine knows nothing about any one disease. Each condition lives in its own
 * file under conditions/ and calls SimCore.register(model). A model can provide:
 *
 *   lab     A deterministic course for one typical patient, read at any time on a
 *           clock: what the anatomy looks like, vital signs, ECG, markers, and the
 *           events that have happened so far. Drives the side-by-side lab.
 *   cohort  A randomized course for one synthetic patient. Drives cohort
 *           generation and the JSON export.
 *
 * Every number in a model is a SIMULATOR SETTING chosen to mirror how standard
 * textbooks describe the condition. They are not published estimates. See NOTES.md.
 *
 * No DOM code here, so the engine also runs in Node for tests.
 */
(function (root) {
  "use strict";

  var MODELS = {};
  var ORDER = [];

  function register(model) {
    if (!model || !model.id) throw new Error("A model needs an id");
    if (!MODELS[model.id]) ORDER.push(model.id);
    MODELS[model.id] = model;
  }

  // ---------- small helpers models can use ----------
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function round(x, d) { var m = Math.pow(10, d || 0); return Math.round(x * m) / m; }
  function lerp(a, b, k) { return a + (b - a) * clamp(k, 0, 1); }
  // 0 before a, 1 after b, smooth in between
  function ramp(t, a, b) {
    if (t <= a) return 0;
    if (t >= b) return 1;
    var k = (t - a) / (b - a);
    return k * k * (3 - 2 * k);
  }
  // Same, but measured on a log time axis (for things that unfold from minutes to days)
  function logRamp(t, a, b) {
    if (t <= a) return 0;
    if (t >= b) return 1;
    return ramp(Math.log(t), Math.log(a), Math.log(b));
  }

  // ---------- seeded random numbers ----------
  function makeRng(seed) {
    var a = (seed >>> 0) || 1;
    function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      next: next,
      chance: function (p) { return next() < p; },
      between: function (min, max) { return min + (max - min) * next(); },
      int: function (min, max) { return Math.floor(min + (max - min + 1) * next()); },
      weighted: function (items, key) {
        var total = 0, i;
        for (i = 0; i < items.length; i++) total += items[i][key];
        var r = next() * total;
        for (i = 0; i < items.length; i++) { r -= items[i][key]; if (r <= 0) return items[i]; }
        return items[items.length - 1];
      }
    };
  }

  // ---------- age-normal vital signs and labs (approximate reference ranges) ----------
  var NORMS = [
    { upTo: 1 / 12, hr: [100, 160], rr: [30, 60], sbp: [60, 80], wbc: [9, 30] },
    { upTo: 1, hr: [100, 150], rr: [30, 50], sbp: [70, 100], wbc: [6, 17.5] },
    { upTo: 3, hr: [90, 140], rr: [24, 40], sbp: [85, 105], wbc: [6, 17] },
    { upTo: 12, hr: [80, 120], rr: [18, 30], sbp: [90, 115], wbc: [4.5, 14.5] },
    { upTo: 18, hr: [60, 100], rr: [12, 20], sbp: [100, 125], wbc: [4.5, 13] },
    { upTo: 200, hr: [60, 100], rr: [12, 20], sbp: [110, 140], wbc: [4, 11] }
  ];
  function normsFor(ageYears) {
    for (var i = 0; i < NORMS.length; i++) if (ageYears <= NORMS[i].upTo) return NORMS[i];
    return NORMS[NORMS.length - 1];
  }
  function sampleVitals(ageYears, rng, stress) {
    // stress: 0 calm, 1 pain or dehydration, 2 tissue ischemia or shock
    var n = normsFor(ageYears);
    var hr = rng.between(n.hr[0], n.hr[1]), rr = rng.between(n.rr[0], n.rr[1]);
    var sbp = rng.between(n.sbp[0], n.sbp[1]), temp = rng.between(36.6, 37.4);
    if (stress >= 1) { hr *= rng.between(1.08, 1.2); rr *= rng.between(1.0, 1.15); }
    if (stress >= 2) {
      hr *= rng.between(1.12, 1.3); rr *= rng.between(1.1, 1.3);
      sbp *= rng.between(0.75, 0.9); temp = rng.between(37.6, 39.0);
    }
    return { hr: Math.round(hr), rr: Math.round(rr), sbp: Math.round(sbp), temp: round(temp, 1) };
  }
  function sampleLabs(ageYears, rng, ischemic) {
    var n = normsFor(ageYears);
    var wbc = ischemic && rng.chance(0.75) ? rng.between(n.wbc[1], n.wbc[1] * 1.6) : rng.between(n.wbc[0], n.wbc[1]);
    // Lactate can stay normal even when bowel is ischemic, so it is not always raised.
    var lactate = ischemic && rng.chance(0.65) ? rng.between(2.3, 6.0) : rng.between(0.6, 1.9);
    return { wbc: round(wbc, 1), lactate: round(lactate, 1) };
  }

  // ---------- time formatting (the clock runs in hours) ----------
  function formatTime(h) {
    if (h <= 0) return "Onset";
    var min = h * 60;
    if (min < 60) return Math.round(min) + " min";
    if (h < 48) return (h < 10 ? round(h, 1) : Math.round(h)) + " h";
    var d = h / 24;
    if (d < 60) return Math.round(d) + " days";
    var mo = d / 30.44;
    if (mo < 24) return Math.round(mo) + " months";
    return Math.round(d / 365.25) + " years";
  }

  // A clock is linear or log. Position runs 0..1 along the scrubber.
  function makeClock(min, max, log) {
    var lo = log ? Math.max(min, 1 / 60) : min;
    return {
      min: lo, max: max, log: !!log,
      toTime: function (pos) {
        pos = clamp(pos, 0, 1);
        if (!log) return lo + (max - lo) * pos;
        return Math.exp(Math.log(lo) + (Math.log(max) - Math.log(lo)) * pos);
      },
      toPos: function (t) {
        if (!log) return clamp((t - lo) / (max - lo), 0, 1);
        return clamp((Math.log(Math.max(t, lo)) - Math.log(lo)) / (Math.log(max) - Math.log(lo)), 0, 1);
      }
    };
  }
  // One clock that covers both panes of the lab. Log time if either model needs it.
  function sharedClock(a, b) {
    var ca = MODELS[a].lab.clock, cb = MODELS[b].lab.clock;
    var max = Math.max(ca.max, cb.max);
    if (!ca.log && !cb.log) return makeClock(Math.min(ca.min, cb.min), max, false);
    var mins = [ca, cb].filter(function (c) { return c.log; }).map(function (c) { return c.min; });
    return makeClock(Math.max(Math.min.apply(null, mins), 1 / 60), max, true);
  }

  // ---------- cohort generation ----------
  function ageLabel(y) {
    if (y < 1 / 12) return Math.max(1, Math.round(y * 365)) + " days";
    if (y < 2) return Math.max(1, Math.floor(y * 12)) + " months";
    return Math.floor(y) + " years";
  }

  function sampleAge(model, rng, constraint) {
    var lo = constraint && constraint.min != null ? constraint.min : -Infinity;
    var hi = constraint && constraint.max != null ? constraint.max : Infinity;
    var bands = [];
    model.ageBands.forEach(function (b) {
      var a = Math.max(b.min, lo), z = Math.min(b.max, hi);
      if (z > a) bands.push({ min: a, max: z, w: b.w * (z - a) / (b.max - b.min) });
    });
    if (bands.length) {
      var band = rng.weighted(bands, "w");
      return { years: rng.between(band.min, band.max), atypical: false };
    }
    // The request sits outside the usual ages: sample the requested range and flag it.
    var a2 = isFinite(lo) ? lo : 0, z2 = isFinite(hi) ? hi : a2 + 20;
    return { years: rng.between(a2, Math.max(a2 + 1 / 12, z2)), atypical: true };
  }

  function makePatient(modelId, rng, constraint, index) {
    var model = MODELS[modelId];
    var age = sampleAge(model, rng, constraint);
    var sex = constraint && constraint.sex ? constraint.sex : (rng.chance(model.maleShare) ? "male" : "female");
    var delay = round(rng.between(model.delayHours[0], model.delayHours[1]), 1);
    var course = model.cohort({ delayHours: delay, ageYears: age.years }, rng, SimCore);
    return {
      id: "SYN-" + String(index + 1).padStart(3, "0"),
      condition: modelId,
      conditionLabel: model.label,
      ageYears: round(age.years, 3),
      ageLabel: ageLabel(age.years),
      atypicalAge: age.atypical,
      sex: sex,
      hoursToPresentation: delay,
      treatedAtHours: course.treatedAt,
      vitals: sampleVitals(age.years, rng, course.ischemic ? 2 : 1),
      labs: sampleLabs(age.years, rng, course.ischemic),
      findings: course.findings,
      imaging: course.imaging,
      bowelIschemia: course.ischemic,
      severeCourse: course.severe,
      treatment: course.treatment,
      outcome: course.outcome,
      lengthOfStayDays: course.lengthOfStayDays,
      timeline: course.timeline
    };
  }

  function generate(spec, seed) {
    var rng = makeRng(seed);
    var conds = spec.conditions.filter(function (c) { return MODELS[c] && MODELS[c].cohort; });
    var out = [];
    if (!conds.length) return out;
    var constraint = { sex: spec.sex };
    if (spec.age) { constraint.min = spec.age.min; constraint.max = spec.age.max; }
    for (var i = 0; i < spec.count; i++) out.push(makePatient(conds[i % conds.length], rng, constraint, i));
    return out;
  }

  // ---------- plain-text prompt parser (rules, no AI) ----------
  var WORD_NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, twenty: 20, fifty: 50, hundred: 100 };

  function parsePrompt(text) {
    var s = " " + String(text || "").toLowerCase().replace(/[,;!?]/g, " ") + " ";
    var notes = [];
    var age = null, m;

    // Treatment times for what-if questions: "caught at hour 6 vs 48", "opened at 60 min",
    // "repaired at year 18", "not treated". Read in order; they fill pane A, then pane B.
    var times = [], lastUnit = null;
    var UNIT_H = { minute: 1 / 60, min: 1 / 60, hour: 1, hr: 1, h: 1, day: 24, year: 24 * 365.25 };
    function unitKey(u) { u = u.replace(/s$/, ""); return u === "mins" ? "min" : u; }
    var timeRe = /\b(hour|hr|minute|min|day|year)s?\s+(\d+(?:\.\d+)?)\b|\b(\d+(?:\.\d+)?)\s*(minutes?|mins?|hours?|hrs?|h)\b|\b(?:at|after)\s+(\d+(?:\.\d+)?)\s*(days?|years?)\b|\b(not treated|untreated|never (?:opened|treated|repaired)|no treatment|no repair|not repaired|never)\b/g;
    s = s.replace(timeRe, function (all, u1, n1, n2, u2, n3, u3, none) {
      if (none) { times.push(null); return " "; }
      var n = parseFloat(n1 || n2 || n3), u = unitKey(u1 || u2 || u3);
      lastUnit = u;
      times.push(n * UNIT_H[u]);
      return " ";
    });
    if (lastUnit) {
      s = s.replace(/\b(vs\.?|versus|and|or)\s+(\d+(?:\.\d+)?)\b(?!\s*(days?|weeks?|months?|years?|patients|children|people|cases))/g, function (all, w, n) {
        times.push(parseFloat(n) * UNIT_H[lastUnit]);
        return " " + w + " ";
      });
    }

    function toYears(n, unit) {
      if (!unit) return n;
      if (/^day/.test(unit)) return n / 365;
      if (/^(week|wk)/.test(unit)) return n / 52;
      if (/^(month|mo)/.test(unit)) return n / 12;
      return n;
    }
    var UNIT = "(days?|weeks?|wks?|months?|mos?|years?|yrs?)?";

    m = s.match(new RegExp("(aged?|between|from)?\\s*(\\d+(?:\\.\\d+)?)\\s*" + UNIT + "\\s*(-|to|and)\\s*(\\d+(?:\\.\\d+)?)\\s*" + UNIT));
    if (m && (m[1] || m[3] || m[6])) {
      var u2 = m[6] || m[3];
      age = { min: toYears(parseFloat(m[2]), m[3] || u2), max: toYears(parseFloat(m[5]), u2) };
      s = s.replace(m[0], " ");
    }
    m = s.match(new RegExp("(?:under|below|younger than|less than|<)\\s*(\\d+(?:\\.\\d+)?)\\s*" + UNIT));
    if (m) { age = age || {}; age.max = toYears(parseFloat(m[1]), m[2]); s = s.replace(m[0], " "); }
    m = s.match(new RegExp("(?:over|above|older than|more than|>)\\s*(\\d+(?:\\.\\d+)?)\\s*" + UNIT));
    if (m) { age = age || {}; age.min = toYears(parseFloat(m[1]), m[2]); s = s.replace(m[0], " "); }
    m = s.match(/(\d+(?:\.\d+)?)[\s-]*(days?|weeks?|months?|years?|yrs?)[\s-]*old/);
    if (!age && m) {
      var exact = toYears(parseFloat(m[1]), m[2]);
      var span = /^(year|yr)/.test(m[2]) ? 1 : (/^month/.test(m[2]) ? 1 / 12 : 1 / 52);
      age = { min: exact, max: exact + span };
      s = s.replace(m[0], " ");
    }
    if (!age) {
      if (/\b(newborns?|neonates?|neonatal)\b/.test(s)) age = { min: 0, max: 1 / 12 };
      else if (/\b(infants?|babies|baby)\b/.test(s)) age = { min: 0, max: 1 };
      else if (/\btoddlers?\b/.test(s)) age = { min: 1, max: 3 };
      else if (/\b(children|child|kids?|pediatric|paediatric)\b/.test(s)) age = { min: 0, max: 12 };
      else if (/\b(elderly|older adults?|seniors?|geriatric)\b/.test(s)) age = { min: 65, max: 100 };
      else if (/\badults?\b/.test(s)) age = { min: 18, max: 100 };
    }

    var sex = null;
    if (/\b(female|females|girls?|women|woman)\b/.test(s)) sex = "female";
    else if (/\b(male|males|boys?|men|man)\b/.test(s)) sex = "male";

    // Each model lists words that name it. Generic "volvulus" is resolved by age below.
    var conds = [];
    ORDER.forEach(function (id) {
      var kw = MODELS[id].keywords || [];
      for (var i = 0; i < kw.length; i++) {
        if (new RegExp(kw[i]).test(s)) { conds.push(id); break; }
      }
    });
    if (/volvul/.test(s) && conds.indexOf("midgut") < 0 && conds.indexOf("sigmoid") < 0) {
      var intus = conds.indexOf("intussusception") >= 0;
      if (age && age.max != null && age.max <= 18) conds.push("midgut");
      else if (age && age.min != null && age.min >= 18) conds.push("sigmoid");
      else if (intus) { conds.push("midgut"); notes.push("\"Volvulus\" next to intussusception reads as midgut volvulus, the infant form."); }
      else { conds.push("midgut", "sigmoid"); notes.push("\"Volvulus\" with no age covers two diseases: midgut (infants) and sigmoid (older adults)."); }
    }
    var compare = /\b(compare|vs\.?|versus|differentiate|difference|side by side)\b/.test(s) || conds.length > 1;
    var planned = /heart failure|\bchf\b|\bcopd\b|emphysema|bronchitis/.test(s);
    if (planned) notes.push("Congestive heart failure and COPD are planned for the next version.");
    if (!conds.length) {
      conds = ["intussusception", "midgut"];
      compare = true;
      if (!planned) notes.push(/\b(with|has|have|having|of)\b/.test(s)
        ? "That condition is not modeled yet, so this shows intussusception next to midgut volvulus."
        : "No condition named, so this shows intussusception next to midgut volvulus.");
      else notes.push("For now, this shows intussusception next to midgut volvulus.");
    }
    // A cohort is generated only when the question asks for patients or gives a count.
    var wantsCohort = /\b(\d{1,4})\b/.test(s) || /\b(patients|cohort|generate|cases|people|records|dataset)\b/.test(s) ||
      new RegExp("\\b(" + Object.keys(WORD_NUM).join("|") + ")\\b").test(s);

    var count = null;
    m = s.match(/\b(\d{1,4})\b/);
    if (m) count = parseInt(m[1], 10);
    if (count == null) {
      for (var w in WORD_NUM) if (new RegExp("\\b" + w + "\\b").test(s)) { count = WORD_NUM[w]; break; }
    }
    if (count == null) count = 10;
    if (count > 200) { notes.push("Capped at 200 patients."); count = 200; }
    if (count < 1) count = 1;

    if (age) {
      if (age.min == null) age.min = 0;
      if (age.max == null) age.max = 100;
      if (age.min > age.max) { var tmp = age.min; age.min = age.max; age.max = tmp; }
      conds.forEach(function (c) {
        var ta = MODELS[c].typicalAge;
        if (ta && (age.max < ta[0] || age.min > ta[1])) {
          notes.push("Those ages are unusual for " + MODELS[c].label.toLowerCase() + ", so those patients are flagged as atypical.");
        }
      });
    }
    var labOnly = conds.filter(function (c) { return !MODELS[c].cohort; });
    if (labOnly.length) {
      notes.push(labOnly.map(function (c) { return MODELS[c].label; }).join(" and ") +
        (labOnly.length > 1 ? " are" : " is") + " in the side-by-side lab only for now; cohorts and export cover the gut models.");
    }
    return { count: count, conditions: conds, age: age, sex: sex, compare: compare, notes: notes, times: times, wantsCohort: wantsCohort };
  }

  function describeSpec(spec) {
    var cohortConds = spec.conditions.filter(function (c) { return MODELS[c].cohort; });
    var parts = [];
    if (cohortConds.length) parts.push(spec.count + " patient" + (spec.count === 1 ? "" : "s") + " with " +
      cohortConds.map(function (c) { return MODELS[c].label.toLowerCase(); }).join(" or "));
    if (spec.age) {
      var lo = spec.age.min, hi = spec.age.max;
      parts.push("age " + (lo <= 0 ? "birth" : ageLabel(lo)) + " to " + (hi >= 100 ? "any age" : ageLabel(hi)));
    }
    if (spec.sex) parts.push(spec.sex + " only");
    return parts.join(", ");
  }

  // ---------- export, loosely shaped like FHIR R4 ----------
  var REF_DATE = "2026-01-01"; // Fixed, synthetic reference date for derived dates.
  function isoMinusYears(iso, years) {
    var d = new Date(iso + "T00:00:00Z");
    d.setUTCDate(d.getUTCDate() - Math.round(years * 365.25));
    return d.toISOString().slice(0, 10);
  }
  function plusHours(iso, h) {
    var d = new Date(iso + "T08:00:00Z");
    d.setTime(d.getTime() + h * 3600 * 1000);
    return d.toISOString();
  }
  var LOINC = {
    hr: ["8867-4", "Heart rate", "/min"],
    rr: ["9279-1", "Respiratory rate", "/min"],
    sbp: ["8480-6", "Systolic blood pressure", "mm[Hg]"],
    temp: ["8310-5", "Body temperature", "Cel"],
    wbc: ["6690-2", "Leukocytes [#/volume] in Blood by Automated count", "10*3/uL"],
    lactate: ["2524-7", "Lactate [Moles/volume] in Serum or Plasma", "mmol/L"]
  };

  function toFhirBundle(patients, meta) {
    var tag = [{ system: "urn:synthetic-patient-simulator", code: "synthetic", display: "Synthetic data, not a real person" }];
    var entries = [];
    patients.forEach(function (p) {
      var pid = p.id.toLowerCase();
      var arrival = plusHours(REF_DATE, p.hoursToPresentation);
      var model = MODELS[p.condition];
      entries.push({ resource: {
        resourceType: "Patient", id: pid, meta: { tag: tag }, gender: p.sex,
        birthDate: isoMinusYears(REF_DATE, p.ageYears),
        extension: [{ url: "urn:synthetic-patient-simulator:age-at-onset", valueString: p.ageLabel }]
      } });
      var codings = model.codes.map(function (c) { return { system: "http://hl7.org/fhir/sid/icd-10-cm", code: c.code, display: c.display }; });
      entries.push({ resource: {
        resourceType: "Condition", id: pid + "-condition", meta: { tag: tag },
        subject: { reference: "Patient/" + pid },
        code: { coding: codings, text: model.label },
        onsetDateTime: plusHours(REF_DATE, 0),
        recordedDate: arrival,
        bodySite: [{ text: model.region }],
        note: [{ text: "Findings: " + p.findings.map(function (f) { return f.label; }).join("; ") +
          ". Imaging: " + p.imaging.sign + ". Treatment: " + p.treatment + ". Outcome: " + p.outcome + "." }]
      } });
      var vals = { hr: p.vitals.hr, rr: p.vitals.rr, sbp: p.vitals.sbp, temp: p.vitals.temp, wbc: p.labs.wbc, lactate: p.labs.lactate };
      Object.keys(vals).forEach(function (k) {
        entries.push({ resource: {
          resourceType: "Observation", id: pid + "-" + k, meta: { tag: tag }, status: "final",
          subject: { reference: "Patient/" + pid }, effectiveDateTime: arrival,
          code: { coding: [{ system: "http://loinc.org", code: LOINC[k][0], display: LOINC[k][1] }] },
          valueQuantity: { value: vals[k], unit: LOINC[k][2], system: "http://unitsofmeasure.org", code: LOINC[k][2] }
        } });
      });
    });
    return {
      resourceType: "Bundle", type: "collection", meta: { tag: tag },
      timestamp: new Date().toISOString(),
      identifier: { system: "urn:synthetic-patient-simulator:run", value: "seed-" + meta.seed },
      entry: entries,
      _simulator: {
        note: "Synthetic data for education and product testing. Not medical advice and not real patients.",
        prompt: meta.prompt, seed: meta.seed, version: "0.1.0"
      }
    };
  }

  var SimCore = {
    MODELS: MODELS, ORDER: ORDER, register: register,
    util: { clamp: clamp, round: round, lerp: lerp, ramp: ramp, logRamp: logRamp },
    makeRng: makeRng, generate: generate, parsePrompt: parsePrompt, describeSpec: describeSpec,
    toFhirBundle: toFhirBundle, ageLabel: ageLabel, formatTime: formatTime,
    makeClock: makeClock, sharedClock: sharedClock,
    FIELD_ORDER: [
      ["who", "Who it usually affects"],
      ["onset", "How it starts"],
      ["symptoms", "Key symptoms"],
      ["exam", "Key exam finding"],
      ["test", "Test that shows it"],
      ["sign", "Classic sign"],
      ["treatment", "First-line treatment"],
      ["clock", "How fast the clock runs"],
      ["ifDelayed", "If care is delayed"]
    ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports = SimCore;
  root.SimCore = SimCore;
})(typeof window !== "undefined" ? window : globalThis);
