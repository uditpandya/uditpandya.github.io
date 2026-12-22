/*
 * Synthetic Patient Simulator: long-term illness on a slow clock.
 * Copyright 2026 Udit Pandya. Licensed under the Apache License, Version 2.0. Synthetic and educational. Not medical advice.
 *
 * Eight visits spread over months or years. At each one you see a single number that matters and choose one thing to do with the
 * time you have. Treatment only works as far as it is taken, and how well it is taken fades unless someone asks. Harm builds up
 * from the time spent away from target, so what is lost early is not fully won back.
 *
 * What is real and what is a setting: the words are per condition. The strength of each step, the speed of fading and the
 * untreated and best-case risks are simulator settings chosen for teaching. They are not estimates from trials.
 *
 * Fields: id | label | system | regions | patient | sex | ICD-10-CM code ~ display | keywords | mechanism | who | symptoms | exam | test | sign |
 *   measure (name, unit, digits, at the start, target, left alone) | years | harm label, left alone %, best case % |
 *   steps (name ~ strength ~ watch for; ...) | daily life ~ strength | what goes wrong | confused with
 */
(function (root, f) { var L = f(); if (typeof module === "object" && module.exports) module.exports = L; else root.Long = L; })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var ORDER = [], BY = {}, VISITS = 8, SYSTEMS = { heart: "Heart and vessels", lungs: "Lungs and airway", brain: "Brain and nerves", mind: "Mind and mood", gut: "Belly", metabolic: "Hormones and metabolism", kidney: "Kidneys and bladder", joints: "Bones and joints", skin: "Skin", eyes: "Eyes and ears", women: "Women's and men's health", children: "Children", blood: "Blood and cancer", infection: "Infection and after" };
  function trail(s, n) { var a = s.split(","), t = a.splice(a.length - n, n).map(Number); return [a.join(",").trim()].concat(t); }      // words first, then n numbers
  function add(text) {
    text.trim().split("\n").forEach(function (line) {
      var c = line.split("|").map(function (s) { return s.trim(); }); if (c.length !== 21) throw new Error(c[0] + ": " + c.length + " fields");
      var m = trail(c[14], 4), nu = m[0].split(","), h = trail(c[16], 2), st = [], code = c[6].split("~"), hb = c[18].split("~");
      c[17].split(";").forEach(function (s) { var p = s.split("~"); if (p.length === 3) st.push({ name: p[0].trim(), power: +p[1], watch: p[2].trim() }); else st[st.length - 1].watch += ";" + s; });
      var o = { id: c[0], label: c[1], system: c[2], regions: c[3].split(" "), patient: c[4], sex: c[5], code: [code[0].trim(), code[1].trim()], keywords: c[7].split(","), mechanism: c[8], who: c[9], symptoms: c[10], exam: c[11], test: c[12], sign: c[13],
        measure: { name: nu[0].trim(), unit: nu.slice(1).join(",").trim(), digits: m[1], start: m[2], target: m[3], worst: m[4] }, years: +c[15], harm: { label: h[0], never: h[1], best: h[2] }, steps: st, habit: { name: hb[0].trim(), power: +hb[1] }, flare: c[19], mimics: c[20] };
      if (!SYSTEMS[o.system] || BY[o.id] || !st.length || !(o.harm.never > o.harm.best) || [m[1], m[2], m[3], m[4], o.years].some(isNaN)) throw new Error(o.id + ": bad row");
      ORDER.push(o.id); BY[o.id] = o;
    });
  }

  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; }
  // Three others someone could mistake it for: the same system first, then a shared part of the body, never a case that needs the opposite sex or age.
  function kid(o) { var x = /^(\d+)-(year|month|week|day)/.exec(o.patient); return !x || x[2] !== "year" || +x[1] < 16; }
  function alike(id, seed) {
    var o = BY[id]; return ORDER.filter(function (i) { return i !== id && !(BY[i].system === "women" && BY[i].sex !== o.sex) && kid(BY[i]) === kid(o); }).map(function (i) {
      var x = BY[i], s = (x.system === o.system ? 2 : 0) + x.regions.filter(function (r) { return o.regions.indexOf(r) >= 0; }).length + (hash(i + id + seed) % 1000) / 1000; return [s, i];
    }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 3).map(function (p) { return p[1]; }).concat(id).sort(function (a, b) { return hash(a + seed) - hash(b + seed); });
  }

  // gap: 0 at target, 1 where it would be if left alone to the end.
  function create(id, o) {
    o = o || {}; var c = BY[id], M = c.measure, span = Math.abs(M.worst - M.target) || 1, dir = M.worst >= M.target ? 1 : -1, n = VISITS, g0 = Math.max(0.05, Math.min(1.2, dir * (M.start - M.target) / span));
    function alone(k) { return g0 + (1 - g0) * (1 - Math.exp(-2.2 * k / n)) / (1 - Math.exp(-2.2)); }
    var s = { id: id, c: c, visit: 0, gap: g0, done: [], step: 0, taken: 0, habit: 0, asked: null, seen: null, dx: false, wrong: [], choices: o.blind ? alike(id, o.seed || 0) : null, load: 0, path: [g0], acts: [], flares: [], over: false }, total = 0, i;
    for (i = 0; i < n; i++) total += (alone(i) + alone(i + 1)) / 2;
    function control() { var left = 1, k; for (k = 0; k < s.step; k++) left *= 1 - c.steps[k].power; left = 1 - (1 - left) * s.taken; return 1 - left * (1 - c.habit.power * s.habit); }
    function value(gap) { return M.target + dir * gap * span; }
    s.value = function (k) { return value(k == null ? s.gap : s.path[k]); }; s.alone = function (k) { return value(alone(k)); };
    s.harmAt = function (k) { var a = 0, j; for (j = 0; j < k; j++) a += (s.path[j] + s.path[j + 1]) / 2; return c.harm.best * k / n + (c.harm.never - c.harm.best) * Math.min(1, a / total); };
    s.neverAt = function (k) { var a = 0, j; for (j = 0; j < k; j++) a += (alone(j) + alone(j + 1)) / 2; return c.harm.best * k / n + (c.harm.never - c.harm.best) * a / total; };
    s.when = function (k) { return c.years * 12 * k / n; };                                    // months
    s.next = function () { return s.step < c.steps.length ? c.steps[s.step] : null; };
    function live() {                                                                           // the months until the next visit
      var want = alone(s.visit + 1) * (1 - control()), was = s.gap; s.gap = s.gap + (want - s.gap) * 0.75; if (s.step) s.taken = Math.max(0.45, s.taken - (s.asked === s.visit ? 0.06 : 0.17));
      s.load += (was + s.gap) / 2; s.visit++;
      if (s.load > total * 0.24 && s.gap > g0 * 0.45 && s.flares.length < 2 && s.visit < n) { s.load = 0; s.flares.push(s.visit); s.gap = Math.min(1.15, s.gap + 0.18); }
      s.path.push(s.gap); if (s.visit >= n) s.over = true;
    }
    s.act = function (kind, arg) {
      if (s.over) return { ok: false }; var r = { ok: true };
      if (kind === "name") { if (arg !== id) { s.wrong.push(arg); r.wrong = true; } else { s.dx = true; return r; } }          // naming it takes no time; getting it wrong costs a visit
      else if (kind === "step") { if (!s.next()) return { ok: false }; s.step++; s.taken = s.step === 1 ? 0.92 : Math.min(0.95, s.taken * 0.6 + 0.38); }
      else if (kind === "ask") { s.seen = Math.round(s.taken * 100); s.taken = 0.95; s.asked = s.visit; r.found = s.seen; }
      else if (kind === "habit") s.habit = Math.min(1, s.habit + 0.55);
      else if (kind !== "wait") return { ok: false };
      s.acts.push({ kind: kind, arg: arg, visit: s.visit, from: s.gap }); live(); s.acts[s.acts.length - 1].to = s.gap; r.flare = s.flares.indexOf(s.visit) >= 0; return r;
    };
    if (!o.blind) s.dx = true; return s;
  }
  function replay(id, acts) { var s = create(id, {}); acts.forEach(function (a) { s.act(a.kind, a.arg); }); while (!s.over) s.act("wait"); return s; }
  // The best a careful clinic could do, found by trying: used only to show what was possible.
  function best(id) {
    var kinds = ["step", "ask", "habit", "wait"], beam = [[]], k; for (k = 0; k < VISITS; k++) { var all = []; beam.forEach(function (b) { kinds.forEach(function (x) { all.push(b.concat({ kind: x })); }); }); beam = all.map(function (a) { var s = create(id, {}), ok = a.every(function (x) { return s.act(x.kind).ok; }); return [ok ? s.harmAt(s.visit) : 1e9, a]; }).sort(function (p, q) { return p[0] - q[0]; }).slice(0, 24).map(function (p) { return p[1]; }); }
    return replay(id, beam[0]).harmAt(VISITS);
  }
  return { ORDER: ORDER, BY: BY, SYSTEMS: SYSTEMS, VISITS: VISITS, add: add, create: create, replay: replay, best: best, alike: alike };
});
