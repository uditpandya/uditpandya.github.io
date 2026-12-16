// Drugs that steer the course: kinds and effect curves for every drug, and the wear-off path for every lead-drug condition.
const S = require('./load.js'), D = require('../drugs.js'), E = require('../lib-engine.js'), Ph = require('../physio.js');
let checks = 0, fails = []; const ok = (c, m) => { checks++; if (!c) fails.push(m); };
// every drug: a kind, an effect curve in range, and a working time that organ failure never shortens
for (const d of D.LIST) {
  ok(['hold', 'fix', 'course'].includes(d.kind), d.id + ' kind'); ok(!!D.KIND_SAYS[d.kind], d.id + ' kind text');
  let prev = 0;
  for (const lv of [0, 1, 2]) {
    const fx = D.effect(d, lv);
    ok(fx.pts.every(p => p[1] >= -1e-9 && p[1] <= 1 + 1e-9), d.id + ' effect out of range'); ok(fx.at(null) === null && fx.at(0) === 0, d.id + ' effect at()');
    ok(fx.hold(-1) === 0 && fx.hold(fx.h * 60 + fx.on * 10) < 0.01, d.id + ' hold at the ends'); ok(Math.abs(fx.off(0) - 1) < 1e-9 && fx.off(fx.h) > 0.49 && fx.off(fx.h) < 0.51, d.id + ' off()');
    if (d.mode === 'dose') { ok(fx.works > 0 && fx.works >= fx.tPeak, d.id + ' works'); ok(Math.abs(fx.at(fx.works) - 0.5) < 0.01, d.id + ' works is where the effect is half: ' + fx.at(fx.works)); ok(fx.works >= prev - 1e-9, d.id + ' organ failure shortened the working time'); prev = fx.works;
      ok(fx.hold(fx.works * 0.99) > 0.98 && fx.hold(fx.works * 1.01) < 1, d.id + ' hold slips at the working time');
      let last = 1; for (let i = 1; i <= 200; i++) { const x = fx.tPeak + (fx.works * 6) * i / 200, h = fx.hold(x); ok(h <= last + 1e-9, d.id + ' hold rises again'); last = h; } }
    else ok(fx.works === null && fx.hold(0) === 1, d.id + ' infusion');
    if (d.dur) ok(fx.outlasts && fx.h === d.dur, d.id + ' effect half-life'); else ok(Math.abs(fx.h - D.halfLife(d, lv)) < 1e-9, d.id + ' effect follows the level');
  }
}
// the lead table: a hold drug that is in the condition's regimen, and never a watch-only condition
const leads = Object.keys(D.LEAD);
for (const id of S.ORDER) { const m = S.MODELS[id], ld = D.lead(m); ok(!!ld === leads.includes(id), id + ' lead'); if (ld) { ok(ld.d.kind === 'hold', id + ' lead kind'); ok(!E.plan(m).watchOnly, id + ' lead on a watch-only condition'); ok(ld.word.length > 3 && !/[A-Z]{2}.*\(/.test(ld.word), id + ' word'); } }
ok(leads.every(id => S.MODELS[id]), 'lead ids exist');
ok(D.regimen(S.MODELS['carcinoid-crisis'])[0].id === 'octreotide2', 'carcinoid octreotide profile'); ok(!D.regimen(S.MODELS['aspiration-pneumonitis']).length, 'aspiration: antibiotics only if infection follows'); ok(!D.regimen(S.MODELS['infant-pertussis']).some(d => d.id === 'antibiotic'), 'pertussis macrolide is not the profile');
// the wear-off path
const VAR = [{ kidney: 0, liver: 0, anemia: 0, low: 0 }, { kidney: 2, liver: 0, anemia: 0, low: 0 }, { kidney: 0, liver: 2, anemia: 0, low: 0 }, { kidney: 1, liver: 1, anemia: 1, low: 1 }];
let relapsed = 0, paths = 0;
for (const id of leads) {
  const m = S.MODELS[id], L = m.lab, P = E.plan(m), pf = Ph.profile(id), ld = D.lead(m), ref = L.state(P.tMax, { treatAt: P.bench[0].treatAt }).vitals, org = D.organOf(ld.d);
  let wearTyp = null;
  for (const v of VAR) {
    const pt = Ph.vary(Ph.patient(L.patient), v), lv = org ? v[org] : 0, fx = D.effect(ld.d, lv);
    for (const T of P.bench.map(b => b.treatAt).concat([P.t0 + 0.37 * (P.bench[0].treatAt - P.t0)])) {
      const pa = E.path(m, pf, pt, ref, T), W = E.wear(m, pf, pt, ref, fx, ld.word, pa, T), U = id + ' ' + JSON.stringify(Object.values(v)) + ' T=' + T.toFixed(2) + ' '; paths++;
      const kept = t => P.bad(L.state(pa.tau(t), pa.changed ? { treatAt: pa.tauTreat } : { treatAt: T })), never = t => P.bad(L.state(E.path(m, pf, pt, ref, null).tau(t), { treatAt: null }));
      // before treatment it is the same patient
      for (const f of [0.2, 0.6, 0.99]) { const t = P.tMin + (T - P.tMin) * f; ok(JSON.stringify(W.state(t)) === JSON.stringify(L.state(pa.tau(t), { treatAt: null })), U + 'differs before treatment'); }
      // until the drug starts to slip, it is the kept-up course exactly
      const until = W.tWear == null ? P.tMax : W.tWear;
      for (const f of [0.0, 0.3, 0.7, 0.95]) { const t = T + (until - T) * f; ok(Math.abs(P.bad(W.state(t)) - kept(t)) < 0.012, U + 'differs before wear-off at ' + t.toFixed(2) + ': ' + P.bad(W.state(t)).toFixed(3) + ' vs ' + kept(t).toFixed(3)); }
      // then: never better than kept up, never worse than untreated at the end, continuous, numbers sane
      let prev = null, worst = 0;
      for (let i = 0; i <= 400; i++) {
        const t = T + (P.tMax - T) * i / 400, s = W.state(t), b = P.bad(s), x = W.at(t), dm = W.dom(t);
        ok(b >= kept(t) - 0.012, U + 'better than kept up at ' + t.toFixed(2)); ok(b >= -1e-9 && b <= 1 + 1e-9, U + 'harm out of range');
        ok(x.w >= -1e-9 && x.w <= 1 + 1e-9 && x.R >= -1e-9 && x.tauU >= pa.tauTreat - 1e-6 && x.tauU <= P.tMax + 1e-9, U + 'path numbers');
        ok(['hr', 'sbp', 'rr', 'spo2', 'temp'].every(k => isFinite(s.vitals[k]) && s.vitals[k] >= 0) && typeof s.stage === 'string' && s.stage.length > 2 && isFinite(s.metric), U + 'state');
        ok(!/NaN|undefined/.test(JSON.stringify(s.markers)), U + 'markers'); ok(dm.treated === (x.w >= 0.5) && isFinite(dm.tau), U + 'dom');
        if (prev != null) worst = Math.max(worst, Math.abs(b - prev)); prev = b;
      }
      ok(worst < 0.2, U + 'harm jumps by ' + worst.toFixed(2));
      const endB = P.bad(W.state(P.tMax));
      ok(endB <= never(P.tMax) + 0.012, U + 'ends worse than never treated: ' + endB.toFixed(2));
      ok(W.tWear == null || (W.tWear > T && (W.tGone == null || W.tGone >= W.tWear)), U + 'wear times');
      if (W.infusion) ok(W.stopAt > T && W.stopAt <= P.tMax, U + 'stop time'); else ok(W.stopAt === null && (W.tWear == null || Math.abs((W.tWear - T) - fx.works) < Math.max(0.12 * fx.works, 0.02)), U + 'wears off when the dose stops working: ' + (W.tWear - T) + ' vs ' + fx.works);
      if (endB > kept(P.tMax) + 0.1) relapsed++;
      // the story: in order, inside the clock, says what happened, and drops the later steps of the full treatment
      const ev = W.events(); ok(ev.every((e, i) => i === 0 || e.t >= ev[i - 1].t) && ev.every(e => e.t >= 0 && e.t <= P.tMax + 1e-6 && e.text && e.kind), U + 'events');
      if (W.tGone != null) { ok(ev.some(e => /no longer holds/.test(e.text)), U + 'no wear-off event'); ok(ev.some(e => W.infusion ? /stopped early/.test(e.text) : /wearing off/.test(e.text)), U + 'no first warning'); }
      if (!W.infusion) ok(ev.filter(e => e.kind === 'treatment' && e.t > T + 1e-6).length === 0, U + 'a later treatment step is still in the story');
      if (v === VAR[0] && T === P.bench[0].treatAt) wearTyp = W.tWear;
      if (org && v[org] === 2 && T === P.bench[0].treatAt && wearTyp != null && !ld.d.dur) ok(W.tWear == null || W.tWear >= wearTyp - 1e-6, U + 'failed ' + org + ' should not shorten the drug');
    }
  }
  // on the first benchmark the typical patient relapses: that is why the condition is in the table
  const pt0 = Ph.vary(Ph.patient(L.patient), VAR[0]), T0 = P.bench[0].treatAt, W0 = E.wear(m, pf, pt0, ref, D.effect(ld.d, 0), ld.word, E.path(m, pf, pt0, ref, T0), T0);
  ok(W0.tGone != null && P.bad(W0.state(P.tMax)) > P.bad(L.state(P.tMax, { treatAt: T0 })) + 0.2, id + ' does not relapse, so it should not be a lead condition');
}
// mix: the ends are the two states, a dead untreated state wins only once the drug has lost its hold
{ const L = S.MODELS['adrenal-crisis'].lab, a = L.state(10, { treatAt: 2 }), b = L.state(10, { treatAt: null });
  ok(E.mix(a, b, 1, 'x') === a, 'mix 1'); const h = E.mix(a, b, 0.5, 'x'); ok(Math.abs(h.vitals.hr - (a.vitals.hr + b.vitals.hr) / 2) <= 0.5 && /wearing off/.test(h.stage), 'mix half'); ok(E.mix(a, b, 0.2, 'x').stage === b.stage, 'mix low');
  const dead = L.state(S.MODELS['adrenal-crisis'].lab.clock.max, { treatAt: null }); ok(dead.view.dead && E.mix(a, dead, 0.6, 'x') === a && E.mix(a, dead, 0.4, 'x') === dead, 'mix dead'); }
console.log('drugs', D.LIST.length, '| lead conditions', leads.length, '| wear-off paths', paths, 'of which end clearly worse than kept up', relapsed);
console.log('checks', checks, 'fails', fails.length); console.log([...new Set(fails)].slice(0, 25).join('\n'));
