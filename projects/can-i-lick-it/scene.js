// The 3D view. One slab per element, three arrangements of the same 118 slabs, one tongue, a face for every answer, and the ghosts of your mistakes.
// A slab's colour and height are its answer. Gases are glass plates that float, liquids shine, radioactive ones shed sparks, and 104 to 118 blink out.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TIERS, ORDER } from './elements.js';
import { faceUrl } from './faces.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const BLANK = { face: '#2A3040', ink: '#C9D2E3', side: '#1A1F2B', height: .16 };
const GOLD = '#E8BB5C', FONT = '"Hanken Grotesk", "Helvetica Neue", Arial, sans-serif';
const ASH = new T.Color('#7C7482');
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16));
const lum = hex => { const c = rgb(hex).map(v => (v /= 255) <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ink = hex => lum(hex) > .2 ? '#0A1020' : '#E6EEFF';
const tint = (hex, k, a = 1) => { const [r, g, b] = rgb(hex).map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))); return `rgba(${r},${g},${b},${a})`; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const inOut = t => (t = clamp(t)) < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const out = t => 1 - Math.pow(1 - clamp(t), 3);
const back = t => { t = clamp(t) - 1; return 1 + 2.2 * t * t * t + 1.2 * t * t; }; // arrives a little past, then settles
const bump = t => t <= 0 || t >= 1 ? 0 : Math.pow(Math.sin(Math.PI * t), .8);
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const LYING = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2), FACING = new T.Quaternion();
const RING = [2, 8, 8, 18, 18, 32, 32], ringR = p => Math.max(RING[p] / (2 * Math.PI), 1), ringY = p => (3 - p) * 1.1;
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const picture = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

