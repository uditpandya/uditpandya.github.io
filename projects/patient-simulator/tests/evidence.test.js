// Treated infections stay within a factor of two of the published death rates in tools/evidence.js, and every outcome is read after recovery ends.
const fs = require('fs'), path = require('path'), S = require('./load.js'), E = require('../lib-engine.js'), d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'delay.json'), 'utf8')), bad = []; let n = 0;
const ok = (c, m) => { n++; if (!c) bad.push(m); };
ok(d.evidence.length === require('../tools/evidence.js').length, 'delay.json is missing evidence rows');
d.evidence.forEach(e => ok(e.now >= e.pct / 2 && e.now <= e.pct * 2, e.l + ', ' + e.who + ': simulator ' + e.now + '%, study ' + e.pct + '%'));
S.ORDER.forEach(id => { const m = S.MODELS[id], P = E.plan(m); if (P.watchOnly) return; P.bench.forEach(b => ok(Math.abs(b.final - P.bad(m.lab.state(P.tMax * 50, { treatAt: b.treatAt }))) < .0051, id + ' treated at ' + b.treatAt + ' h is read before recovery ends')); });
console.log('evidence: checks', n, 'fails', bad.length); bad.slice(0, 20).forEach(b => console.log('  FAIL', b)); process.exitCode = bad.length ? 1 : 0;
