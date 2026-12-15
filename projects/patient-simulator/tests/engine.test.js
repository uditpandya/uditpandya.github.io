const S = require('./load.js'), E = require('../lib-engine.js');
let fails = [], played = 0, watch = [], shorts = new Set(), notFast = [], worse = [], lateDeath = [];
const ok = (c, msg) => { if (!c) fails.push(msg); };
S.ORDER.forEach(id => {
  const m = S.MODELS[id], P = E.plan(m);
  if (P.watchOnly) { watch.push(id); ok(E.create(m, S) === null, id + ' create should be null'); return; }
  played++; shorts.add(P.short);
  ok(P.t0 > 0 && P.t0 < P.bench[0].treatAt && P.budget > 0, id + ' plan times ' + P.t0);
  ok(!(m.lab.state(P.t0, { treatAt: null }).view || {}).dead, id + ' dead on arrival');
  ok(P.bench.every(b => isFinite(b.final)) && isFinite(P.never), id + ' bench NaN');
  // reference path
  let g = E.create(m, S); ok(g.feed.length > 0, id + ' empty story');
  ['exam', 'key', 'treat'].forEach(a => g.act(a));
  ok(g.treatAt != null && !g.over, id + ' ref path not treated / over=' + g.over);
  g.act('outcome'); let r = g.result();
  ok(g.over === 'end', id + ' ref over ' + g.over);
  if (r.grade !== 'Fast') notFast.push(id + ':' + r.grade);
  if (r.final > P.bench[0].final + 0.02) worse.push(id + ' ' + r.final.toFixed(2) + '>' + P.bench[0].final.toFixed(2));
  ok(r.final <= P.never + 1e-9, id + ' treated worse than never ' + r.final + ' ' + P.never);
  ok(g.feed.every(f => f.text && isFinite(f.t)) && g.track.every(p => isFinite(p.v) && isFinite(p.t)), id + ' feed/track NaN');
  ok(g.feed.some(f => f.kind === 'treatment'), id + ' no treatment event in feed');
  // full work-up path
  g = E.create(m, S); ['exam', 'bloods', 'key', 'treat'].forEach(a => g.act(a)); ok(g.treatAt != null && g.treatAt <= P.bench[0].treatAt + 1e-9, id + ' full workup slower than fastest benchmark');
  // never treated
  g = E.create(m, S); g.act('outcome'); r = g.result(); ok(Math.abs(r.final - P.never) < 1e-9 && r.grade === 'Not treated', id + ' never path');
  // wait until the end
  g = E.create(m, S); let n = 0; while (!g.over && n++ < 200) g.act('wait'); ok(g.over, id + ' wait never ends');
  // waits then treat
  g = E.create(m, S); for (let i = 0; i < 3; i++) g.act('wait'); const res = g.act('treat'); if (res.late) lateDeath.push(id); g.act('outcome'); ok(g.over, id + ' late path');
  // mystery: a wrong guess, then the right one
  g = E.create(m, S, { mystery: true, seed: 7 });
  ok(g.choices.length === 4 && g.choices.includes(id) && new Set(g.choices).size === 4, id + ' choices');
  const wrong = g.choices.find(c => c !== id); const w = g.act('treat', wrong); ok(w.wrong && g.treatAt == null, id + ' wrong guess');
  if (!g.over) { g.act('treat', id); ok(g.treatAt != null || g.over, id + ' right guess'); }
  ok(g.coach().text, id + ' coach');
});
const cv = E.curve(S.MODELS['pulmonary-embolism'], { treatAt: null });
ok(cv.length === 73 && cv[72].v === 1, 'curve');
console.log('playable', played, 'watch-only', watch.join(','), '| failures', fails.length);
fails.slice(0, 30).forEach(f => console.log('  FAIL', f));
console.log('not Fast on reference path:', notFast.join(', ') || 'none');
console.log('reference outcome worse than fastest benchmark by >2 pts:', worse.join(', ') || 'none');
console.log('died while waiting 3 steps then treating:', lateDeath.length);
console.log('short labels:', [...shorts].join(' | '));
console.log([0.004, 0.03, 0.75, 1.6, 30, 80, 900, 20000, 160000].map(E.fmtT).join(' | '));
