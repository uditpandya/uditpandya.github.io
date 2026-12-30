// The map: real borders cut into slabs on a sphere. A slab's height follows the square root of the number of laws in force there,
// its light grows with the same number, and amber or violet mean nothing is in force yet. A gold beam stands where a date lands within 90 days.
// Shapes: [name, isState, polygons], hundredths of a degree, delta coded.
import * as T from '../patient-simulator/vendor/three.min.js';
const EU = new Set('Austria,Belgium,Bulgaria,Croatia,Cyprus,Czechia,Denmark,Estonia,Finland,France,Germany,Greece,Hungary,Ireland,Italy,Latvia,Lithuania,Luxembourg,Malta,Netherlands,Poland,Portugal,Romania,Slovakia,Slovenia,Spain,Sweden'.split(','));
// Where to point the camera and hang the label. The rest use the middle of their largest shape.
const SPOT = { 'European Union': [10, 50], 'New York City': [-74, 40.7], Quebec: [-72, 50], Singapore: [103.8, 1.35], 'Council of Europe': [7.75, 48.6], 'US federal': [-98, 39], Canada: [-106, 57] };
const HOST = { 'New York City': 'New York', 'Council of Europe': 'European Union', Quebec: 'Canada' };
export const VIEWS = { World: [-62, 34, 4.3], 'United States': [-97, 38.5, 2.25], Europe: [12, 50, 2.3], Asia: [108, 27, 2.9] };
const R = Math.PI / 180, at = (lon, lat, r = 1) => new T.Vector3(Math.cos(lat * R) * Math.sin(lon * R) * r, Math.sin(lat * R) * r, Math.cos(lat * R) * Math.cos(lon * R) * r);

