// delay.json must be what the engine produces today, and its shape must hold.
const fs = require('fs'), path = require('path'), f = path.join(__dirname, '..', 'delay.json'), was = fs.readFileSync(f, 'utf8'); require('../tools/build_delay.js');
const now = fs.readFileSync(f, 'utf8'), d = JSON.parse(now), bad = []; if (was !== now) bad.push('delay.json was out of date; it has been rebuilt');
if (d.rows.length !== 239) bad.push('rows ' + d.rows.length);
d.rows.forEach(r => { if (r.g.length !== d.delays.length || !r.g.every(v => v >= 0 && v <= 1)) bad.push(r.id + ' values'); for (let i = 1; i < r.g.length; i++) if (r.g[i] < r.g[i - 1] - .002) bad.push(r.id + ' later treatment does better at ' + d.delays[i]); });
console.log('delay:', d.rows.length, 'rows,', bad.length, 'failures'); bad.slice(0, 20).forEach(b => console.log('  FAIL', b)); process.exitCode = bad.length ? 1 : 0;
