// Every word of every exam line must end up somewhere, and nothing called late may be shown as present.
const S = require('./load.js'), E = require('../lib-engine.js'), G = require('../signs.js');
let n = 0, bad = []; const ok = (c, m) => { n++; if (!c) bad.push(m); }, words = s => s.toLowerCase().match(/[a-z0-9']+/g).sort().join(' ');
const ids = S.ORDER.filter(i => !E.plan(S.MODELS[i]).watchOnly), tools = {}, sounds = {}, looks = {}; let placed = 0, most = 0, none = [];
ids.forEach(id => {
  const m = S.MODELS[id], r = G.read(m.diff.exam), all = r.found.map(f => f.text).concat(r.later, r.rest).join(' ');
  ok(words(all) === words(m.diff.exam), id + ': words lost'); r.found.forEach(f => ok(!/\b(later|when severe)\b/i.test(f.text), id + ': late sign shown as present: ' + f.text));
  if (r.found.length) placed++; else none.push(id); most = Math.max(most, r.found.length);
  const t = G.tool(m.diff.test); tools[t.kind] = (tools[t.kind] || 0) + 1; r.found.forEach(f => f.sound && Object.keys(f.sound).forEach(k => f.sound[k] && (sounds[k] = (sounds[k] || 0) + 1))); Object.keys(r.look).forEach(k => looks[k] = (looks[k] || 0) + 1);
});
ok(G.age('26-year-old woman minutes after delivering her first baby') === 26, 'mother read as a child'); ok(G.age('6-day-old newborn') < 0.05, 'newborn age');
console.log(n + ' checks, ' + bad.length + ' failed'); bad.slice(0, 20).forEach(b => console.log('  ' + b));
if (process.argv[2] === '-v') { console.log({ placed, of: ids.length, most, tools, sounds, looks }); console.log('nothing placed:', none.join(' ')); }
if (process.argv[2] === '-vv') ids.forEach(id => { const r = G.read(S.MODELS[id].diff.exam); console.log(id + ' [' + G.tool(S.MODELS[id].diff.test).kind + '] ' + r.found.map(f => f.site + ': ' + f.text + (f.sound ? ' ♪' + Object.keys(f.sound).filter(k => f.sound[k]) : '')).join(' / ') + (r.later.length ? ' || LATER ' + r.later.join(' / ') : '') + (r.rest.length ? ' || REST ' + r.rest.join(' / ') : '') + ' {' + Object.keys(r.look) + '}'); });
process.exit(bad.length ? 1 : 0);