// Fill a polygon, then split every long edge so flat triangles follow the curve. An edge splits by its own length alone, so neighbours always match.
function solid(polys, step) {
  const pos = [], nor = [], line = [], v = new T.Vector3(), w = new T.Vector3(), long = (a, b) => Math.hypot((a[0] - b[0]) * Math.cos((a[1] + b[1]) / 2 * R), a[1] - b[1]) > step, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const dense = r => r.flatMap((a, i) => { const go = (p, q) => long(p, q) ? [...go(p, mid(p, q)), ...go(mid(p, q), q)] : [p]; return go(a, r[(i + 1) % r.length]); });
  const face = (a, b, c) => { const p = [a, b, c].map(q => at(...q)); if (v.subVectors(p[1], p[0]).cross(w.subVectors(p[2], p[0])).dot(p[0]) < 0) p.reverse(); p.forEach(q => { pos.push(q.x, q.y, q.z); nor.push(q.x, q.y, q.z); }); };
  const cut = (a, b, c) => { const x = long(a, b), y = long(b, c), z = long(c, a); if (!x && !y && !z) return face(a, b, c); if (!x && (y || z)) return y ? cut(b, c, a) : cut(c, a, b);
    const m = mid(a, b); if (y && z) { const n = mid(b, c), o = mid(c, a); cut(a, m, o); cut(m, b, n); cut(o, n, c); cut(m, n, o); } else if (y) { const n = mid(b, c); cut(m, b, n); cut(a, m, n); cut(a, n, c); } else if (z) { const o = mid(c, a); cut(a, m, o); cut(m, b, c); cut(m, c, o); } else { cut(a, m, c); cut(m, b, c); } };
  for (const poly of polys) {
    const rings = poly.map(dense), pts = rings.flat(), V = rings.map(r => r.map(c => new T.Vector2(c[0], c[1])));
    for (const t of T.ShapeUtils.triangulateShape(V[0], V.slice(1))) cut(...t.map(i => pts[i]));
    // Walls run far below sea level, so scaling the slab up never shows a gap under it.
    for (const r of rings) r.forEach((a, i) => { const b = r[(i + 1) % r.length], p = at(...a), q = at(...b), n = v.subVectors(q, p).cross(p).normalize().clone(), lo = .72;
      for (const [k, s] of [[p, 1], [q, 1], [p, lo], [q, 1], [q, lo], [p, lo]]) { pos.push(k.x * s, k.y * s, k.z * s); nor.push(n.x, n.y, n.z); } line.push(p.x, p.y, p.z, q.x, q.y, q.z); });
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  const l = new T.BufferGeometry(); l.setAttribute('position', new T.Float32BufferAttribute(line, 3)); return [g, l];
}

export async function globe({ box, css, names, pick, tip, keep = () => [] }) {
  const raw = await (await fetch(new URL('shapes.json', import.meta.url))).json(), known = new Set(names), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true }), sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .05, 60), world = new T.Group(); ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.12; box.prepend(ren.domElement); sc.add(world);
  const amb = new T.HemisphereLight('#A9C4FF', '#1A2340', 1.25), sun = new T.DirectionalLight('#FFF3E0', 2.9), rim = new T.DirectionalLight('#4C8DFF', 1.5); sc.add(amb, sun, sun.target, rim, rim.target);
  const U = { sun: { value: new T.Vector3(1, 1, 1) }, eye: { value: new T.Vector3() } }, vs = 'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
  // The sea: dark water with a soft sun on it, depth toward the edge, and a fine grid every 15 degrees.
  const sea = new T.Mesh(new T.SphereGeometry(.997, 128, 96), new T.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: `varying vec3 p;uniform vec3 sun,eye;float h(vec3 q){return fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5);}float n(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 N=normalize(p),V=normalize(eye-p),L=normalize(sun);float m=n(N*5.)*.6+n(N*13.)*.3+n(N*40.)*.1,d=dot(N,L)*.5+.5;vec3 c=mix(vec3(.010,.020,.045),vec3(.030,.075,.150),d*(.55+.6*m));float f=pow(1.-max(dot(N,V),0.),3.);c+=vec3(.05,.17,.42)*f*(.35+d);vec3 B=normalize(N+(vec3(n(N*160.),n(N*160.+9.),n(N*160.+18.))-.5)*.016);c+=vec3(1.,.86,.66)*pow(max(dot(reflect(-L,B),V),0.),40.)*.05;
float la=asin(N.y)*3.81972,lo=atan(N.x,N.z)*3.81972;vec2 g=vec2(abs(fract(la-.5)-.5)/fwidth(la),abs(fract(lo-.5)-.5)/max(fwidth(lo),1e-4));c+=vec3(.20,.42,.80)*.085*(1.-smoothstep(0.,1.3,min(g.x,g.y)))*(1.-f);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); world.add(sea);
  // The air, seen edge on, and the stars.
  const air = new T.Mesh(new T.SphereGeometry(1.24, 96, 64), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: vs, fragmentShader: 'varying vec3 p;uniform vec3 sun,eye;void main(){vec3 d=normalize(p-eye);float t=-dot(eye,d);vec3 c=eye+d*t;float r=length(c);float a=exp(-max(r-1.,0.)*17.)*smoothstep(1.24,1.02,r);float l=.30+.85*smoothstep(-.7,.9,dot(normalize(c),normalize(sun)));gl_FragColor=vec4(vec3(.16,.42,1.)*a*l*.95,1.);}' })); sc.add(air);
  { const n = 1500, a = new Float32Array(n * 3), c = new Float32Array(n * 3); let k = 7; const r = () => (k = k * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const z = r() * 2 - 1, t = r() * 6.2832, q = Math.sqrt(1 - z * z), b = .18 + .8 * r() ** 5; a.set([q * Math.cos(t) * 30, z * 30, q * Math.sin(t) * 30], i * 3); c.set([b * (.8 + .2 * r()), b * .9, b], i * 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); sc.add(new T.Points(g, new T.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }))); }
  // A slab: satin top, a lit rim, and walls that fall away into the dark.
  const slab = o => { const m = new T.MeshStandardMaterial({ side: 2, roughness: .5, metalness: .12, ...o }); m.onBeforeCompile = z => { z.vertexShader = z.vertexShader.replace('#include <common>', '#include <common>\nvarying float vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=length(position);'); z.fragmentShader = z.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vR;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat down=smoothstep(.985,.90,vR);diffuseColor.rgb*=1.-.72*down;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=1.-.9*down;'); }; m.customProgramCacheKey = () => 'slab'; return m; };
  const places = new Map(), idle = [], centre = p => { const r = p.reduce((a, b) => b[0].length > a[0].length ? b : a)[0], x = r.map(c => c[0]), y = r.map(c => c[1]); return [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2]; };
  for (const [name, state, polys] of raw) {
    if (name === 'Puerto Rico' && !state) continue; // drawn once, with the states
    const p = polys.map(q => q.map(r => { let x = 0, y = 0; const o = []; for (let i = 0; i < r.length; i += 2) o.push([(x += r[i]) / 100, (y += r[i + 1]) / 100]); return o; }));
    // Russia and Fiji cross the date line: carry on past 180 degrees instead of drawing back around the world. Antarctica closes at the pole and is left alone.
    if (name !== 'Antarctica') for (const r of p.flat()) for (let i = 1; i < r.length; i++) { const d = r[i][0] - r[i - 1][0]; if (Math.abs(d) > 180) r[i][0] -= 360 * Math.sign(d); }
    const key = state ? name : name === 'Georgia' ? 'Georgia (country)' : EU.has(name) ? 'European Union' : name, [g, l] = solid(p, state ? 4 : 6);
    const m = new T.Mesh(g, slab()), e = new T.LineSegments(l, new T.LineBasicMaterial({ transparent: true })); m.add(e); e.scale.setScalar(1.0008); m.userData = { key, name, state }; world.add(m);
    if (known.has(key) || state) { if (!places.has(key)) places.set(key, { key, state, parts: [], h: 0, to: 0, spot: SPOT[key] || centre(p) }); places.get(key).parts.push(m); } else idle.push(m);
  }
  // Places with no shape of their own on this map stand on a pin.
  for (const n of names) if (!places.has(n) && SPOT[n] && n !== 'US federal') { const g = new T.CylinderGeometry(.0045, .0045, .06, 10).translate(0, .03, 0), m = new T.Mesh(g, new T.MeshStandardMaterial({ roughness: .4 })), b = new T.Mesh(new T.SphereGeometry(.013, 16, 12).translate(0, .06, 0), m.material); m.add(b); m.position.copy(at(...SPOT[n])); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), at(...SPOT[n])); m.userData = b.userData = { key: n, name: n, pin: 1 }; world.add(m); places.set(n, { key: n, pin: 1, parts: [m], h: 0, to: 0, spot: SPOT[n] }); }
  const labels = [...places.values()].map(p => { const e = document.createElement('span'); e.textContent = p.key; e.hidden = true; box.append(e); p.el = e; return p; });
  const fade = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new T.CanvasTexture(c); })(), beamG = new T.CylinderGeometry(.0022, .0042, 1, 10, 1, true).translate(0, .5, 0), haloG = new T.CylinderGeometry(.006, .014, 1, 14, 1, true).translate(0, .5, 0), ringG = new T.RingGeometry(.9, 1, 72).rotateX(-Math.PI / 2), up = new T.Vector3(0, 1, 0);
  const glow = (c, o) => new T.MeshBasicMaterial({ color: c, map: fade, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, side: 2, toneMapped: false });
  for (const p of places.values()) { const b = new T.Group(); b.add(new T.Mesh(haloG, glow('#FF9D1E', .45)), new T.Mesh(beamG, glow('#FFB93E', 1))); b.children.forEach(m => { m.material.blending = T.NormalBlending; }); b.quaternion.setFromUnitVectors(up, at(...p.spot)); b.visible = false; world.add(b); p.beam = b; p.bh = 0; p.bt = 0; p.glow = 0; }
  const rings = Array.from({ length: 14 }, () => { const m = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: '#9FE6FF', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: 2, toneMapped: false })); m.visible = false; m.t = 9; world.add(m); return m; }); let nr = 0;
  const burst = p => { p.glow = 1; if (still) return; const m = rings[nr++ % rings.length]; m.t = 0; m.p = p; m.visible = true; m.quaternion.setFromUnitVectors(up, at(...p.spot)); };
  let off = null, spin = 0, rise = 2.6, t0 = null, drag = null, C = {}, now = still ? [...VIEWS.World] : [VIEWS.World[0] + 70, 12, 5.4], goal = null, hover = null, chosen = '', raf = 0, last = 0, W = 1, H = 1; const v = new T.Vector3();
  const fit = d => { const a = W / H; return a < 1.15 ? 1 + (d - 1) * Math.min(1.75, 1.15 / a * (d > 4 ? .98 : .92)) : d; };
  function paint() {
    C = Object.fromEntries(['live', 'adopted', 'proposed'].map(k => [k, new T.Color(css('--s-' + k))])); C.none = new T.Color(css('--land')); C.edge = new T.Color(css('--edge')); C.gold = new T.Color('#fff'); C.ramp = ['--r0', '--r1', '--r2', '--r3'].map(k => new T.Color(css(k)));
    idle.forEach(m => { m.material.color.copy(C.none); m.children[0].material.color.copy(C.edge); m.children[0].material.opacity = .5; m.scale.setScalar(1.002); }); shade(); ask();
  }
  const tint = new T.Color(), ramp = t => { const x = Math.max(0, Math.min(.9999, t)) * 3, i = x | 0; return tint.copy(C.ramp[i]).lerp(C.ramp[i + 1], x - i); };
  function shade() {
    for (const p of places.values()) for (const m of p.parts) { const on = p.key === chosen || mine.has(p.key) || (chosen === 'US federal' || chosen === '*us') && p.state, c = p.stage === 'live' ? ramp(p.share) : C[p.stage] || C.none, lit = (p.stage === 'live' ? .07 + .16 * p.share : p.stage ? .22 : 0) + (p === hover ? .22 : 0) + (on ? .10 : 0) + (mine.has(p.key) ? .16 : 0) + p.glow * .55; m.material.color.copy(c); m.material.emissive.copy(p.glow > .02 ? new T.Color('#8FE4FF').lerp(c, 1 - p.glow) : c); m.material.emissiveIntensity = lit; if (!p.pin) { m.children[0].material.color.copy(on || p === hover ? C.gold : C.edge); m.children[0].material.opacity = on ? 1 : p === hover ? .85 : .42; } }
  }
  // data: place name -> { n: laws in force, stage, total }
  let first = true;
  let mine = new Set(); function draw(data, place, set) { const nw = [...(set || [])].reverse().find(k => !mine.has(k) && k !== 'US federal' && places.has(k)); mine = new Set(set || []); if (nw) { first = false; fly([...places.get(nw).spot, 2.9]); }
    const top = Math.max(24, ...Object.entries(data).filter(([k]) => k !== 'US federal').map(([, d]) => d.n));
    for (const p of places.values()) { const d = data[p.key], was = p.live || 0; p.live = d?.n || 0; if (first === false && p.live > was) burst(p); p.near = d?.near || 0; p.bt = p.near ? .07 + .045 * Math.sqrt(p.near) : 0; p.stage = d?.stage; p.share = d ? Math.sqrt(d.n / top) : 0; p.total = d?.total || 0; p.to = p.pin ? 0 : d ? .010 + .135 * Math.sqrt(d.n / top) : .003; p.el.innerHTML = d ? `${p.key} <b>${d.n || d.total}</b>` : ''; p.parts.forEach(m => { if (p.pin) m.visible = !!d; }); }
    if (place !== chosen) { chosen = place; const p = places.get(place); if (place === 'US federal' || place === '*us') fly(VIEWS['United States']); else if (p) fly([...p.spot, p.state || p.pin ? 1.95 : p.key === 'European Union' ? 2.4 : 2.7]); }
    if (first) { first = false; if (!chosen && !goal) fly(VIEWS.World); } shade(); ask();
  }
  function fly(to) { const t = [...to]; t[0] = now[0] + ((t[0] - now[0] + 540) % 360 - 180); goal = t; if (still) { now = t; goal = null; } ask(); }
  function frame(t) {
    raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016), k = 1 - Math.exp(-dt * (rise > 0 ? 2.1 : 5)); last = t; let busy = false; t0 ??= t; rise = Math.max(0, 2.6 - (t - t0) / 1000); if (rise) busy = true; if (spin && !drag && !goal) { now[0] = (now[0] + spin * dt + 540) % 360 - 180; busy = true; }
    if (goal) { now = now.map((x, i) => x + (goal[i] - x) * k); if (now.every((x, i) => Math.abs(x - goal[i]) < .01)) { now = goal; goal = null; } else busy = true; }
    for (const p of places.values()) { if (!p.pin && Math.abs(p.to - p.h) > 2e-4) { p.h = still ? p.to : p.h + (p.to - p.h) * k * 1.4; busy = true; } else if (!p.pin) p.h = p.to; if (!p.pin) p.parts.forEach(m => m.scale.setScalar(1 + p.h)); }
    for (const p of places.values()) if (p.pin) { p.h = places.get(HOST[p.key])?.h || 0; p.parts[0].position.copy(at(...p.spot, 1 + p.h)); }
    let glowing = false; for (const p of places.values()) { if (p.glow > 0) { p.glow = p.glow < .02 ? 0 : p.glow * Math.exp(-dt * 1.5); glowing = true; } p.bh += (p.bt - p.bh) * (still ? 1 : k); if (Math.abs(p.bt - p.bh) > 1e-3) busy = true; p.beam.visible = p.bh > .004; if (p.beam.visible) { p.beam.position.copy(at(...p.spot, 1 + p.h)); p.beam.scale.set(1, p.bh, 1); } }
    if (glowing) { shade(); busy = true; } for (const m of rings) if (m.visible) { m.t += dt / 1.5; if (m.t >= 1) m.visible = false; else { const q = .015 + .11 * (1 - (1 - m.t) ** 3); m.scale.setScalar(q); m.position.copy(at(...m.p.spot, 1.004 + m.p.h)); m.material.opacity = .85 * (1 - m.t) ** 1.6; busy = true; } }
    const open = chosen && chosen !== '*us', want = open ? (W > 900 ? [60, 0] : W > 640 ? [190, 0] : [0, H * .26]) : W > 900 ? [-W * .06, H * .035] : [0, -H * .02], d = fit(now[2]); off = off ? off.map((x, i) => x + (want[i] - x) * (still ? 1 : k)) : want; if (Math.abs(off[0] - want[0]) + Math.abs(off[1] - want[1]) > .5) busy = true; const side = off;
    cam.aspect = W / H; if (side[0] || side[1]) cam.setViewOffset(W, H, side[0], side[1], W, H); else cam.clearViewOffset(); cam.position.copy(at(now[0], now[1], d));
    // Lean the camera when close, so heights read as heights.
    const lean = Math.max(0, Math.min(1, (3.4 - now[2]) / 1.3)); if (lean) { cam.position.copy(at(now[0], now[1] - 20 * lean * (d - 1), d)); cam.lookAt(at(now[0], now[1], Math.min(1, lean * 1.4))); } else cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); sun.position.copy(at(now[0] - 48, now[1] + 34, 5)); rim.position.copy(at(now[0] + 95, now[1] - 25, 5)); U.sun.value.copy(sun.position); U.eye.value.copy(cam.position); ren.render(sc, cam);
    const used = [], dead = keep(), q = new T.Vector3(); for (const p of labels.sort((a, b) => (b.key === chosen) - (a.key === chosen) || mine.has(b.key) - mine.has(a.key) || (b === hover) - (a === hover) || b.total - a.total)) {
      const s = at(...p.spot, 1 + p.h + (p.pin ? .08 : .006)); q.copy(cam.position).sub(s).normalize(); let hide = !p.total || rise > 1.2 || q.dot(v.copy(s).normalize()) < .12, x, y, w; if (!hide) { p.el.hidden = false; v.copy(s).project(cam); w = p.el.offsetWidth; x = (v.x + 1) / 2 * W - w / 2; y = (1 - v.y) / 2 * H - 11; hide = x < 4 || x + w > W - 4 || y < 4 || y > H - 26 || dead.some(u => x < u[2] && x + w > u[0] && y < u[3] && y + 22 > u[1]) || used.some(u => x < u[0] + u[2] + 5 && x + w + 5 > u[0] && Math.abs(y - u[1]) < 21); }
      p.el.hidden = hide; if (!hide) { used.push([x, y, w]); p.el.style.transform = `translate(${x}px,${y}px)`; } }
    if (busy) ask();
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new ResizeObserver(() => { W = box.clientWidth || 1; H = box.clientHeight || 1; if (W > 1) { ren.setSize(W, H); ask(); } }).observe(box);
  const el = ren.domElement, ray = new T.Raycaster(), solidParts = () => [sea, ...[...places.values()].flatMap(p => p.parts)], hit = e => { const b = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / W * 2 - 1, 1 - (e.clientY - b.top) / H * 2), cam); const h = ray.intersectObjects(solidParts(), true).find(x => !x.object.isLine); return h && h.object !== sea ? places.get(h.object.userData.key) : null; };
  el.tabIndex = 0; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Globe of laws by place. Arrow keys turn it, plus and minus zoom. The place menu above picks the same places, and everything is listed below.');
  const turn = (x, y) => { goal = null; now[0] += x; now[1] = Math.max(-60, Math.min(78, now[1] + y)); ask(); }, zoom = f => { const z = Math.max(1.5, Math.min(5.5, (goal || now)[2] * f)); if (goal) goal[2] = z; else goal = [now[0], now[1], z]; ask(); };
  const show = (p, e) => { if (p !== hover) { hover = p; shade(); ask(); } el.style.cursor = p ? 'pointer' : ''; tip(p?.key, e); };
  el.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, m: 0, t: e.pointerType }; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => { if (!drag) return show(hit(e), e); const x = e.clientX - drag.x, y = e.clientY - drag.y, k = .11 * (now[2] - .9); drag.m += Math.abs(x) + Math.abs(y); if (drag.m > 6) { tip(null); turn(-x * k, drag.t === 'touch' ? 0 : y * k); } drag.x = e.clientX; drag.y = e.clientY; };
  el.onpointerup = e => { const tap = drag && drag.m < 8; drag = null; if (tap) { const p = hit(e); tip(null); pick(p ? p.key : ''); } }; el.onpointercancel = () => drag = null; el.onpointerleave = () => show(null);
  el.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoom(Math.exp(e.deltaY * .003)); } }, { passive: false });
  el.onkeydown = e => { const k = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (k) { e.preventDefault(); turn(...k); } else if (e.key === '+' || e.key === '=') zoom(.85); else if (e.key === '-') zoom(1.18); };
  paint(); return { spin(v) { spin = still ? 0 : v; if (v) ask(); }, state: k => !!places.get(k)?.state, draw, fly, zoom, paint, spots: () => Object.fromEntries(labels.filter(p => !p.el.hidden).map(p => [p.key, p.el.style.transform])) };
}
