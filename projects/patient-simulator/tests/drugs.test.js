// Drug objects: every row complete, the level curve well behaved, organ failure never shortens a half-life, regimens found from treatment text.
const S = require('./load.js'), D = require('../drugs.js');
let checks = 0, fails = []; const ok = (c, m) => { checks++; if (!c) fails.push(m); };
const ids = new Set();
for (const d of D.LIST) {
  ok(!ids.has(d.id), 'duplicate ' + d.id); ids.add(d.id);
  ok(d.name && d.acts.length > 25 && d.watch.length > 15 && d.by.length > 3, d.id + ' text'); ok(d.on > 0 && d.hl > 0 && d.fk >= 0 && d.fl >= 0 && d.fk + d.fl <= 1.0001, d.id + ' numbers');
  ok(!/—|undefined/.test(d.acts + d.watch + d.note + d.name), d.id + ' wording'); ok(d.mode === 'dose' || d.mode === 'infusion', d.id + ' mode');
  let prevH = 0;
  for (const lv of [0, 1, 2]) {
    const c = D.curve(d, lv); ok(c.h >= prevH - 1e-9, d.id + ' organ failure shortened the half-life'); prevH = c.h;
    ok(c.pts.every(p => p[1] >= -1e-9 && p[1] <= 1 + 1e-9), d.id + ' level out of range'); ok(Math.abs(Math.max(...c.pts.map(p => p[1])) - (d.mode === 'infusion' ? c.pts[c.pts.length - 1][1] : 1)) < 0.02, d.id + ' peak');
    if (d.mode === 'dose') { let after = c.pts.filter(p => p[0] > c.tPeak), mono = after.every((p, i) => i === 0 || p[1] <= after[i - 1][1] + 1e-9); ok(mono, d.id + ' not falling after its peak'); ok(c.pts[c.pts.length - 1][1] < 0.2, d.id + ' window too short ' + c.pts[c.pts.length - 1][1]); }
    else ok(c.pts.every((p, i) => i === 0 || p[1] >= c.pts[i - 1][1] - 1e-9) && c.pts[c.pts.length - 1][1] > 0.95, d.id + ' infusion does not reach steady state');
    ok(c.at(null) === null && c.at(0) === 0 && c.at(c.T * 50) < 0.05 + (d.mode === 'infusion' ? 1 : 0), d.id + ' at()');
  }
  const o = D.organOf(d); if (o) ok(D.halfLife(d, 2) > D.halfLife(d, 0) * 1.3, d.id + ' failing ' + o + ' should lengthen it'); else ok(D.halfLife(d, 2) === D.halfLife(d, 0), d.id + ' no organ dependence');
}
let none = [], n = 0, used = {};
for (const id of S.ORDER) { const r = D.regimen(S.MODELS[id]); if (r.length) n++; else none.push(id); r.forEach(d => used[d.id] = (used[d.id] || 0) + 1); ok(r.length <= 5, id + ' regimen too long'); }
console.log('drugs', D.LIST.length, '| conditions with a drug regimen', n, 'of', S.ORDER.length, '| unused drugs', D.LIST.filter(d => !used[d.id]).map(d => d.id).join(', ') || 'none');
console.log('no drug found:', none.join(', '));
const R = id => D.regimen(S.MODELS[id]).map(d => d.id).join(',');
ok(R('dka') === 'insulin', 'dka ' + R('dka')); ok(!/betablocker/.test(R('cocaine-toxicity')), 'cocaine must not list a beta blocker: ' + R('cocaine-toxicity')); ok(!/antibiotic/.test(R('hus')), 'hus must not list antibiotics: ' + R('hus'));
ok(/naloxone/.test(R('opioid-overdose')) && /epinephrine/.test(R('anaphylaxis')) && /magnesium/.test(R('torsades')), 'key regimens');
console.log('checks', checks, 'fails', fails.length); console.log(fails.slice(0, 20).join('\n'));
if (process.argv[2] === 'list') for (const id of S.ORDER) console.log(id.padEnd(28), R(id).padEnd(44), '|', (S.MODELS[id].diff.treatment || '').slice(0, 150));

// Where each profile comes from: a real FDA label, its identifiers, and nothing invented.
const SRC = require('../drug-source.js');
let sChecks = 0, sFails = [], withLabel = 0, withHalf = 0;
const sok = (c, m) => { sChecks++; if (!c) sFails.push(m); };
sok(Object.keys(SRC.d).length === D.LIST.length, 'a source row for every drug: ' + Object.keys(SRC.d).length + ' of ' + D.LIST.length);
sok(/openFDA/.test(SRC.meta.via) && /\d{4}$/.test(SRC.meta.pulled), 'source meta');
for (const d of D.LIST) {
  const r = SRC.d[d.id]; sok(!!r, d.id + ' has no source row'); if (!r) continue;
  sok(!/—|undefined|NaN/.test(JSON.stringify(r)), d.id + ' source wording');
  if (r.lab) {
    withLabel++;
    sok(/^[0-9a-f-]{20,}$/i.test(r.lab.id), d.id + ' set id ' + r.lab.id);
    sok(!r.lab.eff || /^\d{4}-\d{2}-\d{2}$/.test(r.lab.eff), d.id + ' effective date ' + r.lab.eff);
    sok(!!(r.lab.brand || r.lab.gen), d.id + ' label has no name');
    sok(typeof r.lab.boxed === 'boolean', d.id + ' boxed');
  }
  if (r.half) { withHalf++; sok(/half[- ]?li(fe|ves)/i.test(r.half) && r.half.length < 260, d.id + ' half-life sentence'); }
  if (r.ae != null) sok(Number.isInteger(r.ae) && r.ae >= 0, d.id + ' adverse event count');
  if (r.short) sok(r.short.n > 0 && r.short.cur <= r.short.n, d.id + ' shortage');
  if (r.ids && r.ids.chembl) sok(/^CHEMBL\d+$/.test(r.ids.chembl), d.id + ' chembl id');
  if (r.ids && r.ids.rx) sok(/^\d+$/.test(r.ids.rx), d.id + ' rxcui');
}
console.log('source rows', Object.keys(SRC.d).length, '| with an FDA label', withLabel, '| with the label\'s own half-life', withHalf);
console.log('source checks', sChecks, 'fails', sFails.length); console.log(sFails.slice(0, 15).join('\n'));
