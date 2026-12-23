// Federal rules as threads climbing from proposal to effective date. stageOn() comes from stage.js.
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const NAMES={open:'Open for comment',waiting:'Awaiting a decision',final:'Final, not yet effective',effective:'Effective date passed',withdrawn:'Withdrawn'};
const STEP={proposed:'Proposed',extended:'Comment period changed',final:'Final rule',delayed:'Effective date changed',withdrawn:'Withdrawn'};
const DAY=864e5,num=s=>Date.parse(s+'T00:00:00Z')/DAY,iso=n=>new Date(n*DAY).toISOString().slice(0,10);
const nice=s=>new Date(s+'T00:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',year:'numeric',month:'short',day:'numeric'});
const st={stage:'',dept:'',q:'',day:null,sel:null,n:40};
let rules=[],meta,lanes=[],scene3=null,shown=[],timer;
const hot=window.claude?.hot;hot?.snapshot(()=>st);
const css=v=>{const e=document.createElement('i');e.style.color=`var(${v})`;$('stair').append(e);const c=getComputedStyle(e).color;e.remove();return c};
const short=a=>a.replace(' Department','').replace('Environmental Protection Agency','EPA').replace('Health and Human Services','Health').replace('Housing and Urban Development','Housing');

async function start(saved){
  try{const r=await fetch(new URL('rules.json',import.meta.url),{cache:'no-cache'});if(!r.ok)throw 0;const rows=await r.json();meta=rows[0];rules=rows.slice(1)}
  catch{$('msg').textContent='The rules did not load. Reload the page to try again.';return}
  Object.assign(st,saved||{});
  const c={};rules.forEach(r=>c[r.a]=(c[r.a]||0)+1);
  const by=Object.keys(c).sort((a,b)=>c[b]-c[a]);lanes=by.slice(0,11);if(by.length>11)lanes.push('Other agencies');
  rules.forEach((r,i)=>{r.lane=lanes.includes(r.a)?lanes.indexOf(r.a):lanes.length-1;r.j=((i*0.618034)%1-.5)*.72;r.low=r.t.toLowerCase()});
  $('dept').innerHTML+=by.slice().sort().map(a=>`<option value="${esc(a)}">${esc(a)}</option>`).join('');
  $('day').min=num(meta.from);$('day').max=num(meta.to);st.day=Math.min(st.day??num(meta.to),num(meta.to));
  $('day').value=st.day;$('dept').value=st.dept;$('q').value=st.q;
  $('src').innerHTML=`Source: <a href="https://www.federalregister.gov/">Federal Register</a>, ${meta.documents.toLocaleString()} documents joined into ${meta.rules.toLocaleString()} rules, ${nice(meta.from)} to ${nice(meta.to)}.`+` Rebuilt weekly.`;
  update();laws();
  try{scene3=await make3d();$('msg').remove();update()}catch(e){console.error(e);$('msg').textContent='3D is not available in this browser. The full list is below.'}
}
async function laws(){
  try{const d=await(await fetch(new URL('laws.json',import.meta.url))).json();
    for(const k of['privacy','ai'])$('laws-'+k).innerHTML=d[k].map(x=>`<li class="${x.date>meta.to?'next':''}"><time datetime="${esc(x.date)}">${nice(x.date)}</time><a href="${esc(x.u)}">${esc(x.t)}</a></li>`).join('')}
  catch{$('laws-privacy').innerHTML='<li>The law dates did not load.</li>'}
}
function update(){
  const day=iso(st.day),counts={};shown=[];
  for(const r of rules){const v=stageOn(r,day);if(!v||(st.dept&&r.a!==st.dept)||(st.q&&!r.low.includes(st.q.toLowerCase())))continue;
    counts[v.s]=(counts[v.s]||0)+1;if(!st.stage||v.s===st.stage)shown.push({r,v})}
  $('dayout').textContent=nice(day);
  $('stages').innerHTML=Object.keys(NAMES).map(k=>`<button data-s="${k}" aria-pressed="${st.stage===k}" style="--c:var(--${k})"><i class="dot"></i>${NAMES[k]} <b>${counts[k]||0}</b></button>`).join('');
  list(day);card(day);scene3?.draw();
}
function note(v){return v.s==='open'?'Comments close '+nice(v.comment):v.s==='final'?(v.effect?'Effective '+nice(v.effect):'No effective date listed'):v.s==='effective'?'Effective '+nice(v.effect):v.s==='withdrawn'?'Withdrawn '+nice(v.pts.at(-1)[0]):v.comment?'Comments closed '+nice(v.comment):'No comment date listed'}
function list(day){
  const key=o=>o.r.e.filter(e=>e.d<=day).pop().d;
  const s=shown.slice().sort(st.stage==='open'?(a,b)=>a.v.comment<b.v.comment?-1:1:(a,b)=>key(a)<key(b)?1:-1);
  $('lh').textContent=`${s.length.toLocaleString()} ${s.length===1?'rule':'rules'} on ${nice(day)}${st.stage==='open'?', soonest deadline first':', latest activity first'}`;
  $('list').innerHTML=s.slice(0,st.n).map(({r,v})=>`<li><button data-id="${esc(r.id)}"><i class="dot" style="--c:var(--${v.s})"></i><span>${esc(r.t)}<small>${esc(r.a)}</small></span><em>${NAMES[v.s]}<br>${note(v)}</em></button></li>`).join('')||'<li><p>No rules match. Clear a filter or move the date.</p></li>';
  $('more').hidden=s.length<=st.n;
}
function card(day){
  const o=st.sel&&shown.find(o=>o.r.id===st.sel);$('rule').hidden=!o;if(!o)return;const{r,v}=o;
  $('rule').innerHTML=`<button id="x" aria-label="Close rule">Close</button><h2>${esc(r.t)}</h2><p>${esc(r.a)}</p><p><i class="dot" style="--c:var(--${v.s});display:inline-block"></i> <strong>${NAMES[v.s]}</strong>. ${note(v)}.</p><ol>${r.e.filter(e=>e.d<=day).map(e=>`<li><span>${nice(e.d)}</span><a href="${/^https:\/\/www\.federalregister\.gov\//.test(e.u)?esc(e.u):'#'}">${STEP[e.k]}</a></li>`).join('')}</ol>`;
  $('x').onclick=()=>{st.sel=null;update()};
}
async function make3d(){
  const T=await import('../patient-simulator/vendor/three.min.js'),box=$('stair'),W=26,H=2.5,D=1.35;
  const ren=new T.WebGLRenderer({antialias:true,alpha:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));box.prepend(ren.domElement);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,300),ray=new T.Raycaster();sc.add(new T.AmbientLight(0xffffff,2.2));const sun=new T.DirectionalLight(0xffffff,1.6);sun.position.set(5,20,12);sc.add(sun);
  const a=num(meta.from),b=num(meta.to),X=d=>((Math.min(num(d),b)-a)/(b-a)-.5)*W,Z=r=>(r.lane-(lanes.length-1)/2)*D+r.j*D,Y=y=>y*H;
  const depth=lanes.length*D,HOME={th:.62,ph:1.12,z:1};let view={...HOME},dyn=new T.Group(),heads,queued=0;sc.add(dyn);
  const grid=new T.Group();sc.add(grid);const labs=[];
  const lab=(t,x,y,z,c='')=>{const e=document.createElement('span');e.textContent=t;e.className=c;$('labels').append(e);labs.push({e,p:new T.Vector3(x,y,z),c})};
  ['Proposed','Comments closed','Final','Effective'].forEach((n,i)=>lab(n,-W/2-.3,Y(i),depth/2,'lev'));
  lanes.forEach((l,i)=>lab(short(l),W/2+.4,0,(i-(lanes.length-1)/2)*D,'lane'));
  for(let y=+meta.from.slice(0,4);y<=+meta.to.slice(0,4);y++)lab(y,X(y+'-01-01'),0,depth/2+.9,'yr');
  function lines(pts,col,op=1){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));return new T.LineSegments(g,new T.LineBasicMaterial({color:col,transparent:op<1,opacity:op}))}
  function drawGrid(){grid.clear();const p=[];for(let i=0;i<4;i++){p.push(-W/2,Y(i),-depth/2,W/2,Y(i),-depth/2,-W/2,Y(i),-depth/2,-W/2,Y(i),depth/2)}
    for(let i=0;i<=lanes.length;i++){const z=-depth/2+i*D;p.push(-W/2,0,z,W/2,0,z)}
    for(let y=+meta.from.slice(0,4);y<=+meta.to.slice(0,4);y++){const x=X(y+'-01-01');p.push(x,0,-depth/2,x,0,depth/2,x,0,-depth/2,x,Y(3),-depth/2)}grid.add(lines(p,css('--rule')))}
  function draw(){
    dyn.children.forEach(o=>{o.geometry.dispose();o.material.dispose();o.dispose?.()});dyn.clear();
    const seg={},cols={};for(const k in NAMES)cols[k]=new T.Color(css('--'+k));
    const day=iso(st.day);heads=new T.InstancedMesh(new T.SphereGeometry(.13,12,8),new T.MeshLambertMaterial(),Math.max(1,shown.length));heads.count=shown.length;const m=new T.Matrix4();
    shown.forEach(({r,v},i)=>{const z=Z(r),p=v.pts.map(q=>[X(q[0]),Y(q[1])]),s=seg[v.s]??=[];
      if(v.s!=='effective'&&v.s!=='withdrawn')p.push([X(day),p.at(-1)[1]]);
      for(let k=1;k<p.length;k++){s.push(p[k-1][0],p[k-1][1],z,p[k][0],p[k-1][1],z,p[k][0],p[k-1][1],z,p[k][0],p[k][1],z)}
      const e=p.at(-1);o3.set(e[0],e[1],z);const on=r.id===st.sel;m.makeScale(on?2.2:1,on?2.2:1,on?2.2:1).setPosition(o3);heads.setMatrixAt(i,m);heads.setColorAt(i,cols[v.s]);
      if(on){for(let k=1;k<p.length;k++)for(const[A,B]of[[[p[k-1][0],p[k-1][1]],[p[k][0],p[k-1][1]]],[[p[k][0],p[k-1][1]],[p[k][0],p[k][1]]]]){const L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<.001)continue;const t=new T.Mesh(new T.BoxGeometry(A[1]===B[1]?L:.09,A[1]===B[1]?.09:L,.09),new T.MeshBasicMaterial({color:css('--ink')}));t.position.set((A[0]+B[0])/2,(A[1]+B[1])/2,z);dyn.add(t)}}});
    for(const k in seg)dyn.add(lines(seg[k],cols[k],st.sel?.18:.5));dyn.add(heads);ask();
  }
  const o3=new T.Vector3();
  function render(){queued=0;const w=box.clientWidth,h=box.clientHeight,asp=w/h,r=(asp>1.5?36:asp>1?43:Math.min(92,58/asp))*view.z;
    cam.aspect=asp;cam.position.set(Math.sin(view.th)*Math.sin(view.ph)*r,Math.cos(view.ph)*r+3,Math.cos(view.th)*Math.sin(view.ph)*r);cam.lookAt(0,.8,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();ren.render(sc,cam);
    const used=[];for(const l of labs){o3.copy(l.p).project(cam);const lw=l.e.offsetWidth,x=(o3.x+1)/2*w-(l.c==='lev'?lw:l.c==='yr'?lw/2:0),y=(1-o3.y)/2*h-8,X0=Math.max(6,Math.min(w-lw-6,x));
      const hit=o3.z>1||(l.c==='lane'&&x+lw>w)||used.some(u=>X0<u[0]+u[2]+4&&X0+lw+4>u[0]&&Math.abs(y-u[1])<15);l.e.style.visibility=hit?'hidden':'visible';if(!hit)used.push([X0,y,lw]);l.e.style.transform=`translate(${X0}px,${y}px)`}}
  function ask(){if(!queued)queued=requestAnimationFrame(render)}
  const size=new ResizeObserver(()=>{ren.setSize(box.clientWidth,box.clientHeight);ask()});size.observe(box);
  const cv=ren.domElement;cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','3D view of rules by date, department and stage. Arrow keys turn it, plus and minus zoom. The same rules are listed below.');
  let drag=null;cv.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,m:0,t:e.pointerType};cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);turn(-dx*.006,drag.t==='mouse'?-dy*.005:0);drag.x=e.clientX;drag.y=e.clientY};
  cv.onpointercancel=()=>drag=null;
  cv.onpointerup=e=>{const tap=drag&&drag.m<8;drag=null;if(tap)pick(e)};
  function turn(x,y){view.th=Math.max(-1.5,Math.min(1.5,view.th+x));view.ph=Math.max(.25,Math.min(1.5,view.ph+y));ask()}
  function zoom(f){view.z=Math.max(.35,Math.min(1.4,view.z*f));ask()}
  cv.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(Math.exp(e.deltaY*.004))}},{passive:false});
  cv.onkeydown=e=>{const k={ArrowLeft:[.1,0],ArrowRight:[-.1,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[e.key];if(k){e.preventDefault();turn(...k)}else if('+='.includes(e.key))zoom(.88);else if(e.key==='-')zoom(1.14)};
  function pick(e){const b=cv.getBoundingClientRect(),mx=e.clientX-b.left,my=e.clientY-b.top,mt=new T.Matrix4();let best=null,bd=18;
    shown.forEach((o,i)=>{heads.getMatrixAt(i,mt);o3.setFromMatrixPosition(mt).project(cam);const d=Math.hypot((o3.x+1)/2*b.width-mx,(1-o3.y)/2*b.height-my);if(d<bd){bd=d;best=o}});st.sel=best?best.r.id:null;update()}
  const re=()=>{drawGrid();draw()};new MutationObserver(re).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',re);
  drawGrid();return{draw,reset(){view={...HOME};ask()}}
}
$('stages').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.stage=st.stage===b.dataset.s?'':b.dataset.s;st.n=40;update();document.querySelector(`[data-s=${b.dataset.s}]`).focus()};
$('dept').onchange=e=>{st.dept=e.target.value;st.n=40;update()};$('q').oninput=e=>{st.q=e.target.value.trim();st.n=40;update()};
$('day').oninput=e=>{stop();st.day=+e.target.value;update()};
$('list').onclick=e=>{const b=e.target.closest('button');if(b){st.sel=b.dataset.id;update();$('stair').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'})}};
$('more').onclick=()=>{st.n+=40;update()};$('reset').onclick=()=>scene3?.reset();
function stop(){clearInterval(timer);timer=0;$('play').textContent='Play'}
$('play').onclick=()=>{if(timer)return stop();if(!meta)return;const end=num(meta.to);if(st.day>=end)st.day=num(meta.from);$('play').textContent='Pause';timer=setInterval(()=>{st.day=Math.min(end,st.day+7);$('day').value=st.day;update();if(st.day>=end)stop()},110)};
hot?.ready?hot.ready(start):start(hot?.data);
