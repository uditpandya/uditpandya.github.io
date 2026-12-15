// Supportive care across every condition: following the coach never hurts, usually buys time, and known wrong moves cost time.
const S = require('./load.js'), E = require('../lib-engine.js');
let fails = [], n = 0; const ok = (c, m) => { n++; if (!c) fails.push(m); };
// Fixed wall-clock protocol: work up, then treat at t0 + k budgets on the wall clock, whatever support is running.
const run = (id, withSupport, extra, k) => { const g = E.create(S.MODELS[id], S), P = g.plan; const sup = () => { let c, guard = 0; while (withSupport && !g.over && (c = g.coach()).step === 'support' && guard++ < 6) g.act('support', { key: c.key, level: c.key === 'vent' ? 1 : 2 }); };
  if (extra) g.act('support', extra); sup(); for (const a of ['exam', 'key']) { g.act(a); sup(); }
  const T = P.t0 + (k == null ? 2.5 : k) * P.budget; for (let i = 1; i <= 6 && !g.over; i++) { if (g.t < T) g.advance(g.t + (T - g.t) / (7 - i)); sup(); }
  g.act('treat'); g.act('outcome'); return { g, r: g.result() }; };
let helped = 0, suggested = 0, bought = [], deaths0 = 0, deaths1 = 0, playable = 0, monotone = 0;
S.ORDER.forEach(id => { if (E.plan(S.MODELS[id]).watchOnly) return; playable++;
  const a = run(id, false), b = run(id, true);
  ok(isFinite(a.r.final) && isFinite(b.r.final) && b.g.track.every(p => isFinite(p.t) && isFinite(p.v)), id + ' NaN');
  ok(b.r.final <= a.r.final + 0.011, id + ' coach support made the outcome worse ' + a.r.final.toFixed(3) + ' -> ' + b.r.final.toFixed(3));
  if (Object.keys(b.r.used).length) { suggested++; if (b.r.treated) { ok(b.r.bought >= -1e-6, id + ' negative time bought ' + b.r.bought); bought.push(b.r.bought / b.g.plan.budget); } }
  if (b.r.final < a.r.final - 0.005 || (a.r.died && !b.r.died)) helped++;
  if (a.r.died) deaths0++; if (b.r.died) deaths1++;
  ok(b.g.t >= b.g.tau - 1e-6 || Object.keys(b.r.used).length === 0, id + ' disease clock ahead of the wall clock under coach support');
  // earlier treatment is never worse than later, with the same support policy
  const early = run(id, true, null, 1), late = run(id, true, null, 4); ok(early.r.final <= late.r.final + 0.011, id + ' earlier worse than later ' + early.r.final.toFixed(3) + ' vs ' + late.r.final.toFixed(3)); monotone++;
});
// known wrong moves
const worse = (id, extra, msg) => { const a = run(id, false, null, 3), b = run(id, false, extra, 3); ok(b.r.final >= a.r.final - 1e-9 && b.g.tau >= a.g.tau - 1e-9 && (b.r.tauTreat == null || a.r.tauTreat == null || b.r.tauTreat > a.r.tauTreat - 1e-9), msg); return [a.r.final, b.r.final, a.r.tauTreat, b.r.tauTreat].map(x => x == null ? 'none' : x.toFixed(3)).join(' '); };
console.log('fluids in myocarditis      :', worse('myocarditis', { key: 'fluid', level: 2 }, 'fast fluids should not help fulminant myocarditis'));
console.log('pressor in dissection      :', worse('aortic-dissection', { key: 'press', level: 2 }, 'pressor should not help aortic dissection'));
console.log('oxygen in duct-dependent   :', worse('ductal-dependent-heart', { key: 'o2', level: 2 }, 'high oxygen should not help a duct-dependent lesion'));
console.log('checks', n, 'fails', fails.length); fails.slice(0, 12).forEach(f => console.log('  FAIL', f.slice(0, 200)));
bought.sort((x, y) => x - y);
console.log('playable', playable, '| coach asked for support in', suggested, '| outcome improved in', helped, '| deaths on the delayed path without / with support:', deaths0, '/', deaths1);
console.log('time bought, as a share of the time budget: median', bought[Math.floor(bought.length / 2)].toFixed(2), 'max', bought[bought.length - 1].toFixed(2), '| earlier-never-worse held for', monotone);
