// The reasoning model: belief stays a probability, the true diagnosis never loses ground to its own signs, and knowing more never means more wrong calls.
const S = require('./load.js'), E = require('../lib-engine.js'), G = require('../signs.js'), R = require('../reason.js');
let n = 0; const bad = [], ok = (c, m) => { n++; if (!c) bad.push(m); }, none = [], unused = {}, q = [0, 0, 0, 0], codes = new Set(); let spared = 0, cases = 0, ecgs = 0; R.SIGNS.forEach(s => unused[s[0]] = 1);
S.ORDER.forEach(id => {
  const m = S.MODELS[id], P = E.plan(m); if (P.watchOnly) return; cases++;
  const g = E.create(m, S, { mystery: true, seed: 1 }), b0 = R.level(g.choices), f = G.read(m.diff.exam).found.map(x => x.text).join('; '), x = R.exam(S.MODELS, b0, id, f), sum = Object.values(x.belief).reduce((a, b) => a + b, 0);
  ok(g.choices.length === 4 && g.choices.includes(id), id + ': four choices'); ok(Math.abs(sum - 1) < 1e-9, id + ': belief does not sum to one'); ok(x.belief[id] >= 0.25 - 1e-9, id + ': its own signs argued against it'); ok(Math.max(...Object.values(x.belief)) - x.belief[id] < 1e-9, id + ': exam favours another diagnosis');
  ok(x.clues.every(c => !c.against.includes(id)), id + ': clue against itself'); const w0 = R.wrongCalls(b0), w1 = R.wrongCalls(x.belief), w2 = R.wrongCalls(R.test(x.belief, id)); ok(Math.abs(w0 - 1.5) < 1e-9 && w1 <= w0 + 1e-9 && w2 <= w1 + 1e-9, id + ': more knowledge, more wrong calls');
  const C = {}; g.choices.forEach(i => { const k = S.MODELS[i]; C[i] = k.lab.state(E.plan(k).t0, { treatAt: null }).ecg; codes.add(C[i]); }); const y = R.ecg(x.belief, id, C); ok(y.belief[id] >= x.belief[id] - 1e-9, id + ': ECG argued against it'); if (y.clues.length) ecgs++;
  R.signsIn(f).forEach(s => delete unused[s[0]]); if (!x.clues.length) none.push(id + ': ' + f); spared += w0 - w1; q[Math.min(3, Math.floor((x.belief[id] - 0.2) / 0.2))]++;
});
console.log(n + ' checks, ' + bad.length + ' failed'); bad.slice(0, 20).forEach(b => console.log('  ' + b));
if (process.argv[2] === '-v') { console.log({ cases, sure_20_40_60_80: q, sparedByExam: +(spared / cases).toFixed(2), noSplit: none.length, ecgSplits: ecgs, codes: [...codes], unused: Object.keys(unused) }); console.log(none.join('\n'));
  ['pulmonary-embolism', 'anaphylaxis', 'cardiac-tamponade', 'testicular-torsion', 'aortic-dissection', 'lad', 'croup', 'opioid-overdose', 'intracerebral-hemorrhage', 'dka'].forEach(id => { const m = S.MODELS[id]; if (!m) return; const g = E.create(m, S, { mystery: true, seed: 1 }), x = R.exam(S.MODELS, R.level(g.choices), id, G.read(m.diff.exam).found.map(q => q.text).join('; ')); console.log(id, x.belief[id].toFixed(2), '|', x.clues.slice(0, 3).map(c => c.sign + ' [not ' + c.against + ']').join('; ')); }); }
process.exit(bad.length ? 1 : 0);
