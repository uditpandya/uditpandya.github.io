const t=require('node:test'),a=require('node:assert');const {stateOn:f}=require('../projects/regulation-tracker/stage.js');
const r={e:[{k:'proposed',d:'2024-01-10',c:'2024-03-10'},{k:'note',d:'2024-03-01',c:'2024-04-10'},{k:'adopted',d:'2025-01-05'},{k:'effective',d:'2025-06-01'},{k:'applies',d:'2026-06-01'}]};
const s=d=>f(r,d)?.s;
t('walks the stairs',()=>{a.equal(s('2024-01-09'),undefined);a.equal(s('2024-03-20'),'proposed');a.equal(f(r,'2024-04-10').comment,'2024-04-10');a.equal(f(r,'2024-04-11').comment,null);a.equal(s('2025-01-05'),'adopted');a.equal(s('2025-06-01'),'phasing');a.equal(s('2026-06-01'),'live')});
t('a proposal has no dates ahead until it is adopted',()=>a.equal(f(r,'2024-05-01').next.length,0));
t('withdrawn, repealed and paused win when last',()=>{for(const [k,w] of [['withdrawn','ended'],['repealed','ended'],['paused','paused']]){const v=f({e:[...r.e.slice(0,4),{k,d:'2025-07-01'}]},'2025-08-01');a.equal(v.s,w);a.equal(v.next.length,0)}});
t('a repeal that is only scheduled is still ahead',()=>a.equal(f({e:[r.e[3],{k:'repealed',d:'2027-01-01'}]},'2026-01-01').s,'phasing'));
const dir='../projects/regulation-tracker/',[m,...rules]=require(dir+'rules.json'),L=require(dir+'laws.json'),all=[...L.laws,...rules];
t('every entry is complete and its dates are in order',()=>{const ids=new Set();for(const x of all){a.ok(!ids.has(x.id),x.id);ids.add(x.id);a.ok(x.t&&x.w&&x.u.startsWith('https://')&&x.tp.length,x.id);const d=x.e.map(e=>e.d);a.ok(d.length,x.id);d.forEach(y=>a.match(y,/^\d{4}-\d\d-\d\d$/,x.id));a.deepEqual(d,[...d].sort(),x.id);x.tp.forEach(y=>a.ok(['AI','ADMT','Privacy','Security','Governance'].includes(y),x.id))}});
t('every correction points at a real rule and names its source',()=>{for(const [id,x] of Object.entries(L.fixes)){a.ok(all.some(r=>r.id===id),id);(x.e||[]).forEach(e=>a.ok(e.u,id))}});
t('every entry has a rising path on every sampled day',()=>{for(let d=Date.parse('1974-01-01');d<=Date.parse('2030-12-31');d+=30*864e5){const day=new Date(d).toISOString().slice(0,10);for(const x of all){const v=f(x,day);if(v){const p=[...v.pts,...v.next];for(let i=1;i<p.length;i++)a.ok(p[i].d>=p[i-1].d&&p[i].y>=p[i-1].y,x.id+day)}}}});
t('every place with a law can be drawn on the globe', () => {
  const fs = require('fs'), dir = __dirname + '/../projects/regulation-tracker/', src = fs.readFileSync(dir + 'globe.js', 'utf8');
  const shapes = new Set(JSON.parse(fs.readFileSync(dir + 'shapes.json')).map(s => s[0])), laws = JSON.parse(fs.readFileSync(dir + 'laws.json')).laws;
  const lost = [...new Set(laws.map(l => l.w))].filter(w => !shapes.has(w) && !src.includes(`'${w}': [`) && !new RegExp(`\\b${w}: \\[`).test(src));
  a.deepEqual(lost, []);
});
t('no country borrows the laws of a US state with the same name', () => {
  const fs = require('fs'), shapes = require(dir + 'shapes.json'), states = new Set(shapes.filter(s => s[1]).map(s => s[0])), src = fs.readFileSync(__dirname + '/../projects/regulation-tracker/globe.js', 'utf8');
  for (const [n, st] of shapes) if (!st && states.has(n)) a.ok(src.includes(`name === '${n}' ? '${n} (country)'`) || src.includes(`name === '${n}' && !state) continue`), n);
});
t('each state in the privacy chart has one law, with a day it passed and a day it started', () => {
  const B = L.laws.filter(l => l.broad); a.equal(new Set(B.map(l => l.w)).size, B.length); for (const l of B) for (const k of ['adopted', 'effective']) a.ok(l.e.some(e => e.k === k), l.id + k);
});
t('downloads: spreadsheets stay data and calendar lines stay short', async () => {
  const { csvText, icsText } = await import('../assets/share.js');
  a.equal(csvText([['=1+1', 'a,"b"', -3]]), "\ufeff'=1+1,\"a,\"\"b\"\"\",-3\r\n");
  const x = icsText([{ id: 'x', d: '2026-12-31', t: 'Ley de protección; datos, '.repeat(6), n: 'n', u: 'https://example.com' }], new Date(0)); a.ok(x.split('\r\n').every(l => Buffer.byteLength(l) <= 75)); a.match(x, /DTEND;VALUE=DATE:20270101/);
});
