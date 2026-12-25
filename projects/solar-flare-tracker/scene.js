// The map. The Sun in the middle, distance on a logarithmic scale, so Mercury and a star 100 light-years away share one picture.
// Every flare is an arc of light on the side of the Sun it left from, moving outward at the speed of light. Clouds of plasma follow, far behind.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { PLANETS, CRAFTS, STARS, body, squash, unsquash, cloudAt, LY, AU_DAY } from './sky.js?v=2';

// Space to map. The map is flat: a thing is drawn at its true distance from the Sun, in the direction it lies around Earth's orbit.
const put = (v, out = new T.Vector3()) => { const s = squash(Math.hypot(v[0], v[1], v[2])) / (Math.hypot(v[0], v[1]) || 1e-9); return out.set(v[0] * s, 0, -v[1] * s); };
const way = v => new T.Vector3(v[0], 0, -v[1]).normalize();
const TINT = { Mercury: 0xA9A9A9, Venus: 0xE8CDA2, Earth: 0x4F9DFF, Mars: 0xE0603A, Jupiter: 0xD9B38C, Saturn: 0xE6D19A, Uranus: 0x9FE3E6, Neptune: 0x5B7BFF, Pluto: 0xC9B8A8 };
const YEARS = { Mercury: .2408, Venus: .6152, Earth: 1, Mars: 1.8808, Jupiter: 11.862, Saturn: 29.457, Uranus: 84.02, Neptune: 164.8, Pluto: 247.9 };
const RINGS = [[AU_DAY / 24, '1 light-hour'], [AU_DAY, '1 light-day'], [AU_DAY * 30.44, '1 light-month'], [LY, '1 light-year'], [10 * LY, '10 light-years'], [100 * LY, '100 light-years']];

