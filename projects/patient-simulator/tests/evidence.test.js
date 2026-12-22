// Every comparison in tools/evidence.js: its window must sit inside that condition's benchmark treatment times, and a fair
// comparison must land within a factor of two of the study. Also: no outcome is read before the patient finishes recovering.
const fs = require('fs'), path = require('path'), S = require('./load.js'), E = require('../lib-engine.js'), EV = require('../tools/evidence.js');
const d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'delay.json'), 'utf8')), bad = []; let n = 0;
const ok = (c, m) => { n++; if (!c) bad.push(m); };
ok(d.evidence.length === EV.length, 'delay.json is missing evidence rows');
EV.forEach(e => {
  const m = S.MODELS[e.id]; if (!m) return ok(false, 'unknown condition ' + e.id);
  const T = E.plan(m).bench.map(b => b.treatAt), lo = T[0], hi = T[T.length - 1];
  ok(e.from >= lo - 1e-9 && e.to <= hi + 1e-9 && e.from < e.to, e.id + ' window ' + e.from + '-' + e.to + ' h is outside its benchmark times ' + lo + '-' + hi);
  ok(!!(e.doi || e.pmid), e.id + ' has no source');
  ok(e.fair !== false || !!e.why, e.id + ' is marked not comparable without saying why');
});
d.evidence.forEach(e => { if (e.why) return; ok(e.now >= e.pct / 2 && e.now <= e.pct * 2, e.l + ', ' + e.who + ': simulator ' + e.now + '%, study ' + e.pct + '%'); });
S.ORDER.forEach(id => { const m = S.MODELS[id], P = E.plan(m); if (P.watchOnly) return; P.bench.forEach(b => ok(Math.abs(b.final - P.bad(m.lab.state(P.tMax * 50, { treatAt: b.treatAt }))) < .0051, id + ' treated at ' + b.treatAt + ' h is read before recovery ends')); });
console.log('evidence:', EV.length, 'comparisons on', new Set(EV.map(e => e.id)).size, 'conditions,', EV.filter(e => e.fair === false).length, 'not comparable |', n, 'checks,', bad.length, 'fails');
bad.slice(0, 20).forEach(b => console.log('  FAIL', b)); process.exitCode = bad.length ? 1 : 0;
