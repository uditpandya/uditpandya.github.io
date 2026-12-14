/*
 * Synthetic Patient Simulator: cohort export for every condition in the library.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 *
 * Each synthetic patient is one run of a condition's own model with a varied age, sex,
 * treatment time and a small per-patient spread on vital signs. Everything is drawn from a
 * seeded generator, so the same choices and seed always give the same records. Rule-based,
 * no language model, nothing leaves the browser. No DOM code, so this also runs in Node.
 */
(function (S) {
  "use strict";
  var U = S.util || {};
  function round(x, d) { var m = Math.pow(10, d || 0); return Math.round(x * m) / m; }
  function clamp(x, lo, hi) { return Math.max(lo, Math.min(hi, x)); }
  function sysLabel(id) { var l = (S.SYSTEMS || []).filter(function (x) { return x.id === id; })[0]; return l ? l.label : "Other"; }

  var DAY = 1 / 365.25;
  var AGE_BANDS = {
    any: null,
    newborn: { min: 0, max: 28 * DAY, label: "newborns" },
    child: { min: 0, max: 17.99, label: "children" },
    adult: { min: 18, max: 64.99, label: "adults 18 to 64" },
    older: { min: 65, max: 100, label: "adults 65 and over" }
  };
  var CARE = { mixed: "mixed timing", early: "treated early", late: "treated late", never: "never treated" };
  var KINDS = {
    patients: "Patient records",
    timeline: "Vitals over time",
    summary: "Cohort summary"
  };
  var MAX_COUNT = 10000;

  // ---------- who gets each condition ----------
  function baseAge(m) {
    var p = String(m.lab && m.lab.patient || "").toLowerCase(), r;
    if ((r = /(\d+(?:\.\d+)?)[\s-]*(year|yr|month|week|day)s?[\s-]*old/.exec(p))) {
      var n = parseFloat(r[1]), u = r[2];
      return u === "day" ? n * DAY : u === "week" ? n * 7 * DAY : u === "month" ? n / 12 : n;
    }
    if (/newborn|neonat/.test(p)) return 5 * DAY;
    if (/infant|baby/.test(p)) return 0.5;
    if (m.typicalAge) return (m.typicalAge[0] + m.typicalAge[1]) / 2;
    return 50;
  }
  // The span of ages a condition plausibly reaches, around its typical patient.
  function ageRange(m) {
    var a = baseAge(m);
    if (m.typicalAge) return { min: m.typicalAge[0], max: m.typicalAge[1] };
    if (a < 28 * DAY) return { min: 0, max: 28 * DAY };
    if (a < 1) return { min: 1 / 12, max: 2 };
    if (a < 18) return { min: Math.max(0.5, a * 0.4), max: Math.min(17.99, a * 1.8 + 1) };
    if (a < 45) return { min: 18, max: 60 };
    return { min: Math.max(18, a - 25), max: Math.min(100, a + 25) };
  }
  var FEMALE_ONLY = /pregnan|eclamp|ectopic|postpartum|placent|hellp|amniotic|ovari|uter/;
  function sexRule(m) {
    var regions = [].concat(m.regions || []), kw = (m.id + " " + m.label + " " + (m.keywords || []).join(" ")).toLowerCase();
    if (regions.indexOf("testes") >= 0 || /testic|scrot|prostat/.test(kw)) return "male";
    if (regions.indexOf("uterus") >= 0 || regions.indexOf("ovaries") >= 0 || FEMALE_ONLY.test(kw)) return "female";
    return null;
  }
  function leanSex(m) {
    var p = String(m.lab && m.lab.patient || "").toLowerCase();
    if (/\b(woman|girl|female|mother)\b/.test(p)) return "female";
    if (/\b(man|boy|male)\b/.test(p)) return "male";
    return null;
  }
  function overlaps(r, band) { return !band || (r.max >= band.min && r.min <= band.max); }

  function groupWords(spec) {
    var sx = spec.sex === "female" ? 0 : spec.sex === "male" ? 1 : 2;
    var w = { newborn: ["newborn girls", "newborn boys", "newborns"], child: ["girls", "boys", "children"],
      adult: ["women 18 to 64", "men 18 to 64", "adults 18 to 64"], older: ["women 65 and over", "men 65 and over", "adults 65 and over"] }[spec.age];
    return w ? w[sx] : ["women", "men", "this group"][sx];
  }

  // ---------- scope: which conditions ----------
  function scopeIds(spec) {
    var all = S.ORDER.filter(function (id) { return S.MODELS[id] && S.MODELS[id].lab; });
    if (spec.scope === "condition") return all.indexOf(spec.condition) >= 0 ? [spec.condition] : [];
    if (spec.scope === "list") return (spec.conditions || []).filter(function (id) { return all.indexOf(id) >= 0; });
    if (spec.scope && spec.scope.indexOf("system:") === 0) {
      var sys = spec.scope.slice(7);
      return all.filter(function (id) { return S.MODELS[id].system === sys; });
    }
    return all;
  }
  // A broad scope drops conditions that cannot fit the requested ages or sex; a named one keeps them, flagged.
  function plan(spec) {
    var ids = scopeIds(spec), band = AGE_BANDS[spec.age] || null, notes = [];
    var broad = spec.scope === "all" || (spec.scope || "").indexOf("system:") === 0;
    var kept = ids.filter(function (id) {
      var m = S.MODELS[id], rule = sexRule(m);
      if (broad && !overlaps(ageRange(m), band)) return false;
      if (broad && spec.sex && spec.sex !== "any" && rule && rule !== spec.sex) return false;
      return true;
    });
    if (broad && kept.length < ids.length) notes.push((ids.length - kept.length) + " of " + ids.length + " conditions left out because they do not occur in " + groupWords(spec) + ".");
    if (!broad) kept.forEach(function (id) {
      var m = S.MODELS[id], rule = sexRule(m);
      if (band && !overlaps(ageRange(m), band)) notes.push(m.label + " is unusual in " + band.label + "; those records are flagged atypical.");
      if (spec.sex && spec.sex !== "any" && rule && rule !== spec.sex) notes.push(m.label + " only occurs in " + (rule === "female" ? "women" : "men") + ", so sex follows the condition.");
    });
    return { ids: kept, notes: notes };
  }

  // ---------- one patient ----------
  function treatTimes(lab) {
    var def = lab.scenarios.filter(function (s) { return s.id === lab.defaultScenario; })[0] || lab.scenarios[0];
    var ts = lab.scenarios.filter(function (s) { return s.treatAt != null && s.variant === def.variant; }).map(function (s) { return s.treatAt; });
    if (!ts.length) ts = lab.scenarios.filter(function (s) { return s.treatAt != null; }).map(function (s) { return s.treatAt; });
    ts.sort(function (a, b) { return a - b; });
    return { times: ts, variant: def.variant };
  }
  function harmFrac(lab, st, m0) {
    var mx = lab.metric.max || 100, falls = m0 >= mx * 0.9;
    var v = falls ? (m0 - st.metric) / (m0 || 1) : (st.metric - m0) / ((mx - m0) || 1);
    return clamp(v, 0, 1);
  }
  function ageGroup(y) {
    if (y < 28 * DAY) return "newborn";
    if (y < 1) return "infant";
    if (y < 18) return "child";
    if (y < 65) return "adult";
    return "older adult";
  }
  function ageLabel(y) {
    if (y < 28 * DAY) return Math.max(0, Math.round(y / DAY)) + " days";
    if (y < 2) return Math.round(y * 12) + " months";
    return Math.floor(y) + " years";
  }
  function parseLab(value) {
    var r = /^(-?[\d.]+)\s*(.*)$/.exec(String(value));
    return r ? { value: parseFloat(r[1]), unit: r[2] || "" } : { value: null, unit: "", text: String(value) };
  }

  function makePatient(id, rng, spec, index) {
    var m = S.MODELS[id], lab = m.lab, band = AGE_BANDS[spec.age] || null;
    var clock = S.makeClock(lab.clock.min, lab.clock.max, lab.clock.log);
    var tMin = clock.toTime(0), tMax = clock.toTime(1);

    // age: spread around the typical patient, kept inside the condition's span and the requested band
    var r = ageRange(m), lo = r.min, hi = r.max, atypical = false;
    if (band) {
      var l2 = Math.max(lo, band.min), h2 = Math.min(hi, band.max);
      if (l2 > h2) { l2 = band.min; h2 = band.max; atypical = true; }
      lo = l2; hi = h2;
    }
    var mid = clamp(baseAge(m), lo, hi), age;
    var spread = (hi - lo) / 4 || 1e-3;
    age = clamp(mid + (rng.next() + rng.next() + rng.next() - 1.5) * spread * 1.6, lo, hi);

    // sex: fixed by the condition where it must be, otherwise the request, otherwise a lean toward the typical patient
    var rule = sexRule(m), sex;
    if (rule) sex = rule;
    else if (spec.sex === "female" || spec.sex === "male") sex = spec.sex;
    else { var lean = leanSex(m); sex = lean ? (rng.chance(0.6) ? lean : (lean === "male" ? "female" : "male")) : (rng.chance(0.5) ? "female" : "male"); }

    // when care starts
    var tt = treatTimes(lab), T = null, care = spec.care || "mixed";
    if (tt.times.length && care !== "never") {
      if (care === "early") T = tt.times[0] * rng.between(0.6, 1.1);
      else if (care === "late") T = tt.times[tt.times.length - 1] * rng.between(0.9, 1.4);
      else if (!rng.chance(0.08)) {
        var w = tt.times.map(function (t, i) { return { t: t, w: tt.times.length - i + 1 }; });
        T = rng.weighted(w, "w").t * rng.between(0.75, 1.3);
      }
      if (T != null) T = clamp(T, tMin * 1.5, tMax * 0.9);
    }
    var sc = { id: "cohort", label: T == null ? "Never treated" : "Treated", treatAt: T, variant: tt.variant };
    var present = T != null ? Math.max(tMin, T * rng.between(0.35, 0.85)) : clamp((tt.times[0] || tMax / 4) * rng.between(0.4, 1.6), tMin, tMax * 0.9);

    // per-patient spread on vital signs, held for every time point
    var k = { hr: rng.between(0.92, 1.08), sbp: rng.between(0.93, 1.07), rr: rng.between(0.9, 1.1), spo2: rng.between(-2, 1.5), temp: rng.between(-0.3, 0.3) };
    function vitalsAt(t) {
      var st = lab.state(t, sc), v = st.vitals || {};
      var dead = (st.view && st.view.dead === true) || v.hr === 0;
      return {
        st: st,
        dead: !!dead,
        hr: v.hr == null ? null : dead ? 0 : Math.round(v.hr * k.hr),
        sbp: v.sbp == null ? null : dead ? 0 : Math.round(v.sbp * k.sbp),
        rr: v.rr == null ? null : dead ? 0 : Math.round(v.rr * k.rr),
        spo2: v.spo2 == null ? null : dead ? 0 : Math.round(clamp(v.spo2 + k.spo2, 40, 100)),
        temp: v.temp == null ? null : round(v.temp + k.temp, 1)
      };
    }
    var m0 = lab.state(tMin, sc).metric;
    var p = vitalsAt(present), end = vitalsAt(tMax);
    var atT = T == null ? end : vitalsAt(T);
    var frail = age >= 75 || age < 28 * DAY ? 1.4 : age >= 65 ? 1.15 : 1;
    // Outcome. A "Chance of ..." measure is a risk, so it is drawn against; any other measure is damage done.
    var label = lab.metric.label, mx = lab.metric.max || 100, outcome;
    if (/^chance/i.test(label)) {
      var deathRisk = /death|dies|fatal/i.test(label);
      var risk = clamp(atT.st.metric / mx, 0, 1) * frail;
      var died = end.dead || (deathRisk && rng.chance(Math.min(0.97, T == null ? risk : risk * 0.35)));
      outcome = died ? "died" : rng.chance(Math.min(0.9, T == null ? risk * 0.6 : risk * (deathRisk ? 0.3 : 0.6))) ? "survived with lasting harm" : "recovered";
    } else {
      var sev = clamp(harmFrac(lab, end.st, m0) * frail, 0, 1);
      if (end.dead || (T == null && sev >= 0.9 && rng.chance(0.7))) outcome = "died";
      else if (sev >= 0.3 || (sev >= 0.15 && rng.chance(sev * 2))) outcome = "survived with lasting harm";
      else outcome = "recovered";
    }
    var sevEnd = outcome === "died" ? 1 : clamp(harmFrac(lab, atT.st, m0), 0, 1);
    var code = (m.codes && m.codes[0]) || {};
    var labs = (p.st.markers || []).filter(function (mk) { return mk.label !== lab.metric.label; }).map(function (mk) {
      var pv = parseLab(mk.value), noisy = pv.value == null ? null : round(pv.value * rng.between(0.9, 1.1), String(pv.value).indexOf(".") > -1 ? 1 : 0);
      return { name: mk.label, value: noisy, unit: pv.unit };
    });

    var rec = {
      patient_id: "SYN-" + String(index + 1).padStart(6, "0"),
      condition_id: m.id,
      condition: m.label,
      body_system: sysLabel(m.system),
      icd10: code.code || "",
      icd10_display: code.display || "",
      age_years: age < 2 ? round(age, 3) : Math.floor(age),
      age_label: ageLabel(age),
      age_group: ageGroup(age),
      atypical_age: atypical,
      sex: sex,
      hours_to_presentation: round(present, present < 1 ? 2 : 1),
      hours_to_treatment: T == null ? null : round(T, T < 1 ? 2 : 1),
      treatment: T == null ? "none" : (lab.treatment || "treated"),
      stage_at_presentation: p.st.stage || "",
      heart_rate: p.hr,
      systolic_bp: p.sbp,
      respiratory_rate: p.rr,
      spo2_pct: p.spo2,
      temperature_c: p.temp,
      labs: labs,
      harm_measure: lab.metric.label,
      harm_at_presentation: p.st.metric,
      harm_at_end: end.st.metric,
      outcome: outcome,
      length_of_stay_days: outcome === "died" ? null : round(1 + sevEnd * 12 + rng.between(0, 3), 1),
      synthetic: true
    };
    rec._series = function (points) {
      var out = [];
      for (var i = 0; i < points; i++) {
        var t = clock.toTime(i / (points - 1)), v = vitalsAt(t);
        out.push({
          patient_id: rec.patient_id, condition_id: m.id, hours_since_onset: round(t, t < 1 ? 3 : 1),
          treated_by_then: T != null && t >= T, stage: v.st.stage || "",
          heart_rate: v.hr, systolic_bp: v.sbp, respiratory_rate: v.rr, spo2_pct: v.spo2, temperature_c: v.temp,
          harm_measure: lab.metric.label, harm: v.st.metric, synthetic: true
        });
      }
      return out;
    };
    return rec;
  }

  // ---------- a cohort ----------
  function build(spec) {
    var pl = plan(spec), count = clamp(Math.round(spec.count || 1000), 1, MAX_COUNT);
    var rng = S.makeRng((spec.seed | 0) || 1), out = [];
    if (!pl.ids.length) return { patients: [], notes: pl.notes.concat(["No condition fits these choices."]), ids: [] };
    // shuffle the condition order once, then deal patients out evenly
    var order = pl.ids.slice();
    for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(rng.next() * (i + 1)), x = order[i]; order[i] = order[j]; order[j] = x; }
    for (var n = 0; n < count; n++) out.push(makePatient(order[n % order.length], rng, spec, n));
    return { patients: out, notes: pl.notes, ids: order };
  }

  function median(a) {
    if (!a.length) return null;
    var s = a.slice().sort(function (x, y) { return x - y; }), k = Math.floor(s.length / 2);
    return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
  }
  function pct(n, d) { return d ? round(100 * n / d, 1) : 0; }
  function summarize(patients) {
    var by = {}, keys = [];
    patients.forEach(function (p) { if (!by[p.condition_id]) { by[p.condition_id] = []; keys.push(p.condition_id); } by[p.condition_id].push(p); });
    return keys.map(function (id) {
      var g = by[id], f = g[0], n = g.length;
      var treated = g.filter(function (p) { return p.hours_to_treatment != null; });
      var los = g.filter(function (p) { return p.length_of_stay_days != null; }).map(function (p) { return p.length_of_stay_days; });
      var med = median(treated.map(function (p) { return p.hours_to_treatment; }));
      return {
        condition_id: id, condition: f.condition, body_system: f.body_system, icd10: f.icd10,
        patients: n,
        median_age_years: round(median(g.map(function (p) { return p.age_years; })), 1),
        pct_female: pct(g.filter(function (p) { return p.sex === "female"; }).length, n),
        pct_never_treated: pct(n - treated.length, n),
        median_hours_to_treatment: med == null ? null : round(med, 1),
        pct_died: pct(g.filter(function (p) { return p.outcome === "died"; }).length, n),
        pct_lasting_harm: pct(g.filter(function (p) { return p.outcome === "survived with lasting harm"; }).length, n),
        pct_recovered: pct(g.filter(function (p) { return p.outcome === "recovered"; }).length, n),
        median_length_of_stay_days: los.length ? round(median(los), 1) : null,
        synthetic: true
      };
    });
  }

  // ---------- files ----------
  function rowsFor(kind, patients) {
    if (kind === "summary") return summarize(patients);
    if (kind === "timeline") {
      var rows = [];
      patients.forEach(function (p) { rows = rows.concat(p._series(9)); });
      return rows;
    }
    return patients.map(function (p) {
      var o = {}; for (var k in p) if (k !== "_series") o[k] = p[k];
      return o;
    });
  }
  function csvCell(v) {
    if (v == null) return "";
    var s = typeof v === "string" ? v : String(v);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCsv(rows) {
    if (!rows.length) return "";
    var flat = rows.map(function (r) {
      var o = {};
      for (var k in r) {
        if (k === "labs") o.labs = r.labs.map(function (l) { return l.name + ": " + (l.value == null ? "" : l.value) + (l.unit ? " " + l.unit : ""); }).join(" | ");
        else o[k] = r[k];
      }
      return o;
    });
    var cols = Object.keys(flat[0]);
    return cols.join(",") + "\r\n" + flat.map(function (r) { return cols.map(function (c) { return csvCell(r[c]); }).join(","); }).join("\r\n") + "\r\n";
  }
  function meta(spec, kind, count, notes) {
    return {
      title: "Synthetic patient data: " + KINDS[kind].toLowerCase(),
      generator: "Patient Simulator by Udit Pandya, rule-based",
      source: "https://uditpandya.github.io/projects/patient-simulator/",
      created: new Date().toISOString(),
      seed: (spec.seed | 0) || 1,
      choices: { description: spec.prompt || "", scope: spec.scope, conditions: spec.conditions || null, count: spec.count, ages: spec.age, sex: spec.sex, care: spec.care },
      records: count,
      notes: notes,
      disclaimer: "Synthetic data for education and product testing. Not real patients and not medical advice. Timings and values are simulator settings, not published estimates."
    };
  }

  var LOINC = {
    heart_rate: ["8867-4", "Heart rate", "/min"], systolic_bp: ["8480-6", "Systolic blood pressure", "mm[Hg]"],
    respiratory_rate: ["9279-1", "Respiratory rate", "/min"], spo2_pct: ["59408-5", "Oxygen saturation by pulse oximetry", "%"],
    temperature_c: ["8310-5", "Body temperature", "Cel"]
  };
  function toFhir(rows, info) {
    var TAG = [{ system: "http://terminology.hl7.org/CodeSystem/v3-ActReason", code: "HTEST", display: "test health data" }];
    var ref = new Date(Date.UTC(2026, 0, 1));
    var entries = [];
    rows.forEach(function (p) {
      var pid = p.patient_id, birth = new Date(ref.getTime() - p.age_years * 365.25 * 864e5).toISOString().slice(0, 10);
      entries.push({ fullUrl: "urn:uuid:" + pid, resource: { resourceType: "Patient", id: pid, meta: { tag: TAG }, gender: p.sex, birthDate: birth } });
      entries.push({ fullUrl: "urn:uuid:" + pid + "-cond", resource: {
        resourceType: "Condition", id: pid + "-cond", meta: { tag: TAG }, subject: { reference: "urn:uuid:" + pid },
        code: { coding: p.icd10 ? [{ system: "http://hl7.org/fhir/sid/icd-10", code: p.icd10, display: p.icd10_display }] : [], text: p.condition },
        clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: p.outcome === "recovered" ? "resolved" : "active" }] },
        note: [{ text: "Outcome: " + p.outcome + ". Hours to treatment: " + (p.hours_to_treatment == null ? "never treated" : p.hours_to_treatment) + "." }]
      } });
      Object.keys(LOINC).forEach(function (k) {
        if (p[k] == null) return;
        var l = LOINC[k];
        entries.push({ fullUrl: "urn:uuid:" + pid + "-" + l[0], resource: {
          resourceType: "Observation", id: pid + "-" + l[0], meta: { tag: TAG }, status: "final", subject: { reference: "urn:uuid:" + pid },
          code: { coding: [{ system: "http://loinc.org", code: l[0], display: l[1] }] },
          valueQuantity: { value: p[k], unit: l[2], system: "http://unitsofmeasure.org", code: l[2] }
        } });
      });
    });
    return { resourceType: "Bundle", type: "collection", meta: { tag: TAG }, timestamp: new Date().toISOString(), _info: info, entry: entries };
  }

  function exportFile(spec, kind, format) {
    var res = build(spec), rows = rowsFor(kind, res.patients);
    var info = meta(spec, kind, rows.length, res.notes);
    var body, type, ext = format === "csv" ? "csv" : "json";
    if (format === "csv") { body = toCsv(rows); type = "text/csv"; }
    else if (format === "fhir" && kind === "patients") { body = JSON.stringify(toFhir(rows, info)); type = "application/fhir+json"; }
    else { body = JSON.stringify({ meta: info, records: rows }, null, rows.length > 2000 ? 0 : 1); type = "application/json"; }
    var scope = spec.scope === "condition" ? spec.condition : spec.scope === "list" ? "selected" : (spec.scope || "all").replace("system:", "");
    var name = "synthetic-" + kind + "-" + scope + "-n" + res.patients.length + "-seed" + ((spec.seed | 0) || 1) + (format === "fhir" && kind === "patients" ? "-fhir" : "") + "." + ext;
    return { body: body, type: type, name: name, rows: rows.length, patients: res.patients.length, notes: res.notes };
  }

  // ---------- plain words to choices ----------
  function readPrompt(text, match) {
    var s = " " + String(text || "").toLowerCase().replace(/[;!?]/g, " ") + " ", out = {}, m;
    if ((m = /\b(\d{1,3}(?:,\d{3})+|\d{1,5})\s*(k\b)?/.exec(s.replace(/\b(over|under|above|below|aged?|older than|younger than)\s+\d+/g, " ")))) {
      var n = parseInt(m[1].replace(/,/g, ""), 10) * (m[2] ? 1000 : 1);
      if (n >= 1) out.count = Math.min(MAX_COUNT, n);
    }
    if (/newborn|neonat/.test(s)) out.age = "newborn";
    else if (/\b(child|children|kids?|pediatric|paediatric|infants?|babies|toddlers?|teens?|adolescents?)\b/.test(s)) out.age = "child";
    else if (/\b(over|above|older than)\s*6[5-9]\b|\b(elderly|older adults?|seniors?|geriatric)\b|\b65\+/.test(s)) out.age = "older";
    else if (/\b(adults?)\b|\bover\s*(1[89]|[2-5]\d)\b/.test(s)) out.age = "adult";
    if (/\b(women|woman|female|females|girls?)\b/.test(s)) out.sex = "female";
    else if (/\b(men|man|male|males|boys?)\b/.test(s)) out.sex = "male";
    if (/\b(never treated|untreated|no treatment|not treated)\b/.test(s)) out.care = "never";
    else if (/\b(late|delayed|missed)\b/.test(s)) out.care = "late";
    else if (/\b(early|promptly|quickly|fast)\b/.test(s)) out.care = "early";
    if (/\b(time ?series|over time|hourly|trajector|vitals over)/.test(s)) out.kind = "timeline";
    else if (/\b(summary|aggregate|by condition|counts)\b/.test(s)) out.kind = "summary";
    if (/\bfhir\b/.test(s)) out.format = "fhir";
    var sys = null;
    (S.SYSTEMS || []).forEach(function (x) {
      var words = { heart: /\b(heart|cardiac|cardio|vascular)\b/, lungs: /\b(lung|lungs|respiratory|airway|pulmonary)\b/, brain: /\b(brain|neuro|neurolog\w*|nerves?)\b/, gut: /\b(belly|abdominal|abdomen|gut|gi|bowel)\b/, infection: /\b(infections?|infectious|immune)\b/, metabolic: /\b(metabolic|endocrine|hormones?)\b/, toxic: /\b(poisoning|overdose|toxic|toxicology|environmental)\b/, women: /\b(obstetric|pregnancy|maternal)\b/, children: /\b(pediatric|paediatric)\b/, blood: /\b(blood|cancer|oncology|hematolog\w*)\b/ }[x.id];
      if (!sys && words && words.test(s) && !/\b(all|every)\s+(conditions|diseases)\b/.test(s)) sys = x.id;
    });
    var conds = match ? match(text) : [];
    if (conds.length) { out.scope = conds.length === 1 ? "condition" : "list"; out.conditions = conds; }
    else if (sys) out.scope = "system:" + sys;
    else if (/\b(all|every|any)\b/.test(s)) out.scope = "all";
    return out;
  }

  S.Cohort = {
    build: build, rowsFor: rowsFor, toCsv: toCsv, toFhir: toFhir, exportFile: exportFile, readPrompt: readPrompt,
    plan: plan, ageRange: ageRange, sexRule: sexRule, AGE_BANDS: AGE_BANDS, CARE: CARE, KINDS: KINDS, MAX_COUNT: MAX_COUNT
  };
  if (typeof module !== "undefined" && module.exports) module.exports = S;
})(typeof window !== "undefined" ? window.SimCore : require("./sim-core.js"));
