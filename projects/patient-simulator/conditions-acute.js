/*
 * Synthetic Patient Simulator: the fourth condition pack, in short form.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0.
 * One line is one typical patient. The words are written per condition. The vital signs are not: each line names the way the
 * body fails (bleeding, sepsis, a closing airway) and how badly, and the course is drawn from that pattern for the patient's age.
 * So the numbers on the monitor are a teaching pattern shared by similar conditions, not a record of this one.
 * Drafted from general medical knowledge, matched word by word against StatPearls (tools/check_sources.py), not reviewed by a
 * clinician. Not medical advice.
 *
 * Fields: id | label | system | regions | patient | sex | ICD-10-CM code ~ display | keywords | where | mechanism | who | onset | symptoms |
 *   exam | test | sign | treatment | clock | if delayed | mimics | pattern:risk without care | hours shown; treated at, treated late; recovery; harm kept |
 *   short name | four stages | marker (label, unit, digits, first, last, after) | physiology family, cell
 */
(function (S, Ph) {
  "use strict";
  // How far each vital sign has moved by the end: pulse x, pressure x, breaths x, oxygen +, temperature +.
  var WAY = {
    bleed: [1.85, 0.52, 1.75, -5, -0.4], sepsis: [1.75, 0.6, 1.95, -7, 2.4], fever: [1.4, 0.92, 1.35, -2, 2.2], resp: [1.55, 0.88, 2.2, -23, 0.2], fresp: [1.6, 0.8, 2.2, -20, 2],
    airway: [1.55, 1.1, 1.9, -27, 0.2], icp: [0.72, 1.42, 0.75, -5, 0.3], neuro: [1.14, 1.2, 1.12, -1, 0.1], pain: [1.3, 1.12, 1.25, -1, 0.1], obst: [1.7, 0.57, 1.85, -11, 0], pump: [1.5, 0.64, 1.9, -13, 0],
    dry: [1.6, 0.68, 1.4, -1, 0.2], slow: [0.48, 0.64, 1.1, -4, -0.2], fast: [2.1, 0.7, 1.5, -4, 0], htn: [1.25, 1.62, 1.35, -5, 0], drive: [1.05, 0.84, 0.4, -25, -0.4], hot: [1.75, 0.76, 1.8, -4, 3.6], acid: [1.5, 0.72, 2.1, -1, -0.3], calm: [1.08, 1.05, 1.06, 0, 0]
  };
  function base(pt) {
    var x = /^(\d+)-(day|week|month|year)-old|newborn/i.exec(pt), y = !x ? 40 : !x[2] ? 0.01 : +x[1] / { day: 365, week: 52, month: 12, year: 1 }[x[2]];
    return y < 0.1 ? [138, 70, 42, 97, 37] : y < 1 ? [128, 86, 36, 98, 37] : y < 5 ? [106, 94, 26, 98, 36.9] : y < 12 ? [90, 104, 20, 98, 36.8] : y > 64 ? [74, 132, 15, 97, 36.7] : [74, 122, 14, 98, 36.8];
  }
  // since: the first patient-of-the-day number that may draw from this batch, so that days already gone keep their patient.
  function add(text, since) {
    text.trim().split("\n").forEach(function (line) {
      if (!line.trim()) return; var c = line.split("|").map(function (s) { return s.trim(); }); if (c.length !== 26) throw new Error(c[0] + ": " + c.length + " fields");
      var b = base(c[4]), way = c[20].split(":"), W = WAY[way[0]], H = +way[1], T = c[21].split(";"), max = +T[0], at = T[1].split(",").map(Number), rec = +T[2], keep = +T[3], st = c[23].split(";").map(function (s) { return s.trim(); }), mk = c[24] ? c[24].split(",") : null;
      if (!W || st.length !== 4) throw new Error(c[0] + ": pattern or stages");
      var K = [0.16, 0.42, 0.74, 1], HK = [0.05, 0.22, 0.58, 1], when = [0, 0.12 * max, 0.4 * max, max];
      function v(i, k) { var w = W[i], x = i < 3 ? b[i] * (1 + (w - 1) * k) : b[i] + w * k; return i === 4 ? Math.round(x * 10) / 10 : Math.round(x); }
      var course = when.map(function (t, i) { var o = { t: t, hr: v(0, K[i]), sbp: v(1, K[i]), rr: v(2, K[i]), spo2: v(3, K[i]), temp: v(4, K[i]), harm: Math.round(H * HK[i]), stage: st[i] }; o.ecg = way[2] || (o.hr > b[0] * 1.35 ? "tachy" : o.hr < 50 ? "brady" : "normal"); return o; });
      var facts = { who: c[10], onset: c[11], symptoms: c[12], exam: c[13], test: c[14], sign: c[15], treatment: c[16], clock: c[17], ifDelayed: c[18], mimics: c[19] }, code = c[6].split("~");
      var events = [[0, "symptom", facts.symptoms], [Math.min(0.5 * at[0], when[1]), "test", facts.sign], [when[1], "warning", st[1]], [when[2], "warning", st[2]], [when[3], "warning", st[3]]].sort(function (p, q) { return p[0] - q[0]; });
      if (S.MODELS[c[0]]) throw new Error(c[0] + ": this id is already taken");
      S.define({
        id: c[0], label: c[1], system: c[2], region: c[3].split(" "), patient: c[4], sex: c[5] || undefined, keywords: c[7].split(","), code: [code[0].trim(), code[1].trim()], where: c[8], mechanism: c[9], facts: facts, clock: { max: max, log: true },
        harm: { label: way[0] === "calm" || way[3] ? "Chance of lasting harm without care" : "Chance of death or lasting harm without care" }, baseline: { hr: b[0], sbp: b[1], rr: b[2], spo2: b[3], temp: b[4] }, course: course,
        markers: mk ? [{ label: mk[0].trim(), unit: mk[1].trim(), digits: +mk[2], at: when.map(function (t, i) { return [t, +mk[3] + (+mk[4] - +mk[3]) * (K[i] - K[0]) / (1 - K[0])]; }), after: +mk[5] }] : [], events: events,
        treat: { name: facts.treatment, short: c[22], at: at, default: 0, recover: rec, keep: keep, events: [[0, "treatment", facts.treatment], [0.3 * rec, "milestone", "Responding to treatment"], [rec, "milestone", "Over the worst"]], stages: [[0, "Treatment under way"], [0.3 * rec, "Responding to treatment"], [rec, "Over the worst"]] },
        chain: st.map(function (s, i) { return { label: s, at: when[i] }; })
      });
      Ph.MAP[c[0]] = c[25]; S.MODELS[c[0]].pack = 4; S.MODELS[c[0]].since = since || 2;
    });
  }
  S.acute = add;
})(typeof module !== "undefined" && module.exports ? require("./sim-core.js") : window.SimCore, typeof module !== "undefined" && module.exports ? require("./physio.js") : window.Physio);
