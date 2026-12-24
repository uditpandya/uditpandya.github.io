const t=require('node:test'),a=require('node:assert');const dir='../projects/incident-monitor/',D=require(dir+'data.json'),R=require(dir+'records.json');
const ids=Object.keys(D.layers),week=d=>Math.floor((Date.parse(d)-Date.parse(D.start))/6048e5);
t('every record has the seven columns, in range',()=>{for(const r of R){a.equal(r.length,7);a.ok(ids[r[0]]&&r[2],JSON.stringify(r));const w=week(r[1]);a.ok(w>=0&&w<D.weeks,r[1]);a.ok(r[4]===null||typeof r[4]==='number');a.ok(r[6]===''||r[6].startsWith('https://'))}});
t('weekly counts equal the records behind them',()=>ids.forEach((id,i)=>{if(!i)return;const n=Array(D.weeks).fill(0);R.forEach(r=>r[0]===i&&n[week(r[1])]++);a.deepEqual(D.layers[id].n.map(x=>x??0),n,id)}));
t('no name appears on a fine under one million euros',()=>R.forEach(r=>{if(r[0]===4&&!(r[4]>=1e6))a.match(r[2],/^Name withheld/)}));
t('breakdowns stay inside the totals they describe',()=>{const c=D.cuts,last=id=>D.layers[id].n.slice(-52).reduce((s,x)=>s+(x||0),0),col=(x,i)=>x.reduce((s,r)=>s+r[i],0);
a.ok(col(c.ransomware.sectors,1)<=last('ransomware'));a.ok(col(c.ransomware.countries,1)<=last('ransomware'));a.equal(c.ransomware.known[2],last('ransomware'));
a.ok(col(c.fines.countries,1)<=R.filter(r=>r[0]===4).length);a.equal(col(c.fines.types,3),last('fines'));a.equal(col(c.fines.countries,3),last('fines'));
a.equal(col(c.exploited.weak,1),last('exploited'));a.equal(c.exploited.ransom[1],last('exploited'));
a.equal(c.ai_incidents.n[1],R.filter(r=>r[0]===5).length);for(const x of c.breaches.exposed)a.ok(x[1]<=c.breaches.n[0]&&x[2]<=c.breaches.n[1])});
t('an AI incident carries its number and never a report title',()=>R.forEach(r=>{if(r[0]===5){a.match(r[3],/^Incident \d+/);a.ok(r[2].length<60,r[2])}}));
t('the dots add up to the ransomware count and hold no small-country sector',()=>{const K=require(dir+'dots.json'),L=require(dir+'land.json'),by={};let s=0;for(let i=0;i<K.rows.length;i+=5){const [y,c,k,g,n]=K.rows.slice(i,i+5);s+=n;(by[c]??=[]).push([k,n]);a.ok(y>=0&&n>0&&K.gangs[g]!==undefined)}
a.equal(s,D.layers.ransomware.n.reduce((x,v)=>x+(v||0),0));for(const [c,v] of Object.entries(by))if(v.reduce((x,r)=>x+r[1],0)<20)a.ok(v.every(r=>K.sectors[r[0]]===''));a.ok(K.countries.filter(c=>c&&!L.cells[c]).length===0)});
