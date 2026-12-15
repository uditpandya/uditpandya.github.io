const S = require('./load.js'), E = require('../lib-engine.js'), Ph = require('../physio.js');
let fails = [], n = 0; const ok = (c, m) => { n++; if (!c) fails.push(m); };
ok(Math.abs(Ph.sat(100) - 0.977) < 0.01 && Math.abs(Ph.sat(60) - 0.91) < 0.015 && Math.abs(Ph.sat(27) - 0.5) < 0.03, 'dissociation curve');
ok(Math.abs(Ph.po2For(0.9) - 58) < 4, 'inverse curve ' + Ph.po2For(0.9));
const combos = []; for (const o2 of [0, 1, 2]) for (const vent of [0, 1]) for (const fluid of [0, 1, 2]) for (const press of [0, 1, 2]) for (const blood of [0, 1]) combos.push({ o2, vent, fluid, press, blood });
const byArch = {}; const missing = S.ORDER.filter(id => !Ph.MAP[id]); ok(!missing.length, 'unmapped ' + missing.join(','));
ok(Object.keys(Ph.MAP).every(id => S.MODELS[id]), 'map names an unknown condition');
S.ORDER.forEach(id => {
  const m = S.MODELS[id], L = m.lab, P = E.plan(m), pf = Ph.profile(id), pt = Ph.patient(L.patient);
  ok(pt.kg > 2 && pt.kg <= 70 && pt.co > 0.5 && pt.co < 6, id + ' patient ' + JSON.stringify(pt));
  if (P.watchOnly) return;
  const ref = L.state(P.tMax, { treatAt: P.bench[0].treatAt }).vitals;
  const times = [P.t0, P.t0 + P.budget * 0.5, P.bench[0].treatAt, (P.bench[1] || P.bench[0]).treatAt, P.bench[P.bench.length - 1].treatAt * 1.2];
  const A = byArch[pf.arch] = byArch[pf.arch] || { n: 0, best: 0, o2: 0, fluid: 0, press: 0, vent: 0, worst: 0 };
  times.forEach(t => {
    const s = L.state(Math.min(t, P.tMax), { treatAt: null }), bad = P.bad(s), v = s.vitals;
    const u = Ph.compute(pf, pt, s, ref, Ph.NONE, { bad });
    if (!u.arrest) {
      ok(u.sbp === Math.round(v.sbp == null ? ref.sbp : v.sbp) && u.spo2 === Math.round(v.spo2 == null ? 98 : Math.min(99.5, v.spo2)) && u.hr === Math.round(v.hr), id + ' no-support must reproduce the script at ' + t.toFixed(2) + ': ' + [u.hr, u.sbp, u.spo2] + ' vs ' + [v.hr, v.sbp, v.spo2]);
      ok(u.speed === 1, id + ' speed without support');
      ok(u.vol > 15 && u.vol <= 106 && u.tone > 15 && u.tone < 400 && u.pump > 5 && u.pump <= 121 && u.shunt >= 0 && u.shunt <= 90 && u.co > 0 && u.co < pt.co * 3.2, id + ' inferred state out of range ' + JSON.stringify([u.vol, u.tone, u.pump, u.shunt, u.co.toFixed(2)]));
    }
    let best = 9, worst = 0;
    combos.forEach(c => { const r = Ph.compute(pf, pt, s, ref, c, { bad }); const fin = ['hr', 'sbp', 'spo2', 'map', 'co', 'pao2', 'paco2', 'do2', 'speed', 'shunt'].every(k => isFinite(r[k]));
      ok(fin, id + ' non-finite with ' + JSON.stringify(c)); ok(r.spo2 <= 100 && r.spo2 >= 0 && r.sbp < 300 && r.sbp >= 0 && r.speed >= 0.15 && r.speed <= 1.8 && r.pao2 < 700, id + ' out of range ' + JSON.stringify([r.spo2, r.sbp, r.speed, r.pao2]) + JSON.stringify(c));
      if (!r.arrest) { best = Math.min(best, r.speed); worst = Math.max(worst, r.speed); } });
    if (best < 9 && t === times[3]) { A.n++; A.best += best; A.worst += worst;
      [['o2', { o2: 2 }], ['fluid', { fluid: 2 }], ['press', { press: 2 }], ['vent', { vent: 1 }]].forEach(([k, c]) => A[k] += Ph.compute(pf, pt, s, ref, Object.assign({}, Ph.NONE, c), { bad }).speed); }
  });
});
// monotonic sanity on two archetypes
const chk = (id, t, supA, supB, key, dir, msg) => { const m = S.MODELS[id], L = m.lab, P = E.plan(m), pf = Ph.profile(id), pt = Ph.patient(L.patient), ref = L.state(P.tMax, { treatAt: P.bench[0].treatAt }).vitals, s = L.state(t || P.bench[0].treatAt, { treatAt: null });
  const a = Ph.compute(pf, pt, s, ref, Object.assign({}, Ph.NONE, supA), { bad: P.bad(s) }), b = Ph.compute(pf, pt, s, ref, Object.assign({}, Ph.NONE, supB), { bad: P.bad(s) }); ok(dir > 0 ? b[key] > a[key] : b[key] < a[key], msg + ' ' + a[key] + ' -> ' + b[key]); return [a, b]; };
