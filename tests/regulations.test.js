const t=require('node:test'),a=require('node:assert');const {stageOn:f}=require('../projects/regulation-tracker/stage.js');
const r={e:[{k:'proposed',d:'2024-01-10',c:'2024-03-10'},{k:'extended',d:'2024-03-01',c:'2024-04-10'},{k:'final',d:'2025-01-05',f:'2025-03-05'},{k:'delayed',d:'2025-02-20',f:'2025-06-01'}]};
t('walks the stairs',()=>{const s=d=>f(r,d)?.s;a.equal(s('2024-01-09'),undefined);a.equal(s('2024-03-20'),'open');a.equal(s('2024-04-10'),'open');a.equal(s('2024-04-11'),'waiting');a.equal(s('2025-01-05'),'final');a.equal(s('2025-04-01'),'final');a.equal(s('2025-06-01'),'effective')});
t('withdrawn wins when last',()=>a.equal(f({e:[r.e[0],{k:'withdrawn',d:'2024-09-01'}]},'2024-10-01').s,'withdrawn'));
t('final with no date is not called effective',()=>a.equal(f({e:[{k:'final',d:'2024-01-01',f:null}]},'2026-01-01').s,'final'));
t('a new proposal after a final rule reopens it',()=>a.equal(f({e:[{k:'final',d:'2024-01-01',f:'2024-02-01'},{k:'proposed',d:'2025-01-01',c:'2025-03-01'}]},'2025-02-01').s,'open'));
const [m,...all]=require('../projects/regulation-tracker/rules.json');
t('every real rule has a drawable path on every sampled day',()=>{for(let d=Date.parse(m.from);d<=Date.parse(m.to);d+=5*864e5){const day=new Date(d).toISOString().slice(0,10);for(const r of all){const v=f(r,day);if(v){a.ok(v.pts.length,r.id+day);for(let i=1;i<v.pts.length;i++)a.ok(v.pts[i][0]>=v.pts[i-1][0]&&v.pts[i][1]>=v.pts[i-1][1],r.id+' '+day+JSON.stringify(v.pts))}}}});
