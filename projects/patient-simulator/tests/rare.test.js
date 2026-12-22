// Rare diseases: every row can be met, signs suit the person, and the reasoning favours the right answer.
const fs = require('fs'), path = require('path'); global.document = undefined; require('../commons.js'); const Cl = require('../clinic.js'), dir = path.join(__dirname, '../rare/'), d = JSON.parse(fs.readFileSync(dir + 'rare.json', 'utf8')), R = Cl.build(d);
let n = 0; const bad = [], ok = (c, m) => { n++; if (!c) bad.push(m); }; let sum = 0, right = 0, thin = 0, blind = 0;
ok(new Set(R.R.map((r, i) => R.code(i))).size === R.R.length, 'two diseases share an address');
const about = {}; for (let k = 0; k < 40; k++) Object.assign(about, JSON.parse(fs.readFileSync(dir + 'about-' + String(k).padStart(2, '0') + '.json', 'utf8')));
R.R.forEach((r, i) => {
  ok(about[r[0]], r[1] + ': no about entry'); const ids = R.choices(i, 7); ok(ids.length === 4 && new Set(ids).size === 4 && ids.every(x => R.R[x]), r[1] + ': choices');
  const p = R.person(i, i * 31 + 5), q = R.person(i, i * 31 + 6); ok(p.signs.length >= 1 && p.of(0).length + p.of(1).length >= 1, r[1] + ': nothing to find'); if (p.of(0).length + p.of(1).length < 3) thin++;
  p.signs.forEach(s => { const t = d.terms[s.t]; ok(p.who.age >= t[3] && !(t[5] === 1 && p.who.sex === 'f') && !(t[5] === 2 && p.who.sex === 'm'), r[1] + ': ' + t[0] + ' in ' + p.who.line); });
  const seen = p.signs.map(s => s.t), b = R.belief(ids, seen), tot = ids.reduce((a, x) => a + b[x], 0); ok(Math.abs(tot - 1) < 1e-9 && isFinite(b[i]), r[1] + ': belief'); sum += b[i]; if (ids.every(x => b[x] <= b[i] + 1e-12)) right++;
});
const words = d.terms.map(t => t[0]).join('|'); ok(!/suicid|self-?harm|self-?mutil|self-?injur|retard|mongol/i.test(words), 'a sign that should not be shown'); ok(!/undefined|(^|\|)null(\||$)/.test(words), 'broken wording');
console.log(R.R.length + ' diseases, ' + n + ' checks, ' + bad.length + ' failed | average belief in the right one ' + (sum / R.R.length).toFixed(2) + ', top of the four in ' + (100 * right / R.R.length).toFixed(1) + '% | fewer than three signs to see or hear in ' + thin); bad.slice(0, 20).forEach(b => console.log('  ' + b)); process.exit(bad.length ? 1 : 0);