chk('ruptured-aaa', 0, {}, { fluid: 2 }, 'sbp', 1, 'fluids raise pressure in bleeding');
chk('ruptured-aaa', 0, { fluid: 2 }, { fluid: 2, blood: 1 }, 'do2', 1, 'blood raises oxygen delivery beyond salt water');
chk('septic-shock', 0, {}, { press: 2 }, 'sbp', 1, 'pressor raises pressure in sepsis');
chk('myocarditis', 0, {}, { fluid: 2 }, 'spo2', -1, 'fluids flood the lungs in pump failure');
chk('severe-pneumonia', 0, {}, { o2: 2 }, 'spo2', 1, 'oxygen raises saturation in pneumonia');
chk('ards', 0, { o2: 2 }, { o2: 2, vent: 1 }, 'spo2', 1, 'ventilation adds to oxygen in ARDS');
chk('opioid-overdose', 0, {}, { vent: 1 }, 'paco2', -1, 'ventilation lowers carbon dioxide in opioid overdose');
chk('aortic-dissection', 0, {}, { press: 1 }, 'speed', 1, 'pressor speeds harm in dissection');
chk('ductal-dependent-heart', 0, {}, { o2: 2 }, 'speed', 1, 'oxygen speeds harm in a duct-dependent lesion');
chk('carbon-monoxide', 0, {}, { o2: 2 }, 'speed', -1, 'oxygen slows harm in carbon monoxide poisoning');
// per-condition wording: every override names a real condition and reads as a sentence (say) or a noun phrase (cause)
Object.keys(Ph.OWN).forEach(id => { const o = Ph.OWN[id], pf = Ph.profile(id); n += 4;
  if (!S.MODELS[id]) fails.push('override for unknown condition ' + id);
  if (!(pf.say.length > 40 && /[.]$/.test(pf.say) && !/\u2014|undefined/.test(pf.say))) fails.push('override say ' + id);
  if (!(o[1] && o[1].length > 12 && o[1].length < 70 && !/[.]$/.test(o[1]) && /^[a-z]/.test(o[1]) && !/\u2014/.test(o[1]))) fails.push('override cause ' + id + ' ' + o[1]);
  if (pf.cause !== o[1]) fails.push('override cause not applied ' + id); });
S.ORDER.forEach(id => { const pf = Ph.profile(id); n++; if (!(pf.say && pf.say.length > 30)) fails.push('no account for ' + id); });
console.log('checks', n, 'fails', fails.length); fails.slice(0, 14).forEach(f => console.log('  FAIL', f.slice(0, 230)));
console.log('family         n  best  o2    fluid press vent  worst   (disease-clock speed at the middle benchmark time; 1 = no change)');
Object.keys(byArch).forEach(k => { const a = byArch[k], f = x => (x / a.n).toFixed(2).padEnd(6); console.log(k.padEnd(13), String(a.n).padEnd(3), f(a.best), f(a.o2), f(a.fluid), f(a.press), f(a.vent), f(a.worst)); });
