/* The way in: a globe, a line of years and a list, all drawn from the same catalogue (walks.json, written into the page by tools/build_walks.py). Nothing here knows how many walks there are. */
import * as T from 'three';
const W = JSON.parse(document.getElementById('data').textContent), $ = s => document.querySelector(s), room = $('#room'), cv = $('#globe'), pins = $('#pins'), now = $('#now'), line = $('#line'), list = $('#walks');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), R = Math.PI / 180;
const years = w => w.from === w.to ? `${w.from}` : `${w.from} to ${w.to}`, where = w => [w.place, w.country].filter(Boolean).join(', '), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
let cur = Math.max(0, W.findIndex(w => '#' + w.slug === location.hash)), G = null;

/* the list: by year or by country, and a box to search once there are enough to lose one in */
const items = [...list.children], sort = $('#sort'), look = $('#look'), lands = [...new Set(W.map(w => w.country))].sort((a, b) => a.localeCompare(b)); let by = 'time';
sort.hidden = lands.length === W.length; look.hidden = W.length < 9;
const lay = () => { const q = look.querySelector('input').value.trim().toLowerCase(), hit = items.filter(li => li.textContent.toLowerCase().includes(q)); list.textContent = ''; items.forEach(li => delete li.dataset.grp);
  if (by === 'time') list.append(...hit); else lands.forEach(c => { const g = hit.filter(li => li.dataset.country === c); g.forEach((li, i) => { li.dataset.grp = i ? '' : c; }); list.append(...g); }); $('#none').hidden = !!hit.length; };
sort.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; by = b.dataset.by; sort.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); lay(); }); look.addEventListener('input', lay);

/* the line of years: walks that share years go in separate rows, and the rows get thinner as more are needed */
const dots = W.map((w, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.setAttribute('aria-label', `${years(w)}, ${where(w)}: ${w.title}`); return b; }), tip = document.createElement('b');
const lo = Math.floor(W[0].from / 10) * 10, hi = Math.ceil((Math.max(...W.map(w => w.to)) + 1) / 10) * 10;
function axis() {
  const w = line.clientWidth, room = line.clientHeight - 30 - 26, X = y => (y - lo) / (hi - lo) * w, step = [10, 20, 50, 100].find(s => (hi - lo) / s * 62 < w) || 200, rows = [], at = [], least = clamp(w / W.length * 1.6, 10, 24);
  W.forEach((d, i) => { const a = X(d.from), b = Math.max(X(d.to + 1), a + least); let r = rows.findIndex(e => e + 4 <= a); if (r < 0) { r = rows.length; rows.push(0); } rows[r] = b; at[i] = [a, b - a, r]; });
  const h = Math.min(24, room / rows.length); line.innerHTML = '<div class="ax"></div>'; for (let y = lo; y <= hi; y += step) { const s = document.createElement('span'); s.className = 'yr' + (y === hi ? ' z' : ''); s.style.left = X(y) + 'px'; s.textContent = y; line.append(s); }
  dots.forEach((b, i) => { const [x, l, r] = at[i]; b.style.cssText = `left:${x}px;width:${l}px;height:${h}px;bottom:${36 + r * h}px;--h:${Math.max(3, Math.min(10, h * .55))}px`; line.append(b); }); line.append(tip); tipAt(null);
}
const tipAt = i => { if (i == null) return tip.classList.remove('in'); const b = dots[i]; tip.textContent = `${years(W[i])}, ${W[i].place || W[i].country}`; const half = tip.offsetWidth / 2; tip.style.left = clamp(b.offsetLeft + b.offsetWidth / 2, half, line.clientWidth - half) + 'px'; tip.style.bottom = parseFloat(b.style.bottom) + b.offsetHeight + 6 + 'px'; tip.classList.add('in'); };
line.addEventListener('pointerover', e => { const b = e.target.closest('button'); tipAt(b ? +b.dataset.i : null); }); line.addEventListener('pointerleave', () => tipAt(null)); line.addEventListener('focusin', e => tipAt(+e.target.dataset.i)); line.addEventListener('focusout', () => tipAt(null)); line.addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(+b.dataset.i); });