// One strip of triangles bent into an arc by the vertex shader. `x` runs along the arc from -1 to 1, `y` is which edge.
function strip(n) {
  const pos = [], idx = [];
  for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; pos.push(u, -1, 0, u, 1, 0); if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
const ARC = `
  attribute float aLon; attribute float aSpan; attribute float aK;
  uniform float uW; varying float vU; varying float vK; varying float vOn;
  vec4 arc(float r, float on) {
    float a = aLon + position.x * aSpan, rr = max(r + position.y * uW * (0.75 + 0.6 * aK), 0.0);
    vU = position.x; vK = aK; vOn = on;
    return projectionMatrix * modelViewMatrix * vec4(cos(a) * rr, 0.0, -sin(a) * rr, 1.0);
  }`;
const LIGHT_VS = ARC + `
  attribute float aAge; uniform float uNow; uniform float uMinK;
  void main() { float age = aAge + uNow; gl_Position = arc(log(1.0 + max(age, 0.0) * 865.723) / 2.302585, age > 0.0 && aK >= uMinK ? 1.0 : 0.0); }`;   // 865.723 = AU a day / 0.2
const LIGHT_FS = `
  uniform float uDim; uniform float uGain; varying float vU; varying float vK; varying float vOn;
  void main() {
    if (vOn < 0.5) discard;
    float edge = pow(max(1.0 - vU * vU, 0.0), 0.6);
    vec3 m = mix(vec3(0.16, 0.56, 0.98), vec3(0.56, 0.38, 0.98), clamp(vK, 0.0, 1.0));
    vec3 x = mix(vec3(0.93, 0.25, 0.64), vec3(1.0, 0.78, 0.9), clamp((vK - 1.0) / 1.4, 0.0, 1.0));
    float a = (vK < 1.0 ? (0.05 + 0.07 * vK) * uGain : 0.5 + 0.3 * clamp(vK - 1.0, 0.0, 1.0)) * edge * uDim;
    gl_FragColor = vec4(vK < 1.0 ? m : x, a);
  }`;
const CLOUD_VS = ARC + `attribute float aR; attribute float aFade; varying float vF; void main() { vF = aFade; gl_Position = arc(aR, aFade > 0.01 ? 1.0 : 0.0); }`;
const CLOUD_FS = `uniform float uDim; varying float vU; varying float vF; varying float vOn;
  void main() { if (vOn < 0.5) discard; gl_FragColor = vec4(0.75, 0.9, 1.0, 0.5 * vF * uDim * pow(max(1.0 - vU * vU, 0.0), 0.35)); }`;

export function makeScene({ stage, labels, small, still, clock, onPick, onHover, onFrame }) {
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); stage.prepend(ren.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.05, 200);
  cam.position.setFromSphericalCoords(21, 0.92, 0.6);
  const ctl = new OrbitControls(cam, ren.domElement);
  Object.assign(ctl, { enableDamping: !still, dampingFactor: 0.08, enablePan: false, minDistance: 1.1, maxDistance: 60, minPolarAngle: 0.12, maxPolarAngle: 1.5, zoomSpeed: 0.9, rotateSpeed: 0.6 });
  ctl.touches.ONE = T.TOUCH.ROTATE;
  const U = { uNow: { value: 0 }, uW: { value: 0.02 }, uMinK: { value: 0 }, uDim: { value: 1 }, uGain: { value: 1 } };
  const mat = (vs, fs, blending = T.NormalBlending) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending, side: T.DoubleSide });
  const inst = (g, name, arr, size = 1) => { const a = new T.InstancedBufferAttribute(arr, size); g.setAttribute(name, a); return a; };
  const dot = (r, color, opacity = 1) => new T.Mesh(new T.SphereGeometry(r, 20, 12), new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity }));
  const line = (pts, color, opacity, dashed) => { const g = new T.BufferGeometry().setFromPoints(pts); const m = dashed ? new T.LineDashedMaterial({ color, transparent: true, opacity, dashSize: .05, gapSize: .05 }) : new T.LineBasicMaterial({ color, transparent: true, opacity }); const l = new T.Line(g, m); if (dashed) l.computeLineDistances(); return l; };
  const circle = (r, n = 180) => Array.from({ length: n + 1 }, (_, i) => new T.Vector3(Math.cos(i / n * 6.2832) * r, 0, Math.sin(i / n * 6.2832) * r));

  /* the fixed furniture */
  const tags = [];   // { el, at: Vector3, near, far } labels drawn in HTML over the canvas, shown between two camera distances
  const tag = (text, at, near, far, cls = '') => { const el = document.createElement('span'); el.className = 'tag ' + cls; el.textContent = text; labels.append(el); const t = { el, at, near, far }; tags.push(t); return t; };
  const glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,244,214,1)'); g.addColorStop(.18, 'rgba(255,205,120,.75)'); g.addColorStop(.5, 'rgba(255,150,60,.16)'); g.addColorStop(1, 'rgba(255,120,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const sun = new T.Sprite(new T.SpriteMaterial({ map: glow, blending: T.AdditiveBlending, depthWrite: false, depthTest: false })); scene.add(sun);
  for (const [au, name] of RINGS) { const r = squash(au); scene.add(line(circle(r), 0xffffff, .11, true)); tag(name, new T.Vector3(Math.cos(-.62) * r, 0, -Math.sin(-.62) * r), r * .7, r * 2.6 + 1, 'ring'); }
  const edge = squash(120); scene.add(line(circle(edge), 0x2196F3, .5));
  scene.add(new T.Mesh(new T.SphereGeometry(edge, 48, 24), new T.MeshBasicMaterial({ color: 0x2196F3, transparent: true, opacity: .035, depthWrite: false, blending: T.AdditiveBlending, side: T.BackSide })));
  tag("Edge of the Sun's bubble", new T.Vector3(Math.cos(2.2) * edge, 0, -Math.sin(2.2) * edge), 1.7, 6, 'ring blue');
  const cloudPts = (n, lo, hi, flat, color, opacity) => {
    const p = new Float32Array(n * 3), v = new T.Vector3();
    for (let i = 0; i < n; i++) { const au = lo * (hi / lo) ** Math.random(), a = Math.random() * 6.2832, z = flat ? (Math.random() - .5) * flat : Math.random() * 2 - 1, s = Math.sqrt(1 - z * z); const k = squash(au); p.set([s * Math.cos(a) * k, z * k, -s * Math.sin(a) * k], i * 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
    return new T.Points(g, new T.PointsMaterial({ color, size: small ? 1.6 : 1.9, sizeAttenuation: false, transparent: true, opacity, depthWrite: false }));
  };
  const deep = cloudPts(small ? 1400 : 3200, 2000, 1e5, 0, 0xA9B8D6, .3); scene.add(cloudPts(small ? 500 : 1100, 30, 50, .28, 0x9FB4D8, .5), deep);
  tag('Kuiper belt', put([0, 44, 0]), 1.5, 4, 'ring'); tag('Oort cloud', put([0, -14000, 0]), 4.2, 9, 'ring');

  const worlds = {};   // name -> { mesh, tag, stem }
  for (const name of PLANETS) {
    const span = YEARS[name] * 365.25 * 864e5, t0 = Date.UTC(2026, 0, 1);
    scene.add(line(Array.from({ length: 181 }, (_, i) => put(body(name, t0 + span * i / 180))), 0xffffff, name === 'Pluto' ? .1 : .17));
    const mesh = dot(1, TINT[name]); scene.add(mesh);
    worlds[name] = { mesh, size: /Jup|Sat/.test(name) ? 1.5 : /Ura|Nep|Ear/.test(name) ? 1.15 : .9, tag: tag(name, mesh.position, 0, /Merc|Ven|Mars/.test(name) ? 1.9 : /Earth/.test(name) ? 3.4 : /Pluto/.test(name) ? 3 : 4.6, 'world') };
  }
  for (const name of CRAFTS) {
    const mesh = new T.Mesh(new T.OctahedronGeometry(1), new T.MeshBasicMaterial({ color: 0xffffff })); scene.add(mesh);
    worlds[name] = { mesh, size: .8, tag: tag(name, mesh.position, 1.7, /Voyager 1/.test(name) ? 8.5 : 5.2, 'craft') };
  }
  for (const s of STARS) {
    const at = put(s.dir.map(x => x * s.ly * LY)), mesh = dot(1, 0xFFF3DC); mesh.position.copy(at); scene.add(mesh);
    worlds[s.name] = { mesh, size: /Sirius|Vega|Alpha|Arct|Cap|Proc|Alt/.test(s.name) ? 1.2 : .75, fixed: true, tag: s.name === 'Proxima Centauri' ? null : tag(s.name, at, 4.6, 99, 'star') };   // Proxima sits on top of Alpha Centauri at this scale
  }
  let epoch = 0;
  function place(ms) {   // put the planets and craft where they were at that moment
    if (Math.abs(ms - epoch) < 6e4) return; epoch = ms;
    for (const name of [...PLANETS, ...CRAFTS]) { const w = worlds[name]; put(body(name, ms), w.mesh.position); }
  }

  /* every flare's light, in one draw call */
  const N = small ? 40 : 72;
  let lightMesh = null, cloudMesh = null, clouds = [], aR = null, aFade = null, ref = 0;
  function setFlares(list, refMs) {   // list: [{ t (ms the light left), lon, span, k }]
    ref = refMs; if (lightMesh) { scene.remove(lightMesh); lightMesh.geometry.dispose(); }
    const g = strip(N), n = list.length; g.instanceCount = n;
    inst(g, 'aAge', Float32Array.from(list, f => (ref - f.t) / 864e5)); inst(g, 'aLon', Float32Array.from(list, f => f.lon)); inst(g, 'aSpan', Float32Array.from(list, f => f.span)); inst(g, 'aK', Float32Array.from(list, f => f.k));
    lightMesh = new T.Mesh(g, mat(LIGHT_VS, LIGHT_FS)); lightMesh.frustumCulled = false; lightMesh.renderOrder = 2; scene.add(lightMesh);
  }
  function setClouds(list) {          // list: [{ t (ms measured), speed, lon, half (radians) }]
    clouds = list; if (cloudMesh) { scene.remove(cloudMesh); cloudMesh.geometry.dispose(); }
    const g = strip(24), n = list.length; g.instanceCount = n;
    inst(g, 'aLon', Float32Array.from(list, c => c.lon)); inst(g, 'aSpan', Float32Array.from(list, c => c.half)); inst(g, 'aK', new Float32Array(n).fill(1.1));
    aR = inst(g, 'aR', new Float32Array(n)); aFade = inst(g, 'aFade', new Float32Array(n)); aR.setUsage(T.DynamicDrawUsage); aFade.setUsage(T.DynamicDrawUsage);
    cloudMesh = new T.Mesh(g, mat(CLOUD_VS, CLOUD_FS, T.AdditiveBlending)); cloudMesh.frustumCulled = false; cloudMesh.renderOrder = 3; scene.add(cloudMesh);
  }

  /* the one you picked, in gold, and its cloud */
  const GOLD = 0xE8BB5C;
  const pick = new T.Group(); scene.add(pick); pick.visible = false;
    const ringSel = line(circle(1), GOLD, .95), gold = o => new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: GOLD, transparent: true, opacity: o, depthTest: false })), halfSel = gold(1);
  halfSel.renderOrder = ringSel.renderOrder = 4; pick.add(ringSel, halfSel);
  const plume = new T.Group(); scene.add(plume); plume.visible = false; let plumeMesh = null;
  const UP = new T.Vector3(0, 1, 0);
  let sel = null, showAge = null;      // showAge: ms since the light left, while a replay is running
  function select(s) {                  // s: { left, dir, lon, cloud: { t, speed, half, dir } } or null
    sel = s; pick.visible = !!s; plume.visible = false; if (!s) return;
    halfSel.visible = !!s.dir; ringSel.visible = !s.dir;
    if (s.dir) {
      halfSel.geometry.setFromPoints(Array.from({ length: 91 }, (_, i) => { const a = s.lon + (i / 45 - 1) * 1.5708; return new T.Vector3(Math.cos(a), 0, -Math.sin(a)); }));
    }
    if (plumeMesh) { plume.remove(plumeMesh); plumeMesh.geometry.dispose(); plumeMesh = null; }
    if (s.cloud) { const a = Math.atan2(s.cloud.dir[1], s.cloud.dir[0]), h = Math.max(.1, Math.min(3.1, s.cloud.half)); plumeMesh = new T.Mesh(new T.RingGeometry(.93, 1, 48, 1, a - h, 2 * h), new T.MeshBasicMaterial({ color: 0xBFE3FF, transparent: true, opacity: .5, depthWrite: false, depthTest: false, side: T.DoubleSide })); plumeMesh.rotation.x = -Math.PI / 2; plumeMesh.renderOrder = 4; plume.add(plumeMesh); }
  }

  /* a ring that opens on a world as the light passes it */
  const pulses = Array.from({ length: 8 }, () => { const m = new T.Mesh(new T.RingGeometry(.82, 1, 40), new T.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false, depthTest: false, side: T.DoubleSide })); m.visible = false; m.renderOrder = 5; scene.add(m); return { m, at: -1 }; });
  let tick = 0;
  function pulse(name) { const w = worlds[name]; if (!w || still) return; const p = pulses.reduce((a, b) => (a.at < b.at ? a : b)); p.at = tick; p.m.position.copy(w.mesh.position); p.m.visible = true; }

  /* camera */
  let fly = null;
  const per = () => { const t = Math.tan(cam.fov * Math.PI / 360), a = ctl.getPolarAngle(); return Math.max(1 / (.92 * t * cam.aspect), Math.cos(a) / (.86 * t) + Math.sin(a)); };   // camera distance needed per unit of map radius
  function view(r, fast) { const d = Math.min(60, r * per()), from = cam.position.length(); if (still || fast) { cam.position.setLength(d); fly = null; } else fly = { from, to: d, at: tick, len: 1100 }; }
  function zoom(k) { view(cam.position.length() * k / per()); }
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(stage); resize(); view(7.95, true);

  /* pointing at the map: where on the flat plane is the pointer, as a direction and a distance */
  const ray = new T.Raycaster(), ptr = new T.Vector2(), flatPlane = new T.Plane(UP, 0), hitAt = new T.Vector3();
  function spot(e) { const b = ren.domElement.getBoundingClientRect(); ptr.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(ptr, cam); return ray.ray.intersectPlane(flatPlane, hitAt) ? { lon: Math.atan2(-hitAt.z, hitAt.x), r: Math.hypot(hitAt.x, hitAt.z), slack: cam.position.length() * .016 } : null; }
  let down = null;
  ren.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  ren.domElement.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const s = spot(e); if (s) onPick(s); } down = null; });
  ren.domElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) onHover(spot(e), e); });
  ren.domElement.addEventListener('pointerleave', () => onHover(null));
  ctl.addEventListener('start', () => { fly = null; });

  const v = new T.Vector3();
  function draw(dt) {
    tick += dt; onFrame(dt); const now = clock();
    if (fly) { const q = Math.min(1, (tick - fly.at) / fly.len), e = 1 - (1 - q) ** 3; cam.position.setLength(fly.from + (fly.to - fly.from) * e); if (q >= 1) fly = null; }
    ctl.update();
    const far = cam.position.length(), px = far * .0042, reach = far / per();
    U.uNow.value = (now - ref) / 864e5; U.uW.value = far * (small ? .0016 : .0011); U.uGain.value = Math.min(3.5, Math.max(1, 7 / reach)); deep.visible = reach > 3.9; U.uDim.value += ((showAge == null ? 1 : .22) - U.uDim.value) * Math.min(1, dt / 250);
    place(sel && showAge != null ? sel.left + showAge : now);
    sun.scale.setScalar(Math.max(.5, far * .075));
    for (const w of Object.values(worlds)) { w.mesh.scale.setScalar(px * w.size); if (w.fixed) w.mesh.visible = reach > 4.6; }
    for (let i = 0; i < clouds.length; i++) {
      const c = clouds[i], au = cloudAt(c.speed, (now - c.t) / 1000);
      aR.array[i] = squash(au); aFade.array[i] = now < c.t || au > 125 ? 0 : au < 3 ? 1 : Math.max(.045, 1 - (au - 3) / 30);
    }
    if (aR && clouds.length) { aR.needsUpdate = true; aFade.needsUpdate = true; }
    if (sel) {
      const age = showAge == null ? now - sel.left : showAge, r = squash(Math.max(0, age) / 1000 / 499.004784);
      pick.scale.setScalar(Math.max(r, 1e-4)); pick.visible = age > 0;
      if (sel.cloud) {
        const secs = (sel.left + age - sel.cloud.t) / 1000, au = cloudAt(sel.cloud.speed, secs);
        plume.visible = secs > 0 && au < 125; plume.scale.setScalar(squash(au)); if (plumeMesh) plumeMesh.material.opacity = au < 8 ? .6 : Math.max(.14, .6 * (1 - (au - 8) / 80));
      }
    }
    for (const p of pulses) if (p.m.visible) { const q = (tick - p.at) / 1100; if (q >= 1) { p.m.visible = false; continue; } p.m.quaternion.copy(cam.quaternion); p.m.scale.setScalar(px * (2 + q * 9)); p.m.material.opacity = .9 * (1 - q) ** 1.5; }
    ren.render(scene, cam);
    const w = stage.clientWidth, h = stage.clientHeight;
    for (const t of tags) {
      v.copy(t.at).project(cam); const on = reach >= t.near && reach <= t.far && v.z < 1 && Math.abs(v.x) < .98 && Math.abs(v.y) < .96;
      t.el.style.display = on ? '' : 'none'; if (on) t.el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px)`;
    }
  }
  let last = performance.now(), manual = false;
  let on = true;
  function loop(t) { if (!manual) { if (on) draw(Math.min(80, t - last)); last = t; requestAnimationFrame(loop); } }
  requestAnimationFrame(loop);

  return {
    set on(v) { on = v; if (v) resize(); },
    setFlares, setClouds, select, pulse, view, zoom, resize,
    set age(ms) { showAge = ms; }, set minK(k) { U.uMinK.value = k; },
    frame(r) { view(r); },                                       // keep a moving front in view
    get reach() { return cam.position.length() / per(); },
    step(ms = 16, n = 1) { manual = true; for (let i = 0; i < n; i++) draw(ms / n); },   // tests draw their own frames
    cam,
  };
}
