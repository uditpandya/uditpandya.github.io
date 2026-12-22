// A changed patient: the typical patient is untouched, a changed one is never better off, and the chemistry moves the right way.
const S = require('./load.js'), E = require('../lib-engine.js'), Ph = require('../physio.js'), C = require('../chem.js');
let n = 0, fails = []; const ok = (c, m) => { n++; if (!c) fails.push(m); };
const VARS = [{ anemia: 1 }, { low: 1 }, { anemia: 1, low: 1 }, { kidney: 2 }, { liver: 2 }, { kidney: 1, liver: 1, anemia: 1, low: 1 }];
let faster = 0, maxSpeed = 1, deaths = 0, sample = [];
for (const id of S.ORDER) {
  const m = S.MODELS[id], L = m.lab, P = E.plan(m); if (P.watchOnly) continue;
  const pf = Ph.profile(id), pt0 = Ph.patient(L.patient), ref = L.state(P.tMax, { treatAt: P.bench[0].treatAt }).vitals;
  const same = Ph.vary(pt0, Ph.TYPICAL), idp = E.path(m, pf, same, ref, P.bench[0].treatAt);
  ok(!same.changed && !idp.changed && idp.tau(3.3) === 3.3 && idp.tauTreat === P.bench[0].treatAt, id + ' typical path is the identity');
  for (let i = 0; i <= 10; i++) { const t = P.t0 + (P.tMax - P.t0) * i / 10, s = L.state(t, { treatAt: null }), bad = P.bad(s);
    const a = Ph.compute(pf, pt0, s, ref, Ph.NONE, { bad }), b = Ph.compute(pf, same, s, ref, Ph.NONE, { bad });
    ok(a.speed === 1 && b.speed === 1 && b.burden === 0 && a.do2 === b.do2 && a.map === b.map, id + ' typical physiology unchanged at ' + t);
    ok(JSON.stringify(C.compute(pf, pt0, s, a, { bad })) === JSON.stringify(C.compute(pf, same, s, b, { bad })), id + ' typical chemistry unchanged at ' + t);
    const ch0 = C.compute(pf, pt0, s, a, { bad });
    for (const v of VARS) { const pt = Ph.vary(pt0, v), p = Ph.compute(pf, pt, s, ref, Ph.NONE, { bad }), c = C.compute(pf, pt, s, p, { bad }), w = id + ' ' + JSON.stringify(v) + ' t=' + t.toFixed(1);
      ok(p.speed >= 1 && p.speed <= 1.8 && p.burden >= 0, w + ' speed ' + p.speed); if (p.speed > maxSpeed) maxSpeed = p.speed;
      if (v.low) ok(p.arrest || p.speed >= 1.149, w + ' low reserve adds 15%');
      if (v.anemia && !p.arrest) ok(p.do2 < a.do2 + 1e-9 && c.hb <= ch0.hb * 0.6 + 0.06, w + ' anemia lowers delivery ' + p.do2 + ' vs ' + a.do2);
      ok(c.ph >= 6.6 && c.ph <= 7.8 && c.hco3 >= 3 && c.hco3 <= 48 && c.k >= 2 && c.k <= 9.5 && c.lactate >= 0.4 && c.lactate <= 20 && c.ag >= 8 && c.ag <= 60 && c.osm >= 215 && c.osm <= 480 && c.cl >= 55 && c.cl <= 145, w + ' chemistry in range ' + JSON.stringify([c.ph, c.hco3, c.k, c.lactate, c.ag, c.osm, c.cl]));
      ok(!/undefined|NaN|\.\./.test(c.read + C.check(c)) && C.panel(c).every(x => { const y = C.why(x.key, c); return y.length > 20 && !/undefined|NaN/.test(y); }), w + ' chemistry text');
      if (!p.arrest) { const ph = 6.1 + Math.log10(c.hco3 / (0.0307 * c.pco2)); /* bicarbonate is shown as a whole number: allow what that rounding hides */ ok(Math.abs(ph - c.ph) < Math.max(0.06, Math.log10((c.hco3 + 0.5) / c.hco3) + 0.012) || c.ph === 6.6 || c.ph === 7.8, w + ' Henderson-Hasselbalch'); }
      if (v.kidney && !v.liver && !v.anemia && !v.low && !p.arrest) ok(c.k >= ch0.k + 0.3 || c.k >= 8.4, w + ' kidney raises potassium ' + ch0.k + ' -> ' + c.k), ok(c.hco3 <= ch0.hco3 && c.ag >= ch0.ag && c.osm >= ch0.osm, w + ' kidney acid and urea');
      if (v.liver && !v.kidney && !v.anemia && !v.low && !p.arrest) ok(c.lactate >= ch0.lactate && (ch0.lactate <= 1.2 || ch0.lactate >= 19.9 || c.lactate > ch0.lactate), w + ' liver raises lactate ' + ch0.lactate + ' -> ' + c.lactate), ok(c.hco3 <= ch0.hco3, w + ' liver bicarbonate'); } }
  { const s = L.state(P.t0 + (P.tMax - P.t0) * 0.4, { treatAt: null }), bad = P.bad(s), pt = Ph.vary(pt0, { kidney: 2, liver: 2, anemia: 1 }), p = Ph.compute(pf, pt, s, ref, Ph.NONE, { bad }), c = C.compute(pf, pt, s, p, { bad }), mk = C.markers(s.markers, pt, c), mk0 = C.markers(s.markers, same, null);
    ok(mk0 === s.markers || JSON.stringify(mk0) === JSON.stringify(s.markers || []), id + ' typical markers untouched'); ok(mk.length === (s.markers || []).length && mk.every(k => typeof k.value === 'string' && !/NaN|undefined/.test(k.value)), id + ' changed markers ' + JSON.stringify(mk));
    mk.forEach((k, i) => { const a = parseFloat(s.markers[i].value), b = parseFloat(k.value); if (/^creatinine/i.test(k.label)) ok(b >= a * 5.9 - 0.06 || b === 15, id + ' creatinine ' + a + ' -> ' + b); if (/^potassium/i.test(k.label) && !p.arrest) ok(Math.abs(b - c.k) < 0.051, id + ' potassium marker matches the panel'); if (/^hemoglobin/i.test(k.label) && !p.arrest) ok(b < a, id + ' hemoglobin marker ' + a + ' -> ' + b); }); }
  // the path on the wall clock: never behind the typical patient, and treatment at the same wall time never ends better
  let mono = true, last = -1; for (let i = 0; i <= 60; i++) { const b = P.bad(L.state(P.tMin + (P.tMax - P.tMin) * i / 60, { treatAt: null })); if (b < last - 0.02) mono = false; last = Math.max(last, b); }   // a few conditions ease on their own; a faster clock gets there sooner
  let quick = false;
  for (const v of VARS.slice(0, 3)) { const pt = Ph.vary(pt0, v), un = E.path(m, pf, pt, ref, null), w = id + ' ' + JSON.stringify(v); let lag = 0, worse = 0;
    for (let i = 0; i <= 40; i++) { const t = P.log ? Math.max(P.tMin, 1e-3) * Math.pow(P.tMax / Math.max(P.tMin, 1e-3), i / 40) : P.tMin + (P.tMax - P.tMin) * i / 40, tau = un.tau(t);
      if (tau < t - 1e-6 * Math.max(1, t)) lag++; if (tau < P.tMax - 1e-9 && Math.abs(un.wall(tau) - t) > 1e-3 * Math.max(1, t)) lag++;
      if (P.bad(L.state(tau, { treatAt: null })) < P.bad(L.state(t, { treatAt: null })) - 0.02) worse++; }
    ok(!lag, w + ' disease clock behind or not invertible'); if (mono) ok(!worse, w + ' changed patient better off untreated at ' + worse + ' points');
    if (un.tau(P.tMax * 0.5) > P.tMax * 0.5 * 1.02) quick = true;
    P.bench.forEach((bn, j) => { const pa = E.path(m, pf, pt, ref, bn.treatAt), fin = P.bad(L.state(P.tMax, { treatAt: pa.tauTreat })), fin0 = P.bad(L.state(P.tMax, { treatAt: bn.treatAt }));
      ok(pa.tauTreat >= bn.treatAt - 1e-9, w + ' treatment lands earlier on the disease clock'); ok(fin >= fin0 - 0.02, w + ' bench ' + j + ' ends better ' + fin.toFixed(3) + ' vs ' + fin0.toFixed(3));
      if (j === 0 && v.anemia && v.low) { const s = L.state(P.tMax, { treatAt: pa.tauTreat }); if (s.view && s.view.dead) deaths++; if (sample.length < 6 && fin - fin0 > 0.05) sample.push(id + ' ' + fin0.toFixed(2) + ' -> ' + fin.toFixed(2)); } }); }
  if (quick) faster++;
  // Play: a case created with a changed patient runs a faster clock before treatment
  const g0 = E.create(m, S, {}), g1 = E.create(m, S, { patient: Ph.vary(pt0, { anemia: 1, low: 1 }) }); g0.act('exam'); g1.act('exam');
  ok(g1.tau >= g0.tau - 1e-9 && Math.abs(g1.t - g0.t) < 1e-9 || g0.over || g1.over, id + ' play clock ' + g0.tau + ' ' + g1.tau);
}
// Play: the bedside tests a changed patient gets back carry the changed values
let playChecked = 0;
for (const id of S.ORDER) { const m = S.MODELS[id], L = m.lab, P = E.plan(m); if (P.watchOnly) continue; const s0 = L.state(P.t0 + P.dur.bloods, { treatAt: null }); const cr = (s0.markers || []).filter(k => /^creatinine/i.test(k.label))[0]; if (!cr) continue;
  const g0 = E.create(m, S, {}), g1 = E.create(m, S, { patient: Ph.vary(Ph.patient(L.patient), { kidney: 2 }) }); g0.act('bloods'); g1.act('bloods'); if (g0.over || g1.over) continue;
  const f = g => { const e = g.feed.filter(x => /^Bedside tests:/.test(x.text))[0]; const mm = e && /Creatinine ([\d.]+)/.exec(e.text); return mm ? parseFloat(mm[1]) : null; }, a = f(g0), b = f(g1); playChecked++;
  ok(a != null && b != null && (b >= a * 5.5 || b === 15), id + ' play creatinine ' + a + ' -> ' + b);
  g1.setPatient(Ph.vary(Ph.patient(L.patient), { low: 1 })); ok(g1.patient.low === 1 && g1.speed() >= 1.149, id + ' patient changed mid-case, speed ' + g1.speed()); }
console.log('checks', n, 'fails', fails.length, '| play cases checked', playChecked); fails.slice(0, 20).forEach(f => console.log('  FAIL', f.slice(0, 240)));
console.log('conditions whose clock runs over 2% faster by mid-course for at least one change:', faster, '| top speed', maxSpeed.toFixed(2), '| fastest-benchmark treatment now too late (anemic, low reserve):', deaths, '|', sample.join('; '));