function choose(i, first) {
  const was = cur; cur = (i + W.length) % W.length; const w = W[cur]; dots.forEach((b, k) => k === cur ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  now.innerHTML = `<p class="k">${esc(where(w))}, ${years(w)}</p><h2>${esc(w.title)}</h2><p>${esc(w.line)}</p><p class="d">${esc(w.do)}</p><div class="go"><a href="${w.slug}/">Step inside</a><button type="button" data-d="-1" aria-label="The walk before this one">←</button><button type="button" data-d="1" aria-label="The walk after this one">→</button></div>`;
  if (!first) history.replaceState(null, '', '#' + w.slug); G?.go(was, cur, first);
}
now.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset.d; choose(cur + +d); now.querySelector(`[data-d="${d}"]`).focus({ preventScroll: true }); });
addEventListener('hashchange', () => { const i = W.findIndex(w => '#' + w.slug === location.hash); if (i >= 0 && i !== cur) choose(i); });

try { G = globe(); } catch (e) { console.warn(e); room.classList.add('plain'); }
choose(cur, true); axis(); new ResizeObserver(() => { axis(); G?.size(); }).observe(room); window.__atlas = { W, choose, G, get cur() { return cur; } };

function globe() {
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setClearColor(0, 0);
  const S = new T.Scene(), C = new T.PerspectiveCamera(30, 1, .1, 60), on = (lat, lon, d = 1) => new T.Vector3(Math.cos(lat * R) * Math.sin(lon * R) * d, Math.sin(lat * R) * d, Math.cos(lat * R) * Math.cos(lon * R) * d);
  const map = new T.TextureLoader().load('/projects/solar-flare-tracker/img/earth.webp', () => { want = 1; }); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; map.wrapS = T.RepeatWrapping; const U = { map: { value: map }, eye: { value: new T.Vector3() }, sun: { value: new T.Vector3() } };
  /* old paper and dark water, with the relief of the real map; the light always comes over your left shoulder */
  const ball = new T.SphereGeometry(1, 128, 80); ball.rotateY(-Math.PI / 2);
  S.add(new T.Mesh(ball, new T.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 u;varying vec3 n;void main(){u=uv;n=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D map;uniform vec3 eye,sun;varying vec2 u;varying vec3 n;
    float lum(vec2 p){vec3 c=texture2D(map,p).rgb;return dot(c,vec3(.35,.5,.15));}
    void main(){vec3 N=normalize(n),V=normalize(eye-N);vec3 t=texture2D(map,u).rgb;float sea=smoothstep(.0,.045,t.b-t.r*1.02);float ice=smoothstep(.55,.8,min(t.r,t.b));
      float g=2./4096.;float hx=lum(u+vec2(g,0.))-lum(u-vec2(g,0.)),hy=lum(u+vec2(0.,g*2.))-lum(u-vec2(0.,g*2.));vec3 E=normalize(vec3(N.z,0.,-N.x)+1e-5),Q=cross(N,E);vec3 M=normalize(N-(E*hx+Q*hy)*2.6*(1.-sea));
      float l=pow(clamp(lum(u)*2.2,0.,1.),.62);vec3 land=mix(vec3(.17,.105,.05),vec3(.80,.62,.40),l);land=mix(land,vec3(.86,.78,.66),ice*.8);
      vec3 water=mix(vec3(.022,.026,.030),vec3(.055,.060,.062),clamp(lum(u)*6.,0.,1.));vec3 c=mix(land,water,sea);
      float ll=dot(M,sun),d=smoothstep(-.35,1.,ll);c*=.16+1.35*d*d;float s=pow(max(dot(reflect(-sun,N),V),0.),9.);c+=vec3(1.,.78,.5)*s*.05*sea;
      vec2 k=vec2(u.x*24.,u.y*12.);vec2 w=fwidth(k);vec2 q=abs(fract(k+.5)-.5)/w;c+=vec3(.75,.6,.4)*(1.-smoothstep(0.,1.1,min(q.x,q.y)))*.055;
      float f=pow(1.-max(dot(N,V),0.),3.2);c+=vec3(.95,.60,.28)*f*(.18+.62*d);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}` })));
  S.add(new T.Mesh(new T.SphereGeometry(1.16, 64, 48), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, vertexShader: 'varying vec3 n,p;void main(){n=normalize(position);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 eye,sun;varying vec3 n,p;void main(){vec3 V=normalize(p-eye);float b=length(cross(eye,V));float a=exp(-max(b-1.,0.)*26.)*smoothstep(1.16,1.04,b);float d=smoothstep(-.7,.9,dot(normalize(eye+V*sqrt(max(dot(eye,eye)-b*b,0.))),sun));gl_FragColor=vec4(vec3(1.,.62,.30)*a*(.10+.55*d),0.);\n#include <colorspace_fragment>\n}' })));
  /* a stem for each walk, and the path from the last one you chose */
  const P = W.map(w => on(w.lat, w.lon)), stem = new T.BufferGeometry().setFromPoints(P.flatMap(p => [p.clone().multiplyScalar(1.001), p.clone().multiplyScalar(1.13)])); S.add(new T.LineSegments(stem, new T.LineBasicMaterial({ color: '#F1D9A8', transparent: true, opacity: .85 })));
  const foot = new T.InstancedMesh(new T.CircleGeometry(.0105, 20), new T.MeshBasicMaterial({ color: '#E9B65A' }), W.length), o = new T.Object3D(); P.forEach((p, i) => { o.position.copy(p).multiplyScalar(1.003); o.lookAt(p.clone().multiplyScalar(3)); o.updateMatrix(); foot.setMatrixAt(i, o.matrix); }); S.add(foot);
  let path = null; const trail = (a, b) => { if (path) { S.remove(path); path.geometry.dispose(); } path = null; const an = P[a].angleTo(P[b]); if (an < .02 || an > 3.1) return; const pts = []; for (let i = 0; i <= 48; i++) { const t = i / 48; pts.push(P[a].clone().multiplyScalar(Math.sin((1 - t) * an)).addScaledVector(P[b], Math.sin(t * an)).divideScalar(Math.sin(an)).multiplyScalar(1.004 + Math.sin(t * Math.PI) * an * .09)); } path = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 96, .0032, 6), new T.MeshBasicMaterial({ color: '#E9B65A', transparent: true, opacity: .8 })); path.n = path.geometry.index.count; path.geometry.setDrawRange(0, 0); S.add(path); };
  /* the photographs are buttons, so they can be tabbed to, and stay sharp */
  const B = W.map((w, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.tabIndex = -1; b.innerHTML = `<span><img src="${w.slug}/next.webp" alt="" draggable="false"></span><i></i>`; pins.append(b); return b; });
  let vw = 1, vh = 1, tall = false, want = 1; const cam = { y: 0, p: 0, d: 5 }, fly = { on: false, t: 0 }; let vy = 0, vp = 0, drag = null, off = [0, 0];
  const home = i => ({ y: W[i].lon * R, p: clamp(W[i].lat * R * .72, -.75, .75) });
  const size = () => { vw = cv.clientWidth || 1; vh = cv.clientHeight || 1; tall = vw < 800 || vw < vh; r.setSize(vw, vh, false); C.aspect = vw / vh; off = tall ? [0, vh * .185] : [-vw * .17, vh * .035]; C.setViewOffset(vw, vh, off[0], off[1], vw, vh); const need = tall ? Math.min(vw * .86, vh * .5) : Math.min(vw * .56, vh * .86); cam.d = 1 / Math.sin(Math.atan(need / vh * Math.tan(15 * R))); want = 1; }; size();
  const go = (a, b, first) => { const h = home(b); vy = vp = 0; if (first || still) { Object.assign(cam, h); fly.on = false; } else { Object.assign(fly, { on: true, t: 0, y0: cam.y, p0: cam.p, y1: cam.y + wrap(h.y - cam.y), p1: h.p }); fly.len = 900 + Math.abs(fly.y1 - fly.y0) * 520; if (a !== b) trail(a, b); } if (path && (first || still)) { S.remove(path); path = null; } want = 1; };
  const v = new T.Vector3(), eye = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  function draw() {
    eye.set(Math.cos(cam.p) * Math.sin(cam.y), Math.sin(cam.p), Math.cos(cam.p) * Math.cos(cam.y)); U.sun.value.copy(eye).addScaledVector(v.crossVectors(up, eye).normalize(), -.95).addScaledVector(up, .75).normalize(); C.position.copy(eye).multiplyScalar(cam.d); U.eye.value.copy(C.position); C.lookAt(0, 0, 0); C.updateMatrixWorld(); r.render(S, C);
    /* photographs that would cover each other are kept as one pile, with the number underneath. The chosen one is always on top. */
    const cw = tall ? 104 : 148, ch = cw / 1.55 + 10, put = [], order = W.map((_, i) => i).sort((a, b) => (b === cur) - (a === cur) || a - b);
    order.forEach(i => { const b = B[i], face = P[i].dot(eye), lim = 1 / cam.d, k = i === cur ? 1 : .74; v.copy(P[i]).multiplyScalar(1.13).project(C); const x = clamp((v.x + 1) / 2 * vw, cw * k / 2 + 6, vw - cw * k / 2 - 14), y = Math.max((1 - v.y) / 2 * vh, ch * k + (tall ? 58 : 14)), a = clamp((face - lim - .02) / .14); b.pile = [i]; b.x = x; b.y = y;
      const on = put.find(q => Math.abs(q.x - x) < (q.w + cw * k) * .43 && Math.abs(q.y - y) < (q.h + ch * k) * .43); const show = a > .01 && !on; if (on && a > .4) on.b.pile.push(i); if (show && a > .3) put.push({ b, x, y, w: cw * k, h: ch * k });
      b.style.visibility = show ? 'visible' : 'hidden'; if (show) { b.style.opacity = a.toFixed(2); b.style.zIndex = i === cur ? 999 : Math.round(face * 100) + 100; b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateY(-100%) scale(${(k * (.8 + .2 * a)).toFixed(3)})`; b.style.pointerEvents = a > .5 ? 'auto' : 'none'; } b.tabIndex = show && a > .5 ? 0 : -1; });
    B.forEach((b, i) => { const n = b.pile.length, s = n > 1 ? `+${n - 1}` : ''; if (b.lastElementChild.textContent !== s) b.lastElementChild.textContent = s; const l = n > 1 ? `${n} walks here: ${b.pile.map(j => W[j].title).join('; ')}. Show the next one` : `${where(W[i])}, ${years(W[i])}: ${W[i].title}`; if (b.l !== l) b.setAttribute('aria-label', b.l = l); i === cur ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'); });
  }
  const step = dt => { if (fly.on) { fly.t = Math.min(1, fly.t + dt / fly.len); const e = fly.t < .5 ? 4 * fly.t ** 3 : 1 - (2 - 2 * fly.t) ** 3 / 2; cam.y = fly.y0 + (fly.y1 - fly.y0) * e; cam.p = fly.p0 + (fly.p1 - fly.p0) * e; path?.geometry.setDrawRange(0, Math.floor(path.n * e / 3) * 3); if (fly.t === 1) fly.on = false; want = 1; } else if (!drag && Math.abs(vy) + Math.abs(vp) > 1e-5) { cam.y += vy * dt; cam.p = clamp(cam.p + vp * dt, -1.2, 1.2); const f = Math.exp(-dt / 320); vy *= f; vp *= f; want = 1; } if (want) { want = 0; draw(); } };
  let seen = true, last = 0; const loop = t => { if (seen && !window.__atlasHold) step(Math.min(50, t - (last || t))); last = t; requestAnimationFrame(loop); }; new IntersectionObserver(e => { seen = e[0].isIntersecting; want = 1; }).observe(room); requestAnimationFrame(loop);
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, e.timeStamp]; vy = vp = 0; fly.on = false; path?.geometry.setDrawRange(0, Infinity); cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const k = 1.15 / (vh * .4), dx = -(e.clientX - drag[0]) * k, dy = (e.pointerType === 'touch' ? .5 : 1) * (e.clientY - drag[1]) * k, dt = Math.max(8, e.timeStamp - drag[2]); cam.y += dx; cam.p = clamp(cam.p + dy, -1.2, 1.2); vy = vy * .6 + dx / dt * .4; vp = vp * .6 + dy / dt * .4; drag = [e.clientX, e.clientY, e.timeStamp]; want = 1; });
  const up_ = () => { drag = null; cv.classList.remove('drag'); if (still) vy = vp = 0; }; cv.addEventListener('pointerup', up_); cv.addEventListener('pointercancel', up_);
  /* a pile hands you its next walk each time; a photograph you have already chosen lets you in */
  pins.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, p = [...b.pile].sort((a, c) => a - c); if (p.length > 1) choose(i === cur ? p[(p.indexOf(i) + 1) % p.length] : i); else if (i === cur) location.href = W[i].slug + '/'; else choose(i); }); cv.addEventListener('webglcontextlost', () => room.classList.add('plain'));
  return { size, go, step, cam, B, get ready() { return !!map.image; }, info: () => r.info.render };
}
