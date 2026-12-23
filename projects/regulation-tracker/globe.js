// The map: real borders cut into slabs on a sphere. A slab's height follows the square root of the number of laws in force there,
// its colour is the furthest stage any of them has reached. Shapes: [name, isState, polygons], hundredths of a degree, delta coded.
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

export async function globe({ box, css, names, pick, tip }) {
  const raw = await (await fetch(new URL('shapes.json', import.meta.url))).json(), known = new Set(names), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true }), sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .05, 20), world = new T.Group(); ren.setPixelRatio(Math.min(devicePixelRatio, 2)); box.prepend(ren.domElement); sc.add(world);
  const amb = new T.AmbientLight(0xffffff, 1.7), sun = new T.DirectionalLight(0xffffff, 1.9); sc.add(amb, sun, sun.target);
  const sea = new T.Mesh(new T.SphereGeometry(.997, 96, 64), new T.MeshLambertMaterial()); world.add(sea);
  const places = new Map(), idle = [], centre = p => { const r = p.reduce((a, b) => b[0].length > a[0].length ? b : a)[0], x = r.map(c => c[0]), y = r.map(c => c[1]); return [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2]; };
  for (const [name, state, polys] of raw) {
    if (name === 'Puerto Rico' && !state) continue; // drawn once, with the states
    const p = polys.map(q => q.map(r => { let x = 0, y = 0; const o = []; for (let i = 0; i < r.length; i += 2) o.push([(x += r[i]) / 100, (y += r[i + 1]) / 100]); return o; }));
    // Russia and Fiji cross the date line: carry on past 180 degrees instead of drawing back around the world. Antarctica closes at the pole and is left alone.
    if (name !== 'Antarctica') for (const r of p.flat()) for (let i = 1; i < r.length; i++) { const d = r[i][0] - r[i - 1][0]; if (Math.abs(d) > 180) r[i][0] -= 360 * Math.sign(d); }
    const key = state ? name : name === 'Georgia' ? 'Georgia (country)' : EU.has(name) ? 'European Union' : name, [g, l] = solid(p, state ? 4 : 6);
    const m = new T.Mesh(g, new T.MeshLambertMaterial({ side: 2 })), e = new T.LineSegments(l, new T.LineBasicMaterial({ transparent: true })); m.add(e); e.scale.setScalar(1.0008); m.userData = { key, name, state }; world.add(m);
    if (known.has(key) || state) { if (!places.has(key)) places.set(key, { key, state, parts: [], h: 0, to: 0, spot: SPOT[key] || centre(p) }); places.get(key).parts.push(m); } else idle.push(m);
  }
  // Places with no shape of their own on this map stand on a pin.
  for (const n of names) if (!places.has(n) && SPOT[n] && n !== 'US federal') { const g = new T.CylinderGeometry(.0045, .0045, .06, 10).translate(0, .03, 0), m = new T.Mesh(g, new T.MeshLambertMaterial()), b = new T.Mesh(new T.SphereGeometry(.013, 16, 12).translate(0, .06, 0), m.material); m.add(b); m.position.copy(at(...SPOT[n])); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), at(...SPOT[n])); m.userData = b.userData = { key: n, name: n, pin: 1 }; world.add(m); places.set(n, { key: n, pin: 1, parts: [m], h: 0, to: 0, spot: SPOT[n] }); }
  const labels = [...places.values()].map(p => { const e = document.createElement('span'); e.textContent = p.key; e.hidden = true; box.append(e); p.el = e; return p; });
  let C = {}, now = [...VIEWS.World], goal = null, hover = null, chosen = '', raf = 0, last = 0, W = 1, H = 1; const v = new T.Vector3();
  const fit = d => { const a = W / H; return a < 1.15 ? 1 + (d - 1) * Math.min(1.75, 1.15 / a * (d > 4 ? .98 : .92)) : d; };
  function paint() {
    C = Object.fromEntries(['live', 'adopted', 'proposed'].map(k => [k, new T.Color(css('--s-' + k))])); C.none = new T.Color(css('--land')); C.edge = new T.Color(css('--edge')); C.gold = new T.Color(css('--fg'));
    sea.material.color.set(css('--sea')); idle.forEach(m => { m.material.color.copy(C.none); m.children[0].material.color.copy(C.edge); m.children[0].material.opacity = .5; m.scale.setScalar(1.002); }); shade(); ask();
  }
  function shade() {
    for (const p of places.values()) for (const m of p.parts) { const on = p.key === chosen || (chosen === 'US federal' || chosen === '*us') && p.state, c = C[p.stage] || C.none; m.material.color.copy(c).lerp(C.none, p.stage === 'live' ? .62 * (1 - Math.min(1, p.share * 1.25)) : 0).lerp(C.gold, p === hover ? .18 : 0); if (!p.pin) { m.children[0].material.color.copy(on ? C.gold : C.edge); m.children[0].material.opacity = on ? 1 : .75; } }
  }
  // data: place name -> { n: laws in force, stage, total }
  function draw(data, place) {
    const top = Math.max(6, ...Object.entries(data).filter(([k]) => k !== 'US federal').map(([, d]) => d.n));
    for (const p of places.values()) { const d = data[p.key]; p.stage = d?.stage; p.share = d ? Math.sqrt(d.n / top) : 0; p.total = d?.total || 0; p.to = p.pin ? 0 : d ? .01 + .085 * Math.sqrt(d.n / top) : .003; p.el.innerHTML = d ? `${p.key} <b>${d.total}</b>` : ''; p.parts.forEach(m => { if (p.pin) m.visible = !!d; }); }
    if (place !== chosen) { chosen = place; const p = places.get(place); if (place === 'US federal' || place === '*us') fly(VIEWS['United States']); else if (p) fly([...p.spot, p.state || p.pin ? 1.95 : p.key === 'European Union' ? 2.4 : 2.7]); }
    shade(); ask();
  }
  function fly(to) { const t = [...to]; t[0] = now[0] + ((t[0] - now[0] + 540) % 360 - 180); goal = t; if (still) { now = t; goal = null; } ask(); }
  function frame(t) {
    raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016), k = 1 - Math.exp(-dt * 5); last = t; let busy = false;
    if (goal) { now = now.map((x, i) => x + (goal[i] - x) * k); if (now.every((x, i) => Math.abs(x - goal[i]) < .01)) { now = goal; goal = null; } else busy = true; }
    for (const p of places.values()) { if (!p.pin && Math.abs(p.to - p.h) > 2e-4) { p.h = still ? p.to : p.h + (p.to - p.h) * k * 1.4; busy = true; } else if (!p.pin) p.h = p.to; if (!p.pin) p.parts.forEach(m => m.scale.setScalar(1 + p.h)); }
    for (const p of places.values()) if (p.pin) { p.h = places.get(HOST[p.key])?.h || 0; p.parts[0].position.copy(at(...p.spot, 1 + p.h)); }
    const d = fit(now[2]), side = chosen && chosen !== '*us' ? (W > 640 ? [190, 0] : [0, H * .3]) : [0, 0];
    cam.aspect = W / H; if (side[0] || side[1]) cam.setViewOffset(W, H, side[0], side[1], W, H); else cam.clearViewOffset(); cam.position.copy(at(now[0], now[1], d));
    // Lean the camera when close, so heights read as heights.
    const lean = Math.max(0, Math.min(1, (3.4 - now[2]) / 1.3)); if (lean) { cam.position.copy(at(now[0], now[1] - 20 * lean * (d - 1), d)); cam.lookAt(at(now[0], now[1], Math.min(1, lean * 1.4))); } else cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); sun.position.copy(at(now[0] - 55, now[1] + 30, 5)); ren.render(sc, cam);
    const used = [], q = new T.Vector3(); for (const p of labels.sort((a, b) => (b.key === chosen) - (a.key === chosen) || (b === hover) - (a === hover) || b.total - a.total)) {
      const s = at(...p.spot, 1 + p.h + (p.pin ? .08 : .006)); q.copy(cam.position).sub(s).normalize(); let hide = !p.total || q.dot(v.copy(s).normalize()) < .12, x, y, w; if (!hide) { p.el.hidden = false; v.copy(s).project(cam); w = p.el.offsetWidth; x = (v.x + 1) / 2 * W - w / 2; y = (1 - v.y) / 2 * H - 11; hide = x < 4 || x + w > W - 4 || y < 4 || y > H - 26 || used.some(u => x < u[0] + u[2] + 5 && x + w + 5 > u[0] && Math.abs(y - u[1]) < 21); }
      p.el.hidden = hide; if (!hide) { used.push([x, y, w]); p.el.style.transform = `translate(${x}px,${y}px)`; } }
    if (busy) ask();
  }
  const ask = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new ResizeObserver(() => { W = box.clientWidth || 1; H = box.clientHeight || 1; if (W > 1) { ren.setSize(W, H); ask(); } }).observe(box);
  const el = ren.domElement, ray = new T.Raycaster(), solidParts = () => [sea, ...[...places.values()].flatMap(p => p.parts)], hit = e => { const b = el.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / W * 2 - 1, 1 - (e.clientY - b.top) / H * 2), cam); const h = ray.intersectObjects(solidParts(), true).find(x => !x.object.isLine); return h && h.object !== sea ? places.get(h.object.userData.key) : null; };
  el.tabIndex = 0; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Globe of laws by place. Arrow keys turn it, plus and minus zoom. The place menu above picks the same places, and everything is listed below.');
  const turn = (x, y) => { goal = null; now[0] += x; now[1] = Math.max(-60, Math.min(78, now[1] + y)); ask(); }, zoom = f => { const z = Math.max(1.5, Math.min(5.5, (goal || now)[2] * f)); if (goal) goal[2] = z; else goal = [now[0], now[1], z]; ask(); };
  let drag = null; const show = (p, e) => { if (p !== hover) { hover = p; shade(); ask(); } el.style.cursor = p ? 'pointer' : ''; tip(p?.key, e); };
  el.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, m: 0, t: e.pointerType }; el.setPointerCapture(e.pointerId); };
  el.onpointermove = e => { if (!drag) return show(hit(e), e); const x = e.clientX - drag.x, y = e.clientY - drag.y, k = .11 * (now[2] - .9); drag.m += Math.abs(x) + Math.abs(y); if (drag.m > 6) { tip(null); turn(-x * k, drag.t === 'touch' ? 0 : y * k); } drag.x = e.clientX; drag.y = e.clientY; };
  el.onpointerup = e => { const tap = drag && drag.m < 8; drag = null; if (tap) { const p = hit(e); tip(null); pick(p ? p.key : ''); } }; el.onpointercancel = () => drag = null; el.onpointerleave = () => show(null);
  el.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoom(Math.exp(e.deltaY * .003)); } }, { passive: false });
  el.onkeydown = e => { const k = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (k) { e.preventDefault(); turn(...k); } else if (e.key === '+' || e.key === '=') zoom(.85); else if (e.key === '-') zoom(1.18); };
  paint(); return { state: k => !!places.get(k)?.state, draw, fly, zoom, paint, spots: () => Object.fromEntries(labels.filter(p => !p.el.hidden).map(p => [p.key, p.el.style.transform])) };
}
