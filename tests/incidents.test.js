const t=require('node:test'),a=require('node:assert');const dir='../projects/incident-monitor/',D=require(dir+'data.json'),R=require(dir+'records.json');
const ids=Object.keys(D.layers),week=d=>Math.floor((Date.parse(d)-Date.parse(D.start))/6048e5);
t('every record has the seven columns, in range',()=>{for(const r of R){a.equal(r.length,7);a.ok(ids[r[0]]&&r[2],JSON.stringify(r));const w=week(r[1]);a.ok(w>=0&&w<D.weeks,r[1]);a.ok(r[4]===null||typeof r[4]==='number');a.ok(r[6]===''||r[6].startsWith('https://'))}});
t('weekly counts equal the records behind them',()=>ids.forEach((id,i)=>{if(!i)return;const n=Array(D.weeks).fill(0);R.forEach(r=>r[0]===i&&n[week(r[1])]++);a.deepEqual(D.layers[id].n.map(x=>x??0),n,id)}));
t('no name appears on a fine under one million euros',()=>R.forEach(r=>{if(r[0]===4&&!(r[4]>=1e6))a.match(r[2],/^Name withheld/)}));
