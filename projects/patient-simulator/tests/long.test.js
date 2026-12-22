// Long-term cases: every row reads, every one can be played, treatment always helps, and leaving it alone lands where the row says.
const L = require('../long.js'), G = require('../signs.js'); ['a', 'b', 'c', 'd'].forEach(f => require('../long/' + f + '.js'));
let n = 0; const bad = [], ok = (c, m) => { n++; if (!c) bad.push(m); }, out = [];
L.ORDER.forEach(id => {
  const c = L.BY[id], w = L.replay(id, []); ok(Math.abs(w.harmAt(8) - c.harm.never) < 0.6 + c.harm.never * .12, id + ': left alone ' + w.harmAt(8) + ' vs ' + c.harm.never); ok(Math.abs(w.neverAt(8) - c.harm.never) < 1e-6, id + ': never');
  const s = L.create(id, { blind: true, seed: 3 }); ok(s.choices.length === 4 && s.choices.includes(id) && new Set(s.choices).size === 4, id + ': choices'); const wrong = s.choices.find(x => x !== id); ok(s.act('name', wrong).wrong && s.visit === 1, id + ': wrong call costs a visit'); ok(s.act('name', id).ok && s.dx && s.visit === 1, id + ': naming it is free');
  let k = 0; while (!s.over && k++ < 20) s.act(s.next() && k % 3 ? 'step' : k % 2 ? 'ask' : 'habit'); ok(s.over && s.path.length === 9, id + ': ends'); ok(s.harmAt(8) < w.harmAt(8) - .5, id + ': care helps ' + s.harmAt(8).toFixed(1) + ' ' + w.harmAt(8).toFixed(1));
  const b = L.best(id); ok(b >= c.harm.best - .01 && b < c.harm.never, id + ': best'); ok(isFinite(s.value(8)) && isFinite(s.alone(8)), id + ': value'); out.push([id, c.harm.never, b, c.harm.best]);
  const r = G.read(c.exam), all = r.found.map(f => f.text).concat(r.later, r.rest).join(' '), W = t => t.toLowerCase().match(/[a-z0-9']+/g).sort().join(' '); ok(W(all) === W(c.exam), id + ': exam words lost'); ok(c.mechanism.length < 330 && !/—|–/.test(JSON.stringify(c)), id + ': text'); ok(/^\d+-(year|month|week|day)-old /.test(c.patient), id + ': patient');
});
console.log(L.ORDER.length + ' conditions, ' + n + ' checks, ' + bad.length + ' failed'); bad.slice(0, 30).forEach(b => console.log('  ' + b));
if (process.argv[2]) out.filter((x, i) => i % 9 === 0).forEach(x => console.log(x[0].padEnd(24), 'alone', x[1], 'played well', x[2].toFixed(0), 'floor', x[3]));
process.exit(bad.length ? 1 : 0);