export function makeScene({ stage, labels, E, S, still, manual, reserve, onPick, onHover, shown }) {
  const small = Math.min(innerWidth, innerHeight) < 700 || (navigator.deviceMemory || 8) < 4, TS = small ? 160 : 256, px = TS / 256;
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); ren.toneMapping = T.NeutralToneMapping; ren.toneMappingExposure = 1.08;
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap;
  const cv = ren.domElement; cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 900), probe = cam.clone();
  sc.fog = new T.Fog(0x0B0D12, 40, 90); sc.add(cam);

  /* ---------- light: a small studio, so the slabs have something to reflect ---------- */
  { const room = new T.Scene(); room.background = new T.Color(0x06080d);
    const box = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
    box(12, 7, 0, 10, 2, 0xffffff, 7); box(6, 9, -10, 3, 4, 0xbcd2ff, 3.2); box(6, 9, 10, 2, -3, 0x8B5CF6, 2.6); box(9, 3, 0, 2, -10, 0xE5399F, 1.6); box(8, 2, 0, -6, 6, 0x2196F3, .8);
    const pm = new T.PMREMGenerator(ren); sc.environment = pm.fromScene(room, .035).texture; sc.environmentIntensity = .62; pm.dispose(); }
  sc.add(new T.HemisphereLight(0xe2e8ff, 0x161a26, .85));
  const sun = new T.DirectionalLight(0xffffff, 2.3), sunDir = V(-.38, .82, .43).normalize(), SUN = { table: V(-.38, .82, .43).normalize(), verdicts: V(-.5, .48, .72).normalize(), tower: V(-.52, .66, .54).normalize() };
  sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 5, far: 110 }); sc.add(sun, sun.target);
  const fill = new T.DirectionalLight(0xffffff, .55); fill.position.set(-5, 6, 9); fill.target.position.set(0, 0, -30); cam.add(fill, fill.target);
  const rim = new T.DirectionalLight(0x8B5CF6, .9); rim.position.set(6, 5, -12); sc.add(rim);
  const aniso = ren.capabilities.getMaxAnisotropy();

  /* ---------- the slabs: one body shared by all, one printed face each ---------- */
  const part = (g, ranges) => { const o = new T.BufferGeometry(); for (const name of ['position', 'normal', 'uv']) { const a = g.attributes[name], n = a.itemSize, bits = ranges.map(([s, c]) => a.array.subarray(s * n, (s + c) * n)), arr = new Float32Array(bits.reduce((x, y) => x + y.length, 0)); let k = 0; for (const b of bits) { arr.set(b, k); k += b.length; } o.setAttribute(name, new T.BufferAttribute(arr, n)); } return o; };
  const round = new RoundedBoxGeometry(.9, .9, .5, 4, .085), gr = round.groups, capGeo = part(round, [[gr[4].start, gr[4].count]]), bodyGeo = part(round, [[0, gr[4].start], [gr[5].start, gr[5].count]]);
  { const uv = capGeo.attributes.uv, p = capGeo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / .9 + .5, p.getY(i) / .9 + .5); }
  const bodies = new T.InstancedMesh(bodyGeo, new T.MeshPhysicalMaterial({ roughness: .46, metalness: .2, clearcoat: .4, clearcoatRoughness: .35 }), E.length);
  bodies.instanceMatrix.setUsage(T.DynamicDrawUsage); bodies.castShadow = bodies.receiveShadow = true; bodies.frustumCulled = false; sc.add(bodies);
  const tiles = E.map((e, i) => {
    const [c, ctx] = canvas(TS), tex = picture(c), glass = e.phase === 'g'; tex.anisotropy = aniso;
    const face = new T.MeshPhysicalMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .1, roughness: .4, clearcoat: 1, clearcoatRoughness: .16, transparent: glass || e.brief });
    const mesh = new T.Mesh(capGeo, face); mesh.userData.i = i; mesh.receiveShadow = !glass; mesh.castShadow = glass; sc.add(mesh);
    return { i, e, mesh, face, tex, ctx, glass, col: new T.Color(), p0: V(), p1: V(), q0: new T.Quaternion(), q1: new T.Quaternion(), t0: -1e9, dur: 1, born: -1e9, base: V(), quat: new T.Quaternion(),
      h: BLANK.height, lift: 0, press: 0, op: 1, glowAt: -1e9, wetAt: -1e9, shakeAt: -1e9, wobbleAt: -1e9, dodgeAt: -1e9, seed: hash(i + 1) };
  });
  const faces = tiles.map(t => t.mesh);
  // A slab's face: number, symbol and name, printed the way a good periodic table prints them.
  function paint(t) {
    const c = t.ctx, e = t.e, see = shown(t.i), col = see ? TIERS[e.tier].color : BLANK.face, fg = t.glass ? '#EAF1FF' : see ? ink(col) : BLANK.ink;
    c.setTransform(px, 0, 0, px, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, 256, 256);
    const g = c.createLinearGradient(0, 0, 256, 256); g.addColorStop(0, tint(col, .13, t.glass ? .42 : 1)); g.addColorStop(1, tint(col, -.16, t.glass ? .3 : 1)); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.strokeStyle = t.glass ? tint(col, .55, .95) : tint(col, .45, .5); c.lineWidth = t.glass ? 5 : 3; c.beginPath(); c.roundRect(13, 13, 230, 230, 20); c.stroke();
    c.fillStyle = fg; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = `600 38px ${FONT}`; c.globalAlpha = .8; c.fillText(e.n, 30, 64);
    c.globalAlpha = 1; c.textAlign = 'center'; c.font = `700 ${e.sym.length > 1 ? 104 : 116}px ${FONT}`; c.fillText(e.sym, 128, 172);
    c.globalAlpha = .78; c.font = `600 21px ${FONT}`; if ('letterSpacing' in c) c.letterSpacing = '1.5px'; const name = e.name.toUpperCase(), w = c.measureText(name).width;
    c.save(); c.translate(128, 222); if (w > 196) c.scale(196 / w, 1); c.fillText(name, 0, 0); c.restore(); if ('letterSpacing' in c) c.letterSpacing = '0px';
    c.globalAlpha = 1; if (S.licked.has(t.i)) { c.fillStyle = GOLD; c.beginPath(); c.arc(212, 46, 14, 0, 7); c.fill(); c.strokeStyle = 'rgba(10,16,32,.55)'; c.lineWidth = 4; c.stroke(); }
    t.tex.needsUpdate = true;
    t.col.set(see ? col : BLANK.side); if (see) t.col.multiplyScalar(e.tier === 'yes' ? .82 : .6); bodies.setColorAt(t.i, t.col); bodies.instanceColor.needsUpdate = true;
    t.rough = e.phase === 'l' ? .08 : .4; t.face.metalness = e.sym === 'Hg' ? .6 : 0;
  }
  const refresh = i => paint(tiles[i]), refreshAll = () => tiles.forEach(paint);
  refreshAll(); if (document.fonts && document.fonts.load) document.fonts.load(`700 84px ${FONT}`).then(refreshAll, () => {});

  // Warm light under the dangerous ones, like coals.
  const glowTex = (() => { const [c, x] = canvas(64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.45, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  const coals = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: glowTex, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false }), E.length);
  coals.instanceMatrix.setUsage(T.DynamicDrawUsage); coals.frustumCulled = false; coals.renderOrder = 1; tiles.forEach(t => coals.setColorAt(t.i, t.col)); sc.add(coals);

  // What each arrangement stands on. Only one is in the room at a time.
  const graphite = () => new T.MeshPhysicalMaterial({ color: 0x10131b, roughness: .5, metalness: .35, clearcoat: .5, clearcoatRoughness: .3, transparent: true, opacity: 0 });
  const prop = (view, mesh) => { mesh.traverse(o => { o.receiveShadow = true; }); mesh.visible = false; sc.add(mesh); return { view, mesh, on: 0 }; };
  const rails = new T.Group(); RING.forEach((n, p) => { const m = new T.Mesh(new T.TorusGeometry(ringR(p) - .02, .028, 8, 120), new T.MeshPhysicalMaterial({ color: 0x8a93a8, roughness: .3, metalness: .9, transparent: true, opacity: 0 })); m.rotation.x = Math.PI / 2; m.position.y = ringY(p) - .5; rails.add(m); });
  { const g = new T.CylinderGeometry(.11, .11, 7.9, 24, 24, true), c = [], a = new T.Color(0x2196F3), b = new T.Color(0xFF5533), k = new T.Color(); for (let i = 0; i < g.attributes.position.count; i++) { k.copy(b).lerp(a, clamp(g.attributes.position.getY(i) / 7.9 + .5)); c.push(k.r, k.g, k.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const core = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, toneMapped: false, fog: false })); core.position.y = -.2; rails.add(core); }
  const props = [prop('table', new T.Mesh(new RoundedBoxGeometry(19.3, .34, 10.95, 3, .14), graphite())), prop('tower', new T.Mesh(new T.CylinderGeometry(6.5, 6.8, .36, 120), graphite())), prop('verdicts', new T.Mesh(new RoundedBoxGeometry(24.6, .34, 2.6, 3, .14), graphite())), prop('tower', rails)];
  props[0].mesh.position.set(0, -.17, 0); props[1].mesh.position.y = ringY(6) - .5 - .2; props[2].mesh.position.set(0, -6.05 - .17, .35);

  // The two stars that mark where the long rows belong, and the gold frame around your pick.
  const stars = ['*', '**'].map((s, k) => {
    const [c, x] = canvas(128); x.strokeStyle = '#4A5E82'; x.lineWidth = 3; x.setLineDash([9, 8]); x.beginPath(); x.roundRect(8, 8, 112, 112, 12); x.stroke();
    x.fillStyle = '#8FA3C4'; x.font = `600 54px ${FONT}`; x.textAlign = 'center'; x.fillText(s, 64, 92);
    const m = new T.Mesh(new T.PlaneGeometry(.9, .9), new T.MeshBasicMaterial({ map: picture(c), transparent: true, depthWrite: false, opacity: 0 }));
    m.quaternion.copy(LYING); m.position.set(2 - 8.5, .02, 5 + k - 4.275); sc.add(m); return m;
  });
  const frame = (color, opacity) => {
    const s = new T.Shape(), hole = new T.Path(), rr = (p, w, r) => { const a = w / 2; p.moveTo(-a + r, -a); p.lineTo(a - r, -a); p.quadraticCurveTo(a, -a, a, -a + r); p.lineTo(a, a - r); p.quadraticCurveTo(a, a, a - r, a); p.lineTo(-a + r, a); p.quadraticCurveTo(-a, a, -a, a - r); p.lineTo(-a, -a + r); p.quadraticCurveTo(-a, -a, -a + r, -a); };
    rr(s, 1.08, .14); rr(hole, .94, .1); s.holes.push(hole);
    const m = new T.Mesh(new T.ShapeGeometry(s, 6), new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: T.DoubleSide, fog: false, toneMapped: false })); m.visible = false; m.renderOrder = 3; sc.add(m); return m;
  };
  const pickRing = frame(GOLD, 1), hoverRing = frame('#FFFFFF', .55);

  /* ---------- three arrangements ---------- */
  let portrait = false, labelSet = [];
  function arrange(view) {
    const pos = [], quat = [], box = new T.Box3(), marks = [];
    if (view === 'table') {
      const z = r => (r < 7 ? r : r + .55) - 4.275;
      E.forEach((e, i) => { pos[i] = V(e.col - 8.5, 0, z(e.row)); quat[i] = LYING; });
      marks.push({ html: 'Lanthanides', at: V(-6.2, 0, z(7)), side: 'left' }, { html: 'Actinides', at: V(-6.2, 0, z(8)), side: 'left' });
      box.set(V(-9, 0, -4.8), V(9, .6, 4.8)); for (const x of [-9.75, 9.75]) for (const z of [-5.55, 5.55]) marks.push({ at: V(x, 0, z), side: 'room' }); // room for the board
    } else if (view === 'verdicts') {
      const groups = ORDER.map(t => E.map((e, i) => i).filter(i => E[i].tier === t));
      if (portrait) { // four blocks, one above the next
        let y = 0; const n = 9;
        groups.forEach((g, k) => { const rows = Math.ceil(g.length / n); marks.push({ html: `<b>${g.length}</b> ${TIERS[ORDER[k]].label}`, at: V(-n / 2, y + .95, 0), side: 'right' });
          g.forEach((i, j) => { pos[i] = V(j % n - (n - 1) / 2, y - Math.floor(j / n), 0); quat[i] = FACING; }); y -= rows + 1.45; });
        const mid = (y + 1.45 + 1.4) / 2; pos.forEach(p => { p.y -= mid; }); marks.forEach(m => { m.at.y -= mid; });
        box.set(V(-4.6, y + 1.45 + .4 - mid, 0), V(4.6, 1.4 - mid, .6));
      } else { // four bars, built from the elements themselves
        const wide = [5, 3, 5, 5], gap = 1.5, total = wide.reduce((a, b) => a + b) + gap * 3; let x = -total / 2;
        groups.forEach((g, k) => { const w = wide[k], cx = x + w / 2; marks.push({ html: `<b>${g.length}</b>${TIERS[ORDER[k]][W < 700 ? 'short' : 'label']}`, at: V(cx, -6.7, 1.2), side: 'under' });
          g.forEach((i, j) => { pos[i] = V(x + .5 + j % w, Math.floor(j / w) - 5.5, 0); quat[i] = FACING; }); x += w + gap; });
        box.set(V(-total / 2, -8, 0), V(total / 2, 6.1, .6));
      }
    } else { // one ring per period, lined up on the first column
      E.forEach((e, i) => { const L = RING[e.period], r = ringR(e.period), a = 2 * Math.PI * (e.k + .5) / L;
        pos[i] = V(Math.sin(a) * r, ringY(e.period), Math.cos(a) * r); quat[i] = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a); });
      box.set(V(-5.7, -4.1, -5.7), V(5.7, 3.8, 5.7));
    }
    return { pos, quat, box, marks };
  }
  const CAM = { table: { az: 0, el: 1.02, azLim: [-1.2, 1.2], elLim: [.3, 1.5] }, verdicts: { az: -.3, el: .12, azLim: [-1.25, 1.25], elLim: [-.12, 1] }, tower: { az: .3, el: .27, azLim: null, elLim: [-.05, 1.1] } };
  const R = { az: 0, el: 1, dist: 40, azTo: 0, elTo: 1, distTo: 40, zoom: 1, fit: 40, at: V(), atTo: V(), box: new T.Box3(), pts: [], view: null, idle: 0, shakeAt: -1e9 };
  const dir = (az, el, o = V()) => o.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  let W = 1, H = 1, padT = 0, padB = 0, padR = 0; const tall = () => (W - padR) / Math.max(1, H - padT - padB) < .95;
  function fitDist() {
    const c = CAM[R.view], ctr = R.box.getCenter(V()), d = dir(c.az, c.el), xl = Math.max(.3, (W - padR - 40) / W), yl = Math.max(.2, (H - padT - padB - 20) / H);
    probe.aspect = W / H; probe.fov = cam.fov; probe.updateProjectionMatrix();
    let lo = 4, hi = 700;
    for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; probe.position.copy(ctr).addScaledVector(d, m); probe.lookAt(ctr); probe.updateMatrixWorld(); probe.matrixWorldInverse.copy(probe.matrixWorld).invert();
      R.pts.every(p => { const q = p.clone().project(probe); return Math.abs(q.x) <= xl && Math.abs(q.y) <= yl && q.z < 1; }) ? hi = m : lo = m; }
    return hi;
  }
  function setLabels(marks) {
    labels.textContent = ''; labelSet = marks.filter(m => m.html).map(m => { const el = document.createElement('span'); el.className = 'lb ' + m.side; el.innerHTML = m.html; labels.append(el); return { el, at: m.at }; });
  }
  let swapAt = 0; // until then the slabs are in flight, and labels and stands wait
  function setView(view, now = clock(), snap = false) {
    const first = R.view === null, was = R.view; R.view = view; portrait = tall();
    const a = arrange(view), c = CAM[view];
    tiles.forEach((t, i) => { t.p0.copy(t.base); t.q0.copy(t.quat); t.p1.copy(a.pos[i]); t.q1.copy(a.quat[i]); t.dur = 1100; t.t0 = first || snap || still ? -1e9 : now + t.e.n * 4.5;
      if (first) t.born = still ? -1e9 : now + 250 + a.pos[i].length() * 55 + t.seed * 120; }); // the first time, they rise from the middle outwards
    R.box.copy(a.box); // Fit the camera to the corners of every slab and to the room its labels need.
    R.pts = a.marks.map(m => m.side === 'under' ? m.at.clone().add(V(0, W < 700 ? -3.4 : -1.6, 0)) : m.side === 'left' ? m.at.clone().add(V(-2.6, 0, 0)) : m.at);
    a.pos.forEach((p, i) => { for (const x of [-.5, .5]) for (const y of [-.5, .5]) R.pts.push(V(x, y, .6).applyQuaternion(a.quat[i]).add(p)); }); R.fit = fitDist(); R.atTo.copy(a.box.getCenter(V()));
    if (was !== view) { R.azTo = c.az; R.elTo = c.el; R.zoom = 1; cv.style.touchAction = ''; if (view !== 'tower') R.az = ((R.az + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; }
    R.distTo = R.fit * R.zoom;
    if (first || snap || still) { R.az = R.azTo; R.el = R.elTo; R.dist = R.distTo; R.at.copy(R.atTo); sunDir.copy(SUN[view]); }
    setLabels(a.marks); swapAt = first || still || snap ? 0 : now + 900;
  }

  /* ---------- the tongue ---------- */
  const SEG = 30, RAD = 16, tpos = new Float32Array((SEG + 1) * (RAD + 1) * 3), tgeo = new T.BufferGeometry();
  tgeo.setAttribute('position', new T.BufferAttribute(tpos, 3));
  { const ix = [], uv = []; for (let s = 0; s <= SEG; s++) for (let r = 0; r <= RAD; r++) { uv.push(r / RAD, s / SEG); if (s < SEG && r < RAD) { const a = s * (RAD + 1) + r, b = a + 1, c = a + RAD + 1, d = c + 1; ix.push(a, c, b, b, c, d); } } tgeo.setIndex(ix); tgeo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); }
  // Its skin: a groove down the middle, a darker underside and a scatter of taste buds.
  const [skin, sk] = canvas(256, 512), [rough, rk] = canvas(256, 512);
  { const g = sk.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, '#c9556f'); g.addColorStop(.2, '#f08aa2'); g.addColorStop(.46, '#f79fb3'); g.addColorStop(.5, '#d86482'); g.addColorStop(.54, '#f79fb3'); g.addColorStop(.8, '#f08aa2'); g.addColorStop(1, '#c9556f'); sk.fillStyle = g; sk.fillRect(0, 0, 256, 512);
    rk.fillStyle = '#808080'; rk.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 2600; i++) { const x = 40 + hash(i) * 176, y = hash(i + 4000) * 512, r = 1.2 + hash(i + 9000) * 2.4; sk.fillStyle = hash(i + 70) > .5 ? 'rgba(255,214,224,.34)' : 'rgba(190,70,100,.22)'; sk.beginPath(); sk.arc(x, y, r, 0, 7); sk.fill(); rk.fillStyle = 'rgba(255,255,255,.5)'; rk.beginPath(); rk.arc(x, y, r, 0, 7); rk.fill(); } }
  const skinTex = picture(skin), bumpTex = new T.CanvasTexture(rough); skinTex.wrapT = bumpTex.wrapT = T.RepeatWrapping;
  const tmat = new T.MeshPhysicalMaterial({ color: 0xffffff, map: skinTex, bumpMap: bumpTex, bumpScale: 1, roughness: .34, clearcoat: .8, clearcoatRoughness: .2, sheen: .6, sheenColor: 0xffc2d0, side: T.DoubleSide, fog: false });
  const tongue = new T.Mesh(tgeo, tmat); tongue.frustumCulled = false; tongue.visible = false; tongue.castShadow = true; tongue.renderOrder = 4; sc.add(tongue);
  const b0 = V(), b1 = V(), b2 = V(), b3 = V(), cp = V(), ct = V(), sd = V(), up = V(), fw = V(), rt = V(), cu = V(), nn = V(), uu = V(), kk = V(), tmp = V();
  const bez = (t, o) => { const m = 1 - t; return o.set(0, 0, 0).addScaledVector(b0, m * m * m).addScaledVector(b1, 3 * m * m * t).addScaledVector(b2, 3 * m * t * t).addScaledVector(b3, t * t * t); };
  const bezT = (t, o) => { const m = 1 - t; return o.set(0, 0, 0).addScaledVector(tmp.subVectors(b1, b0), 3 * m * m).addScaledVector(tmp.subVectors(b2, b1), 6 * m * t).addScaledVector(tmp.subVectors(b3, b2), 3 * t * t).normalize(); };
  let L = null; // the lick in progress
  function drawTongue(now) {
    if (!L) { tongue.visible = false; return; }
    const t = (now - L.t0) / 1000, tile = tiles[L.i], A = .3, B = L.tier === 'dont' ? .5 : L.tier === 'maybe' ? .8 : .68, C = L.tier === 'dead' ? 1.55 : L.tier === 'dont' ? .82 : B + .36;
    if (!L.done && t >= A + .1) { L.done = true; land(L, now); }
    if (t >= C) { L = null; tongue.visible = false; return; }
    const ext = t < A ? out(t / A) : t < B ? 1 : 1 - inOut((t - B) / (C - B)), s = clamp((t - A) / (B - A)) * (L.tier === 'dont' ? .55 : 1), squash = !tile.glass && t > A && t < B ? Math.sin(Math.PI * clamp((t - A) / (B - A))) : 0;
    cam.getWorldDirection(fw); rt.crossVectors(fw, cam.up).normalize(); cu.crossVectors(rt, fw);
    nn.set(0, 0, 1).applyQuaternion(tile.quat); uu.set(0, 1, 0).applyQuaternion(tile.quat);
    const d0 = R.dist * .46, drop = d0 * Math.tan(cam.fov * Math.PI / 360) * (1 + (padB - padT) / H) + 1.3;
    b0.copy(cam.position).addScaledVector(fw, d0).addScaledVector(cu, -drop);
    kk.copy(tile.base).addScaledVector(nn, tile.h + .08).addScaledVector(uu, -.34 + .68 * inOut(s));
    b3.copy(b0).addScaledVector(fw, .6).lerp(kk, ext);
    const dead = L.tier === 'dead' && L.done, after = dead ? (t - A - .1) : 0;
    if (L.tier === 'dont' && L.done) b3.addScaledVector(rt, Math.sin(t * 70) * .1 * clamp(1 - (t - A - .1) * 3));
    if (dead) b3.addScaledVector(rt, Math.sin(t * 90) * .12 * clamp(1 - after * 2.5)).addScaledVector(cu, -after * after * 2.2);
    const len = b0.distanceTo(b3);
    b1.copy(b0).lerp(b3, .34).addScaledVector(cu, len * .11);
    b2.copy(b3).addScaledVector(nn, len * .2 * ext).addScaledVector(uu, -len * .07).addScaledVector(cu, dead ? -after * 3 : 0);
    tmat.color.setScalar(1).lerp(ASH, dead ? clamp(after * 4) * .8 : 0); skinTex.offset.y = bumpTex.offset.y = -ext * .5;
    for (let i = 0; i <= SEG; i++) {
      const v = i / SEG; bez(v, cp); bezT(v, ct);
      sd.copy(rt).addScaledVector(ct, -rt.dot(ct)).normalize(); up.crossVectors(sd, ct);
      const tip = v < .88 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((v - .88) / .12, 2))), tk = v < .92 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((v - .92) / .08, 2))), near = squash * clamp((v - .6) / .3);
      const a = Math.max(.002, .5 * (.8 + .2 * v + .1 * Math.sin(Math.PI * v)) * tip * (1 + .2 * near)), b = Math.max(.002, (.26 - .1 * v) * tk * (1 - .35 * near));
      for (let r = 0; r <= RAD; r++) { // the seam runs along the underside, where nobody looks
        const p = r / RAD * 2 * Math.PI - Math.PI / 2, x = a * Math.cos(p); let y = b * Math.sin(p); if (y > 0) y -= .5 * b * Math.exp(-Math.pow(x / (.22 * a), 2));
        const o = (i * (RAD + 1) + r) * 3; tpos[o] = cp.x + sd.x * x + up.x * y; tpos[o + 1] = cp.y + sd.y * x + up.y * y; tpos[o + 2] = cp.z + sd.z * x + up.z * y;
      }
    }
    tgeo.attributes.position.needsUpdate = true; tgeo.computeVertexNormals(); tongue.visible = ext > .015;
    tile.press = !tile.glass && t > A && t < B ? .06 : 0;
  }

  /* ---------- what a lick does, and the ghosts it leaves ---------- */
  let ripple = null;
  // The four faces, each with a soft glow. They load a moment after the page, so they start blank.
  const mug = tier => { const [c, x] = canvas(192, 212), t = picture(c), im = new Image(); im.onload = () => { x.shadowColor = 'rgba(200,225,255,.9)'; x.shadowBlur = 20; x.drawImage(im, 20, 20, 152, 168); t.needsUpdate = true; }; im.src = faceUrl(tier); return t; };
  const mugs = { yes: mug('yes'), maybe: mug('maybe'), dont: mug('dont'), dead: mug('dead') };
  const spirit = depth => { const m = new T.Sprite(new T.SpriteMaterial({ map: mugs.dead, transparent: true, depthTest: depth, depthWrite: false, fog: false, toneMapped: false, opacity: 0 })); m.visible = false; m.renderOrder = depth ? 2 : 6; sc.add(m); return m; };
  const ghost = { m: spirit(false), at: -1e9, i: 0 }, react = { m: spirit(false), at: -1e9, i: 0, tier: 'yes' }, haunts = new Map(), right = V();
  const perch = (t, o) => o.copy(t.mesh.position).addScaledVector(nn.set(0, 0, 1).applyQuaternion(t.quat), t.h / 2 + .16).addScaledVector(cam.up, .6);
  function land(l, now) {
    const t = tiles[l.i]; l.cb(); t.glowAt = now; t.wetAt = now;
    if (l.tier !== 'dead' && !t.glass) { react.at = now; react.i = l.i; react.tier = l.tier; react.m.material.map = mugs[l.tier]; } // a gas gets no face: you missed
    if (l.tier === 'maybe') t.wobbleAt = now;
    if (l.tier === 'dont') t.shakeAt = now;
    if (l.tier === 'dead') { ripple = { o: t.base.clone(), t0: now }; ghost.at = now; ghost.i = l.i; R.shakeAt = now; stage.classList.remove('zap'); void stage.offsetWidth; stage.classList.add('zap'); }
  }
  function lick(i, cb) {
    const now = clock(), e = E[i];
    if (L) { tiles[L.i].press = 0; if (!L.done) { L.done = true; land(L, now); } }
    if (still) { cb(); tiles[i].glowAt = now; return; }
    if (R.view === 'tower') { const a = Math.atan2(tiles[i].p1.x, tiles[i].p1.z); R.azTo = R.az + Math.atan2(Math.sin(a - R.az), Math.cos(a - R.az)) * .92; }
    if (e.phase === 'g') tiles[i].dodgeAt = now + 120;
    L = { i, tier: e.tier, t0: now, cb, done: false }; R.idle = now + 6000;
  }

  /* ---------- two elements put together ---------- */
  // Both slabs fly up in front of you, circle, and meet in a flash. What they make hangs there until you move on.
  let M = null; const meet = V(), mup = V(), mrt = V(), made = new T.Group(); made.visible = false; sc.add(made);
  const burst = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, blending: T.AdditiveBlending, depthTest: false, depthWrite: false, fog: false, toneMapped: false })); burst.visible = false; burst.renderOrder = 7; sc.add(burst);
  const halo = new T.Sprite(burst.material.clone()); halo.renderOrder = 1; made.add(halo); const body = new T.Group(); made.add(body);
  function mould(look, col) {
    body.traverse(o => { if (o.isMesh || o.isLine || o.isSprite) { if (!o.isSprite) o.geometry.dispose(); o.material.dispose(); } }); body.clear(); const c = new T.Color(col), add = (g, m, x = 0, y = 0, z = 0) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); body.add(q); return q; }, mat = o => new T.MeshPhysicalMaterial({ color: c, fog: false, ...o }); let k = 5; const r = () => hash(k += 1.37);
    c.multiplyScalar(.82); const wet = col === '#C9CFD8' || col === '#C4CBD6', glass = lo => { const m = mat({ transparent: true, side: T.DoubleSide, depthWrite: false, roughness: .06, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.7 }); m.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace('#include <opaque_fragment>', `float fr = pow(1. - abs(dot(normalize(vViewPosition), normal)), 2.4), shine = dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(.33)); diffuseColor.a = clamp(mix(${lo.toFixed(2)}, .92, fr) + shine * .55, 0., 1.); outgoingLight = outgoingLight * .55 + diffuseColor.rgb * (.12 + fr * .5);\n#include <opaque_fragment>`); }; return m; },
      edged = (q, o = .55) => { const l = new T.LineSegments(new T.EdgesGeometry(q.geometry, 20), new T.LineBasicMaterial({ color: new T.Color(col).lerp(new T.Color('#ffffff'), .6), transparent: true, opacity: o, fog: false })); q.add(l); return q; };
    if (look === 'metal') { const q = add(new T.CylinderGeometry(.62, .92, .5, 4, 1).rotateY(Math.PI / 4).scale(1.5, 1, .85), mat({ color: new T.Color(col).lerp(new T.Color('#ffffff'), .12), metalness: .62, roughness: .36, clearcoat: .5, flatShading: true, envMapIntensity: .9 })); q.rotation.z = .12; }
    else if (look === 'liquid') { const g = new T.SphereGeometry(.8, 64, 48); (add(g, wet ? mat({ color: '#D5DAE2', metalness: 1, roughness: .05, envMapIntensity: 1.8 }) : glass(.2))).name = 'drop'; for (let i = 0; i < 3; i++) { const p = add(new T.SphereGeometry(.09 + r() * .1, 24, 18), body.children[0].material, (r() - .5) * 2.3, .5 + r() * .7, (r() - .5) * 1.6); p.name = 'drop'; } }
    else if (look === 'gas') { for (let i = 0; i < 26; i++) { const q = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, opacity: .13, depthWrite: false, fog: false })); q.scale.setScalar(1.1 + r() * 1.5); q.position.set((r() - .5) * 1.9, (r() - .5) * 1.2, (r() - .5) * 1.2); body.add(q); q.name = 'puff'; q.userData.s = r() * 6; } }
    else if (look === 'powder') { const g = new T.ConeGeometry(1.15, .8, 160, 48), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const n = (hash(i * 3.1) - .5) * .035, y = p.getY(i), k = 1 + Math.sin(Math.atan2(p.getZ(i), p.getX(i)) * 3 + 1) * .05; p.setXYZ(i, p.getX(i) * k + n, y - Math.max(0, y - .28) * .55 + n, p.getZ(i) * k - n); } g.computeVertexNormals(); add(g, mat({ color: c.clone().multiplyScalar(.8), roughness: 1, envMapIntensity: .5 })); for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = 1.08 + r() * r() * .6; add(new T.SphereGeometry(.012 + r() * .03, 6, 5), mat({ roughness: 1 }), Math.cos(a) * d, -.39, Math.sin(a) * d); } }
    else {
      const dull = /D9BE62|8C93A0/.test(col), m = dull ? mat({ color: new T.Color(col).lerp(new T.Color('#ffffff'), .12), metalness: .62, roughness: .3, clearcoat: .5, flatShading: true, envMapIntensity: .9 }) : glass(.3);
      if (dull || /F4F7FF|EFEAFF|F6F2E4|EDEFF6/.test(col)) { const put = q => dull ? q : edged(q); put(add(new T.BoxGeometry(1.05, 1.05, 1.05), m)); for (let i = 0; i < 9; i++) { const s = .28 + r() * .42, f = i % 3, sg = r() < .5 ? -1 : 1, at = [(r() - .5) * .8, (r() - .5) * .8, (r() - .5) * .8]; at[f] = sg * (.52 + s * .12); put(add(new T.BoxGeometry(s, s, s), m, ...at)); } }   // cubes grown into each other, all square to one another, as salt grows
      else for (let i = 0; i < 9; i++) { const s = i ? .26 + r() * .4 : .85, L = s * 1.5, q = edged(add(new T.CylinderGeometry(0, s * .42, s * .55, 6, 1, true).toNonIndexed().translate(0, L + s * .275, 0), m), .5); q.geometry.computeVertexNormals(); const sh = new T.Mesh(new T.CylinderGeometry(s * .42, s * .42, L, 6, 1, true).toNonIndexed().translate(0, L / 2, 0), m); sh.geometry.computeVertexNormals(); q.add(edged(sh, .5)); const a = i * 2.4; q.position.set(Math.cos(a) * (i ? .22 : 0), -.75, Math.sin(a) * (i ? .22 : 0)); q.rotation.set(Math.sin(a) * (i ? .5 : 0), r() * 3, -Math.cos(a) * (i ? .5 : 0)); }
    }
    body.traverse(o => { o.castShadow = look !== 'gas'; if (look === 'powder') o.receiveShadow = true; });
  }
  const spotFor = () => { cam.getWorldDirection(fw); mrt.crossVectors(fw, cam.up).normalize(); mup.crossVectors(mrt, fw); const d = R.dist * .55; return meet.copy(cam.position).addScaledVector(fw, d).addScaledVector(mrt, -padR / H * d * Math.tan(cam.fov * Math.PI / 360) * 0); };
  function mixPose(t, now) {
    const s = (now - M.t0) / 1000, sd = t.i === M.a ? 1 : -1, z = R.dist / 34; if (M.met) { M.size = 0.001; return; }
    const u = inOut(clamp(s / .75)), w = clamp((s - .7) / .75), ang = w * w * 9, rad = 2.6 * z * (1 - w * w); spotFor(); kk.copy(meet).addScaledVector(mrt, Math.cos(ang) * rad * sd).addScaledVector(mup, Math.sin(ang) * rad * sd); t.mesh.position.lerp(kk, u); M.turn = ang * .5; M.size = 1 + .15 * u;
  }
  function drawMix(now, dt) {
    if (!M) { made.visible = burst.visible = false; return; } const s = (now - M.t0) / 1000, z = R.dist / 34; spotFor();
    if (!M.met && s > 1.45) { M.met = now; mould(M.look, M.col); M.cb(); if (M.tier === 'dead') { R.shakeAt = now; stage.classList.remove('zap'); void stage.offsetWidth; stage.classList.add('zap'); } }
    const q = M.met ? (now - M.met) / 1000 : 0; burst.visible = !!M.met && q < 1; if (burst.visible) { burst.position.copy(meet); burst.material.color.set(TIERS[M.tier].color).lerp(cc.set('#ffffff'), .5); burst.material.opacity = Math.exp(-q * 4); const g = (3 + q * 16) * z; burst.scale.set(g, g, 1); }
    made.visible = !!M.met; if (!made.visible) return; const g = back(clamp(q / .55)) * 1.5 * z; made.position.copy(meet).addScaledVector(mup, still ? 0 : Math.sin(now * .0016) * .12 * z); made.scale.setScalar(Math.max(.001, g)); made.quaternion.copy(cam.quaternion); body.rotation.y += still ? 0 : dt * .55; body.rotation.x = M.look === 'powder' ? .42 : M.look === 'metal' ? .5 : .3;
    halo.material.color.set(TIERS[M.tier].color).lerp(cc.set(M.col), .35); halo.material.opacity = .42; halo.scale.set(6.4, 6.4, 1);
    for (const o of body.children) { if (o.name === 'drop' && !still) o.scale.set(1 + Math.sin(now * .003) * .04, 1 - Math.sin(now * .003) * .05, 1 + Math.cos(now * .0024) * .04); if (o.name === 'puff' && !still) o.position.y += Math.sin(now * .001 + o.userData.s) * .0016; }
  }
  function fuse(a, b, look, col, tier, cb) { if (still) { M = { a, b, look, col, tier, cb() {}, t0: clock() - 5000, met: clock() - 5000 }; mould(look, col); M.size = .001; cb(); return; } M = { a, b, look, col, tier, cb, t0: clock(), met: 0 }; R.idle = clock() + 1e9; }
  const unfuse = () => { if (M) { const n = clock(); for (const i of [M.a, M.b]) tiles[i].born = n; } M = null; R.idle = clock() + 4000; }, shrug = i => { tiles[i].shakeAt = clock(); };

  /* ---------- sparks off the radioactive ones ---------- */
  const hot = tiles.filter(t => t.e.hot), NP = still ? 0 : small ? 180 : 300, pp = new Float32Array(NP * 3), pc = new Float32Array(NP * 3), pgeo = new T.BufferGeometry();
  pgeo.setAttribute('position', new T.BufferAttribute(pp, 3)); pgeo.setAttribute('color', new T.BufferAttribute(pc, 3));
  const points = new T.Points(pgeo, new T.PointsMaterial({ size: .22, map: glowTex, vertexColors: true, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false, toneMapped: false })); points.frustumCulled = false; sc.add(points);
  const pcol = new T.Color();
  function sparks(now) {
    for (let j = 0; j < NP; j++) {
      const t = hot[j % hot.length], life = (now * .00042 * (.6 + hash(j) * .8) + hash(j + 500)) % 1, see = shown(t.i) && t.op > .3 ? Math.sin(Math.PI * life) : 0;
      nn.set(0, 0, 1).applyQuaternion(t.quat); kk.set(hash(j + 9) - .5, hash(j + 77) - .5, 0).multiplyScalar(.7).applyQuaternion(t.quat);
      tmp.copy(t.mesh.position).addScaledVector(nn, t.h / 2 + life * 1.6).add(kk);
      pp[j * 3] = tmp.x; pp[j * 3 + 1] = tmp.y; pp[j * 3 + 2] = tmp.z;
      pcol.set(TIERS[t.e.tier].color).multiplyScalar(see * 1.1); pc[j * 3] = pcol.r; pc[j * 3 + 1] = pcol.g; pc[j * 3 + 2] = pcol.b;
    }
    pgeo.attributes.position.needsUpdate = true; pgeo.attributes.color.needsUpdate = true;
  }

  /* ---------- one frame ---------- */
  let time = 0, last = 0, hover = -1; const clock = () => manual ? time : performance.now();
  const qa = new T.Quaternion(), ax = V(), pv = V(), sz = V(), mx = new T.Matrix4(), none = new T.Matrix4().makeScale(0, 0, 0), cc = new T.Color();
  function draw(now) {
    const dt = Math.min(manual ? 9 : .05, Math.max(0, (now - last) / 1000)); last = now; const k = still ? 1 : 1 - Math.exp(-dt * 7), quiet = now > R.idle && !L;
    if (R.view === 'tower' && !still && quiet && S.cur < 0) R.azTo += dt * .13;
    R.az += (R.azTo - R.az) * k; R.el += (R.elTo - R.el) * k; R.dist += (R.distTo - R.dist) * k; R.at.lerp(R.atTo, k);
    // A slow sway when nobody is steering, so the depth shows without a drag. A jolt when something kills you.
    const sway = still || R.view === 'tower' ? 0 : Math.sin(now * .00023) * .03, since = now - R.shakeAt, jolt = still || since > 900 ? 0 : Math.exp(-since / 170) * .22;
    cam.position.copy(R.at).addScaledVector(dir(R.az + sway, R.el + (sway ? Math.sin(now * .00017) * .012 : 0), pv), R.dist);
    pv.copy(R.at); if (jolt) pv.add(tmp.set(Math.sin(now * .09), Math.cos(now * .11), 0).multiplyScalar(jolt)); cam.lookAt(pv); cam.updateMatrixWorld();
    sc.fog.near = R.dist; sc.fog.far = R.dist * 1.9 + 15;
    sunDir.lerp(SUN[R.view], still ? 1 : 1 - Math.exp(-dt * 3)).normalize(); sun.position.copy(R.at).addScaledVector(sunDir, 52); sun.target.position.copy(R.at);
    const moving = now < swapAt;
    for (const t of tiles) {
      const e = t.e, see = shown(t.i), dim = !S.blind && (S.partners ? !S.partners.has(t.i) : S.off.has(e.tier)), m = inOut((now - t.t0) / t.dur), birth = still ? 1 : back((now - t.born) / 620);
      t.base.lerpVectors(t.p0, t.p1, m); t.quat.slerpQuaternions(t.q0, t.q1, m);
      if (m > 0 && m < 1) t.base.y += Math.sin(Math.PI * m) * 1.1;
      const hTo = see ? TIERS[e.tier].height : BLANK.height, liftTo = t.i === S.cur ? Math.max(.26, .78 - t.h) : t.i === hover ? .12 : 0;
      t.h += (hTo - t.h) * (still ? 1 : 1 - Math.exp(-dt * 11)); t.lift += (liftTo - t.lift) * (still ? 1 : 1 - Math.exp(-dt * 14));
      nn.set(0, 0, 1).applyQuaternion(t.quat);
      let off = t.h / 2 + t.lift - t.press - (1 - birth) * .9, side = 0;
      if (t.glass) off += .3 + (still ? 0 : Math.sin(now * .0013 + t.seed * 40) * .08);
      if (!still) {
        const dg = bump((now - t.dodgeAt) / 1500); if (dg) { off += dg * 1.25; side += dg * .55 * (t.seed > .5 ? 1 : -1); }
        const sh = (now - t.shakeAt) / 1000; if (sh > 0 && sh < .7) side += Math.sin(sh * 46) * .075 * (1 - sh / .7);
        if (ripple) { const rt2 = (now - ripple.t0) / 1000, d = t.base.distanceTo(ripple.o); off += Math.exp(-Math.pow((d - rt2 * 13) / 1.5, 2)) * .55 * Math.max(0, 1 - rt2 / 1.9); }
      }
      t.mesh.position.copy(t.base).addScaledVector(nn, off); if (M && (t.i === M.a || t.i === M.b)) mixPose(t, now); if (side) t.mesh.position.addScaledVector(ax.set(1, 0, 0).applyQuaternion(t.quat), side);
      t.mesh.quaternion.copy(t.quat);
      const wb = (now - t.wobbleAt) / 1000; if (!still && wb > 0 && wb < 1.1) t.mesh.quaternion.multiply(qa.setFromAxisAngle(ax.set(0, 1, 0), Math.sin(wb * 17) * .2 * (1 - wb / 1.1)));
      // 104 to 118 blink out for a moment, now and then: they barely exist.
      const gone = e.brief && !still && hash(Math.floor(now / 95) * 1.7 + t.i * 31.3) > .965, grow = (dim ? .86 : 1) * Math.max(.001, birth);
      t.mesh.scale.set(grow, grow, t.h / .5); if (M && (t.i === M.a || t.i === M.b)) { t.mesh.quaternion.multiply(qa.setFromAxisAngle(ax.set(0, 1, 0), M.turn || 0)); t.mesh.scale.multiplyScalar(M.size ?? 1); }
      const op = dim ? (S.done ? .34 : .07) : gone ? .1 : 1; t.op = e.brief ? op : t.op + (op - t.op) * (still ? 1 : 1 - Math.exp(-dt * 16));
      const clear = t.glass || e.brief || t.op < .985; if (clear !== t.face.transparent) { t.face.transparent = clear; t.face.needsUpdate = true; }
      t.face.opacity = t.op; t.mesh.visible = t.op > .02 && birth > .01;
      // Glass plates have no body; neither does anything faded or blinked out.
      t.mesh.updateMatrix(); bodies.setMatrixAt(t.i, t.glass || t.op < .9 || !t.mesh.visible ? none : t.mesh.matrix);
      const flash = Math.exp(-Math.max(0, now - t.glowAt) / 330), heat = see && !dim && !t.glass && !gone && birth > .9 ? ({ yes: 0, maybe: .3, dont: .42, dead: .8 })[e.tier] : 0;
      t.face.emissiveIntensity = (see ? ({ yes: .14, maybe: .2, dont: .2, dead: .3 })[e.tier] + (e.tier === 'dead' && !still ? .09 * Math.sin(now * .002 + t.seed * 6) : 0) : .1) + flash * 1.1;
      t.face.roughness = t.rough - (t.rough - .06) * Math.exp(-Math.max(0, now - t.wetAt) / 1700);
      if (heat) { sz.setScalar(2.35 + (e.tier === 'dead' && !still ? .25 * Math.sin(now * .0021 + t.seed * 9) : 0)); mx.compose(pv.copy(t.base).addScaledVector(nn, .012), t.quat, sz); coals.setMatrixAt(t.i, mx); coals.setColorAt(t.i, cc.set(TIERS[e.tier].color).multiplyScalar(heat * .5)); } else coals.setMatrixAt(t.i, none);
    }
    if (ripple && now - ripple.t0 > 2000) ripple = null;
    bodies.instanceMatrix.needsUpdate = coals.instanceMatrix.needsUpdate = coals.instanceColor.needsUpdate = true;
    for (const p of props) { const want = p.view === R.view && !moving && !(p.view === 'verdicts' && portrait); p.on += ((want ? 1 : 0) - p.on) * (still ? 1 : 1 - Math.exp(-dt * (want ? 5 : 14))); p.mesh.visible = p.on > .01; p.mesh.traverse(o => { if (o.material) o.material.opacity = p.on; }); }
    stars.forEach(s => { s.material.opacity = props[0].on; s.visible = props[0].on > .02; });
    for (const [ring, i] of [[pickRing, S.cur], [hoverRing, hover === S.cur ? -1 : hover]]) {
      ring.visible = i >= 0 && tiles[i].op > .3; if (!ring.visible) continue; const t = tiles[i];
      ring.position.copy(t.mesh.position).addScaledVector(nn.set(0, 0, 1).applyQuaternion(t.quat), t.h / 2 + .02); ring.quaternion.copy(t.quat);
    }
    drawTongue(now); drawMix(now, dt); if (NP) sparks(now);
    // The big ghost rises out of the slab, then settles above it for good. Every slab that has killed you keeps one.
    const g = (now - ghost.at) / 1000, zoomed = R.dist / 34; ghost.m.visible = !still && g > 0 && g < 2.1; right.crossVectors(fw.set(0, 0, -1).applyQuaternion(cam.quaternion), cam.up).normalize();
    if (ghost.m.visible) { const t = tiles[ghost.i], fall = inOut((g - 1.05) / 1.05), big = 1.3 * zoomed * back(g / .35), s = big + (.7 - big) * fall;
      perch(t, pv); ghost.m.position.copy(pv).addScaledVector(cam.up, (1 - fall) * (.4 + out(g / 1.05) * 1.9 * zoomed)).addScaledVector(right, Math.sin(g * 5) * .2 * (1 - fall));
      ghost.m.material.opacity = Math.min(1, g * 6); ghost.m.scale.set(s, s * 1.1, 1); }
    // The other three faces pop out, say their piece and go: a hop for yes, a sway for maybe, a shudder for please don't.
    const q = (now - react.at) / 1000; react.m.visible = !still && q > 0 && q < 1.6;
    if (react.m.visible) { const t = tiles[react.i], s = 1.4 * zoomed * back(q / .3), hop = react.tier === 'yes' ? Math.abs(Math.sin(q * 7.5)) * .32 * clamp(1 - q / 1.3) : 0, sway = react.tier === 'maybe' ? Math.sin(q * 8) * .2 : react.tier === 'dont' ? Math.sin(q * 62) * .09 * clamp(1 - q * 1.6) : 0;
      perch(t, pv); react.m.position.copy(pv).addScaledVector(cam.up, .25 + out(q / .5) * .95 * zoomed + hop).addScaledVector(right, sway); react.m.material.rotation = react.tier === 'maybe' ? Math.sin(q * 8) * .18 : 0;
      react.m.material.opacity = Math.min(1, q * 8) * clamp((1.6 - q) / .35); react.m.scale.set(s, s * 1.1, 1); }
    for (const i of S.ghosts) { let m = haunts.get(i); if (!m) { m = spirit(true); haunts.set(i, m); } const t = tiles[i];
      m.visible = t.mesh.visible && !(ghost.m.visible && ghost.i === i); if (!m.visible) continue;
      perch(t, m.position).addScaledVector(cam.up, still ? 0 : Math.sin(now * .002 + t.seed * 20) * .06); m.material.opacity = .95; m.scale.set(.7, .77, 1); }
    for (const [i, m] of haunts) if (!S.ghosts.has(i)) m.visible = false;
    for (const l of labelSet) {
      pv.copy(l.at).project(cam); const on = !moving && pv.z < 1;
      l.el.style.opacity = on ? 1 : 0; l.el.style.left = ((pv.x + 1) / 2 * W).toFixed(1) + 'px'; l.el.style.top = ((1 - pv.y) / 2 * H).toFixed(1) + 'px';
    }
    ren.render(sc, cam);
  }

  /* ---------- size, pointer, keys ---------- */
  function resize() {
    W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight); ({ top: padT, bottom: padB, right: padR } = reserve());
    ren.setSize(W, H, false); cam.aspect = W / H; cam.setViewOffset(W, H, padR / 2, (padB - padT) / 2, W, H); cam.updateProjectionMatrix();
    if (R.view) { const was = portrait; portrait = tall(); if (R.view === 'verdicts' && was !== portrait) setView('verdicts', clock(), true); else { R.fit = fitDist(); R.distTo = R.fit * R.zoom; } }
  }
  const ray = new T.Raycaster(), ndc = new T.Vector2(), targets = [...faces, bodies];
  function pick(ev) {
    const b = cv.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top; ndc.set(x / b.width * 2 - 1, 1 - y / b.height * 2); ray.setFromCamera(ndc, cam);
    bodies.boundingSphere = null; // the slabs have moved since it was last worked out
    const hit = ray.intersectObjects(targets, false).map(h => h.object === bodies ? h.instanceId : h.object.userData.i).find(i => tiles[i].op > .3); if (hit !== undefined) return hit;
    let best = -1, near = ev.pointerType === 'touch' ? 30 : 0; for (const t of tiles) { if (t.op < .3) continue; pv.copy(t.mesh.position).project(cam); const d = Math.hypot((pv.x + 1) / 2 * b.width - x, (1 - pv.y) / 2 * b.height - y); if (d < near) { near = d; best = t.i; } } return best;
  }
  const fingers = new Map(); let drag = null, pinch = 0;
  const bound = () => { const c = CAM[R.view]; if (c.azLim) R.azTo = clamp(R.azTo, ...c.azLim); R.elTo = clamp(R.elTo, ...c.elLim); };
  cv.addEventListener('pointerdown', e => { fingers.set(e.pointerId, e); drag = { x: e.clientX, y: e.clientY, az: R.azTo, el: R.elTo, moved: false }; pinch = 0; if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e);
    if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) zoom(pinch / d); pinch = d; if (drag) drag.moved = true; return; }
    if (drag && fingers.size === 1) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 7) drag.moved = true;
      if (drag.moved && e.pointerType === 'touch' && close()) { slide(e.clientX - (drag.lx ?? drag.x), e.clientY - (drag.ly ?? drag.y)); drag.lx = e.clientX; drag.ly = e.clientY; R.idle = clock() + 6000; return; }
      if (drag.moved) { R.azTo = drag.az - dx * .0055; if (e.pointerType !== 'touch') R.elTo = drag.el + dy * .0045; bound(); R.idle = clock() + 6000; setHover(-1, e); }
    } else if (e.pointerType !== 'touch') setHover(pick(e), e);
  });
  const lift = e => { const d = drag; fingers.delete(e.pointerId); if (!fingers.size) drag = null; pinch = 0; return d; };
  cv.addEventListener('pointerup', e => { const d = lift(e); if (d && !d.moved) onPick(pick(e)); });
  cv.addEventListener('pointercancel', lift); cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') setHover(-1, e); });
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(Math.exp(e.deltaY * .0025)); }, { passive: false });
  function setHover(i, e) { if (i !== hover) { hover = i; cv.style.cursor = i >= 0 ? 'pointer' : ''; } onHover(i, e); }
  // Close up on a touch screen, one finger moves across the table instead of turning it.
  const close = () => R.zoom < .92 && R.view !== 'tower', sr = V(), su = V();
  function slide(dx, dy) { const k = 2 * R.dist * Math.tan(cam.fov * Math.PI / 360) / H; sr.setFromMatrixColumn(cam.matrixWorld, 0); su.setFromMatrixColumn(cam.matrixWorld, 1); R.atTo.addScaledVector(sr, -dx * k).addScaledVector(su, dy * k); R.box.clampPoint(R.atTo, R.atTo); }
  function zoom(f) { const was = close(); R.zoom = clamp(R.zoom * f, .3, 1.5); R.distTo = R.fit * R.zoom; R.idle = clock() + 6000; cv.style.touchAction = close() ? 'none' : ''; if (was && !close()) R.box.getCenter(R.atTo); }
  function reset() { const c = CAM[R.view]; R.zoom = 1; cv.style.touchAction = ''; R.box.getCenter(R.atTo); R.distTo = R.fit; R.azTo = R.view === 'tower' ? R.az : c.az; R.elTo = c.el; }
  // Bring your pick round to the front of the tower.
  function face(i) { if (R.view !== 'tower' || i < 0) return; const a = Math.atan2(tiles[i].p1.x, tiles[i].p1.z); R.azTo = R.az + Math.atan2(Math.sin(a - R.az), Math.cos(a - R.az)); R.idle = clock() + 6000; }

  let raf = 0, seen = true; const loop = () => { raf = 0; if (document.hidden || !seen) return; draw(performance.now()); raf = requestAnimationFrame(loop); }, wake = () => { if (!manual && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new ResizeObserver(() => { resize(); if (manual) draw(time); }).observe(stage);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  resize(); setView(S.view);
  // Build the tongue's and the ghosts' shaders now, so the first lick does not stutter.
  tongue.visible = ghost.m.visible = true; ren.compile(sc, cam); tongue.visible = ghost.m.visible = false; wake();
  // Where a slab is on the stage, in pixels: the middle of its face.
  const spot = i => { const t = tiles[i]; pv.copy(t.mesh.position).addScaledVector(nn.set(0, 0, 1).applyQuaternion(t.quat), t.h / 2).project(cam); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H]; };
  return { fuse, unfuse, shrug, setView: v => setView(v), refresh, refreshAll, lick, zoom, reset, face, resize, spot,
    step(ms = 16, n = 1) { for (let i = 0; i < n; i++) { time += ms / n; draw(time); } }, cam: R };
}
