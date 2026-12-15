// Blood chemistry: physiologic ranges, internal consistency, scripted values honoured, support moves it the right way.
const S = require('./load.js'), E = require('../lib-engine.js'), Ph = require('../physio.js'), C = require('../chem.js');
let checks = 0, fails = [];
const ok = (c, msg) => { checks++; if (!c) fails.push(msg); };
const SUPS = [Ph.NONE, { o2: 2, vent: 0, fluid: 2, press: 0, blood: 0 }, { o2: 2, vent: 1, fluid: 2, press: 2, blood: 1 }];
for (const id of S.ORDER) {
  const m = S.MODELS[id], L = m.lab, P = E.plan(m); if (P.watchOnly) continue;
  const pf = Ph.profile(id), pt = Ph.patient(L.patient), ref = L.state(P.tMax, { treatAt: P.bench[0].treatAt }).vitals;
  for (const sc of [{ treatAt: null }, { treatAt: P.bench[0].treatAt }]) for (let i = 0; i <= 12; i++) {
    const t = P.t0 + (P.tMax - P.t0) * i / 12, s = L.state(t, sc), bad = P.bad(s);
    let lac0 = null;
    SUPS.forEach((sup, j) => {
      const p = Ph.compute(pf, pt, s, ref, sup, { bad }), c = C.compute(pf, pt, s, p, { bad }), w = id + ' t=' + t.toFixed(1) + ' sup' + j;
      ok(c.ph >= 6.6 && c.ph <= 7.8, w + ' pH ' + c.ph); ok(c.hco3 >= 3 && c.hco3 <= 48, w + ' hco3 ' + c.hco3); ok(c.k >= 2 && c.k <= 9.5, w + ' K ' + c.k);
      ok(c.na >= 105 && c.na <= 175, w + ' Na ' + c.na); ok(c.glucose >= 5 && c.glucose <= 1500, w + ' glucose ' + c.glucose); ok(c.lactate >= 0.4 && c.lactate <= 20, w + ' lactate ' + c.lactate);
      ok(c.ag >= 8 && c.ag <= 60, w + ' AG ' + c.ag); ok(c.hb >= 2.5 && c.hb <= 22, w + ' Hb ' + c.hb); ok(c.osm >= 215 && c.osm <= 460, w + ' osm ' + c.osm); ok(c.cl >= 60 && c.cl <= 135, w + ' Cl ' + c.cl);
      ok(typeof c.read === 'string' && c.read.length > 10 && !/undefined|NaN|\.\./.test(c.read), w + ' read ' + c.read);
      { const k = C.check(c); ok(k.length > 20 && k.length < 100 && !/undefined|NaN|\.\./.test(k), w + ' check ' + k); if (c.hco3 < 22) { const n = k.match(/near (\d+) mmHg\. Measured: (\d+)\./); ok(n && Math.abs(+n[1] - (1.5 * c.hco3 + 8)) <= 1.6 && +n[2] === c.pco2, w + ' check numbers ' + k); } }
      C.panel(c).forEach(x => { const y = C.why(x.key, c); ok(y.length > 20 && !/undefined|NaN/.test(y), w + ' why ' + x.key); ok(isFinite(x.frac) && ['', 'warn', 'bad'].includes(x.flag), w + ' panel ' + x.key); });
      if (!p.arrest) {
        const sv = (re) => { let v = null; (s.markers || []).forEach(k => { if (v == null && re.test(k.label)) v = parseFloat(k.value); }); return v; };
        if (j === 0) { lac0 = c.lactate; const l = sv(/^lactate/i), h = sv(/^bicarbonate/i), kk = sv(/^potassium/i), g = sv(/^glucose/i), n = sv(/^sodium/i);
          if (l != null) ok(Math.abs(c.lactate - l) < 0.06, w + ' scripted lactate ' + l + ' vs ' + c.lactate);
          if (h != null) ok(Math.abs(c.hco3 - Math.max(3, h)) <= 0.5, w + ' scripted hco3 ' + h + ' vs ' + c.hco3);
          if (kk != null) ok(Math.abs(c.k - kk) < 0.06, w + ' scripted K'); if (g != null) ok(Math.abs(c.glucose - g) <= 0.5, w + ' scripted glucose'); if (n != null) ok(Math.abs(c.na - n) <= 0.5, w + ' scripted Na');
        }
        const ph = 6.1 + Math.log10(c.hco3 / (0.0307 * c.pco2));                    // the three gas values must agree with each other (rounded values)
        ok(Math.abs(ph - c.ph) < 0.06 || c.ph === 6.6 || c.ph === 7.8, w + ' Henderson-Hasselbalch ' + ph.toFixed(2) + ' vs ' + c.ph);
        if (j > 0 && p.d1.perf <= p.d0.perf && p.d1.o2 <= p.d0.o2) ok(c.lactate <= lac0 + 0.05, w + ' support that worsens neither flow nor oxygen must not raise lactate ' + lac0 + ' -> ' + c.lactate);
      }
    });
  }
}
// the worked example in the plan: untreated ketoacidosis is a raised-gap metabolic acidosis that clears with treatment
{ const m = S.MODELS.dka, L = m.lab, P = E.plan(m), pf = Ph.profile('dka'), pt = Ph.patient(L.patient), ref = L.state(P.tMax, { treatAt: P.bench[0].treatAt }).vitals;
  const at = (t, sc) => { const s = L.state(t, sc), bad = P.bad(s); return C.compute(pf, pt, s, Ph.compute(pf, pt, s, ref, Ph.NONE, { bad }), { bad }); };
  const late = at(24, { treatAt: null }), fixed = at(6 + 72, { treatAt: 6 });
  ok(late.ph < 7.2 && late.ag > 20 && /anion gap/.test(late.read), 'dka late ' + JSON.stringify(late)); ok(fixed.ph > 7.33 && fixed.ag <= 16, 'dka treated ' + JSON.stringify(fixed)); ok(late.k > 4.6, 'dka K high in acidosis ' + late.k);
  console.log('dka at 24 h untreated:', late.ph, late.hco3, late.pco2, 'AG', late.ag, 'K', late.k, '|', late.read); console.log('dka treated:', fixed.ph, fixed.hco3, fixed.pco2, 'AG', fixed.ag, '|', fixed.read); }
console.log('checks', checks, 'fails', fails.length); console.log(fails.slice(0, 25).join('\n'));
