// The 3D view. One slab per element, three arrangements of the same 118 slabs, and one tongue.
// A slab's colour and height are its answer. Gases float, liquids shine, radioactive ones shed sparks, and 104 to 118 flicker.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TIERS, ORDER } from './elements.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const BLANK = { face: '#2B3140', ink: '#C9D2E3', side: '#1B202C', height: .16 };
const GOLD = '#E8BB5C', FONT = '"Hanken Grotesk", "Helvetica Neue", Arial, sans-serif';
const PINK = new T.Color('#F0718F'), ASH = new T.Color('#77707C');
const lum = hex => { const c = [1, 3, 5].map(i => { const v = parseInt(hex.substr(i, 2), 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ink = hex => lum(hex) > .2 ? '#0A1020' : '#DCE9FF';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const inOut = t => (t = clamp(t)) < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const out = t => 1 - Math.pow(1 - clamp(t), 3);
const bump = t => t <= 0 || t >= 1 ? 0 : Math.pow(Math.sin(Math.PI * t), .8);
const hash = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const LYING = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2), FACING = new T.Quaternion();
const RING = [2, 8, 8, 18, 18, 32, 32];

export function makeScene({ stage, labels, E, S, still, manual, reserve, onPick, onHover, shown }) {
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const cv = ren.domElement; cv.setAttribute('aria-hidden', 'true'); stage.prepend(cv);
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 900), probe = cam.clone();
  sc.fog = new T.Fog(0x0B0D12, 40, 90); sc.add(cam);
  sc.add(new T.HemisphereLight(0xe4eaff, 0x1c2030, 1.5));
  const key = new T.DirectionalLight(0xffffff, 2.0); key.position.set(-7, 10, 9); key.target.position.set(0, 0, -30); cam.add(key, key.target);
  const rim = new T.DirectionalLight(0x8B5CF6, 1.1); rim.position.set(6, 5, -12); sc.add(rim);
  const aniso = ren.capabilities.getMaxAnisotropy();

  /* ---------- the slabs ---------- */
  const geo = new RoundedBoxGeometry(.92, .92, .5, 3, .07);
  { // Three draws a slab: sides, face, back. The face gets a flat picture of its own.
    const g = geo.groups.map(x => ({ ...x })), uv = geo.attributes.uv, p = geo.attributes.position; geo.clearGroups();
    geo.addGroup(0, g[4].start, 0); geo.addGroup(g[4].start, g[4].count, 1); geo.addGroup(g[5].start, g[5].count, 0);
    for (let i = g[4].start; i < g[4].start + g[4].count; i++) uv.setXY(i, p.getX(i) / .92 + .5, p.getY(i) / .92 + .5);
  }
  const tiles = E.map((e, i) => {
    const c = document.createElement('canvas'); c.width = c.height = 192;
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = aniso;
    const body = new T.MeshStandardMaterial({ roughness: .6, metalness: .1 });
    const face = new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .1, roughness: .5, metalness: .05 });
    const mesh = new T.Mesh(geo, [body, face]); mesh.userData.i = i; sc.add(mesh);
    return { i, e, mesh, body, face, tex, ctx: c.getContext('2d'), p0: V(), p1: V(), q0: new T.Quaternion(), q1: new T.Quaternion(), t0: -1e9, dur: 1, base: V(), quat: new T.Quaternion(),
      h: BLANK.height, lift: 0, press: 0, op: 1, glowAt: -1e9, wetAt: -1e9, shakeAt: -1e9, wobbleAt: -1e9, dodgeAt: -1e9, seed: hash(i + 1) };
  });
  const meshes = tiles.map(t => t.mesh);
  function paint(t) {
    const c = t.ctx, e = t.e, see = shown(t.i), col = see ? TIERS[e.tier].color : BLANK.face, fg = see ? ink(col) : BLANK.ink;
    c.globalAlpha = 1; c.fillStyle = col; c.fillRect(0, 0, 192, 192);
    c.strokeStyle = see && e.tier === 'yes' ? 'rgba(160,190,255,.30)' : 'rgba(255,255,255,.20)'; c.lineWidth = 3; c.beginPath(); c.roundRect(10, 10, 172, 172, 15); c.stroke();
    c.fillStyle = fg; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.font = `600 33px ${FONT}`; c.globalAlpha = .82; c.fillText(e.n, 23, 52);
    c.globalAlpha = 1; c.textAlign = 'center'; c.font = `700 ${e.sym.length > 1 ? 84 : 94}px ${FONT}`; c.fillText(e.sym, 96, 146);
    if (S.licked.has(t.i)) { c.fillStyle = GOLD; c.beginPath(); c.arc(160, 36, 11, 0, 7); c.fill(); c.strokeStyle = 'rgba(10,16,32,.55)'; c.lineWidth = 3; c.stroke(); }
    t.tex.needsUpdate = true;
    t.body.color.set(see ? col : BLANK.side); if (see) t.body.color.multiplyScalar(e.tier === 'yes' ? .8 : .62);
    const wet = e.phase === 'l'; t.rough = wet ? .12 : .5; t.face.metalness = wet && e.sym === 'Hg' ? .55 : .05; t.body.roughness = wet ? .2 : .6; t.body.metalness = wet && e.sym === 'Hg' ? .6 : .1;
  }
  const refresh = i => paint(tiles[i]), refreshAll = () => tiles.forEach(paint);
  refreshAll(); if (document.fonts && document.fonts.load) document.fonts.load(`700 84px ${FONT}`).then(refreshAll, () => {});

  // The two stars that mark where the long rows belong, and the gold frame around your pick.
  const stars = ['*', '**'].map((s, k) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.strokeStyle = '#4A5E82'; x.lineWidth = 3; x.setLineDash([9, 8]); x.beginPath(); x.roundRect(8, 8, 112, 112, 12); x.stroke();
    x.fillStyle = '#8FA3C4'; x.font = `600 54px ${FONT}`; x.textAlign = 'center'; x.fillText(s, 64, 92);
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(new T.PlaneGeometry(.92, .92), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.quaternion.copy(LYING); m.position.set(2 - 8.5, .02, 5 + k - 4.275); sc.add(m); return m;
  });
  const frame = (color, opacity) => {
    const s = new T.Shape(), hole = new T.Path(), rr = (p, w, r) => { const a = w / 2; p.moveTo(-a + r, -a); p.lineTo(a - r, -a); p.quadraticCurveTo(a, -a, a, -a + r); p.lineTo(a, a - r); p.quadraticCurveTo(a, a, a - r, a); p.lineTo(-a + r, a); p.quadraticCurveTo(-a, a, -a, a - r); p.lineTo(-a, -a + r); p.quadraticCurveTo(-a, -a, -a + r, -a); };
    rr(s, 1.09, .13); rr(hole, .955, .085); s.holes.push(hole);
    const m = new T.Mesh(new T.ShapeGeometry(s, 6), new T.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: T.DoubleSide, fog: false })); m.visible = false; m.renderOrder = 3; sc.add(m); return m;
  };
  const pickRing = frame(GOLD, 1), hoverRing = frame('#FFFFFF', .5);

  /* ---------- three arrangements ---------- */
  let portrait = false, labelSet = [];
  function arrange(view) {
    const pos = [], quat = [], box = new T.Box3(), marks = [];
    if (view === 'table') {
      const z = r => (r < 7 ? r : r + .55) - 4.275;
      E.forEach((e, i) => { pos[i] = V(e.col - 8.5, 0, z(e.row)); quat[i] = LYING; });
      marks.push({ html: 'Lanthanides', at: V(-6.2, 0, z(7)), side: 'left' }, { html: 'Actinides', at: V(-6.2, 0, z(8)), side: 'left' });
      box.set(V(-9, 0, -4.8), V(9, .6, 4.8));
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
        groups.forEach((g, k) => { const w = wide[k], cx = x + w / 2; marks.push({ html: `<b>${g.length}</b>${TIERS[ORDER[k]][W < 700 ? 'short' : 'label']}`, at: V(cx, -6.25, 0), side: 'under' });
          g.forEach((i, j) => { pos[i] = V(x + .5 + j % w, Math.floor(j / w) - 5.5, 0); quat[i] = FACING; }); x += w + gap; });
        box.set(V(-total / 2, -7.6, 0), V(total / 2, 6.1, .6));
      }
    } else { // one ring per period, lined up on the first column
      E.forEach((e, i) => { const L = RING[e.period], r = Math.max(L / (2 * Math.PI), 1), a = 2 * Math.PI * (e.k + .5) / L;
        pos[i] = V(Math.sin(a) * r, (3 - e.period) * 1.1, Math.cos(a) * r); quat[i] = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a); });
      box.set(V(-5.7, -3.8, -5.7), V(5.7, 3.8, 5.7));
    }
    return { pos, quat, box, marks };
  }
  const CAM = { table: { az: 0, el: 1.08, azLim: [-1.2, 1.2], elLim: [.3, 1.5] }, verdicts: { az: -.3, el: .12, azLim: [-1.25, 1.25], elLim: [-.12, 1] }, tower: { az: .3, el: .24, azLim: null, elLim: [-.1, 1.1] } };
  const R = { az: 0, el: 1, dist: 40, azTo: 0, elTo: 1, distTo: 40, zoom: 1, fit: 40, at: V(), atTo: V(), box: new T.Box3(), pts: [], view: null, idle: 0 };
  const dir = (az, el, o = V()) => o.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  let W = 1, H = 1, padT = 0, padB = 0; const tall = () => W / Math.max(1, H - padT - padB) < .95;
  function fitDist() {
    const c = CAM[R.view], b = R.box, ctr = b.getCenter(V()), d = dir(c.az, c.el), xl = Math.max(.3, (W - 30) / W), yl = Math.max(.2, (H - padT - padB - 20) / H);
    probe.aspect = W / H; probe.fov = cam.fov; probe.updateProjectionMatrix();
    const pts = R.pts;
    let lo = 4, hi = 700;
    for (let k = 0; k < 26; k++) { const m = (lo + hi) / 2; probe.position.copy(ctr).addScaledVector(d, m); probe.lookAt(ctr); probe.updateMatrixWorld(); probe.matrixWorldInverse.copy(probe.matrixWorld).invert();
      pts.every(p => { const q = p.clone().project(probe); return Math.abs(q.x) <= xl && Math.abs(q.y) <= yl && q.z < 1; }) ? hi = m : lo = m; }
    return hi;
  }
  function setLabels(marks) {
    labels.textContent = ''; labelSet = marks.map(m => { const el = document.createElement('span'); el.className = 'lb ' + m.side; el.innerHTML = m.html; labels.append(el); return { el, at: m.at }; });
  }
  function setView(view, now = clock(), snap = false) {
    const first = R.view === null, was = R.view; R.view = view; portrait = tall();
    const a = arrange(view), c = CAM[view];
    tiles.forEach((t, i) => { t.p0.copy(t.base); t.q0.copy(t.quat); t.p1.copy(a.pos[i]); t.q1.copy(a.quat[i]); t.dur = 1050; t.t0 = first || snap || still ? -1e9 : now + t.e.n * 4.5; });
    R.box.copy(a.box); // Fit the camera to the corners of every slab and to the room its labels need.
    R.pts = a.marks.map(m => m.side === 'under' ? m.at.clone().add(V(0, W < 700 ? -3.4 : -1.6, 0)) : m.side === 'left' ? m.at.clone().add(V(-2.6, 0, 0)) : m.at);
    a.pos.forEach((p, i) => { for (const x of [-.5, .5]) for (const y of [-.5, .5]) R.pts.push(V(x, y, .6).applyQuaternion(a.quat[i]).add(p)); }); R.fit = fitDist(); R.atTo.copy(a.box.getCenter(V()));
    if (was !== view) { R.azTo = c.az; R.elTo = c.el; R.zoom = 1; if (view !== 'tower') R.az = ((R.az + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; }
    R.distTo = R.fit * R.zoom;
    if (first || snap || still) { R.az = R.azTo; R.el = R.elTo; R.dist = R.distTo; R.at.copy(R.atTo); }
    setLabels(a.marks); labelsAt = now + (first || still ? 0 : 900);
  }
  let labelsAt = 0;

  /* ---------- the tongue ---------- */
  const SEG = 30, RAD = 14, tpos = new Float32Array((SEG + 1) * RAD * 3), tgeo = new T.BufferGeometry();
  tgeo.setAttribute('position', new T.BufferAttribute(tpos, 3));
  { const ix = []; for (let s = 0; s < SEG; s++) for (let r = 0; r < RAD; r++) { const a = s * RAD + r, b = s * RAD + (r + 1) % RAD, c = a + RAD, d = b + RAD; ix.push(a, c, b, b, c, d); } tgeo.setIndex(ix); }
  { // A darker groove down the middle and a darker underside, so it reads as a tongue and not a ribbon.
    const col = new Float32Array((SEG + 1) * RAD * 3);
    for (let i = 0; i <= SEG; i++) for (let r = 0; r < RAD; r++) { const p = r / RAD * 2 * Math.PI, top = Math.sin(p), g = top > 0 ? Math.exp(-Math.pow(Math.cos(p) / .24, 2)) : 0, v = 1 - .24 * g - (top < 0 ? .14 : 0) + .05 * i / SEG; col.set([v, v * (1 - .1 * g), v * (1 - .04 * g)], (i * RAD + r) * 3); }
    tgeo.setAttribute('color', new T.BufferAttribute(col, 3));
  }
  const tmat = new T.MeshPhysicalMaterial({ color: PINK.clone(), vertexColors: true, roughness: .4, clearcoat: .6, clearcoatRoughness: .25, side: T.DoubleSide, fog: false });
  const tongue = new T.Mesh(tgeo, tmat); tongue.frustumCulled = false; tongue.visible = false; tongue.renderOrder = 4; sc.add(tongue);
  const b0 = V(), b1 = V(), b2 = V(), b3 = V(), cp = V(), ct = V(), sd = V(), up = V(), fw = V(), rt = V(), cu = V(), nn = V(), uu = V(), kk = V(), tmp = V();
  const bez = (t, o) => { const m = 1 - t; return o.set(0, 0, 0).addScaledVector(b0, m * m * m).addScaledVector(b1, 3 * m * m * t).addScaledVector(b2, 3 * m * t * t).addScaledVector(b3, t * t * t); };
  const bezT = (t, o) => { const m = 1 - t; return o.set(0, 0, 0).addScaledVector(tmp.subVectors(b1, b0), 3 * m * m).addScaledVector(tmp.subVectors(b2, b1), 6 * m * t).addScaledVector(tmp.subVectors(b3, b2), 3 * t * t).normalize(); };
  let L = null; // the lick in progress
  function drawTongue(now) {
    if (!L) { tongue.visible = false; return; }
    const t = (now - L.t0) / 1000, tile = tiles[L.i], A = .3, B = L.tier === 'dont' ? .5 : L.tier === 'maybe' ? .8 : .68, C = L.tier === 'dead' ? 1.55 : L.tier === 'dont' ? .82 : B + .36;
    if (!L.done && t >= A + .1) { L.done = true; land(L, now); }
    if (t >= C) { L = null; tongue.visible = false; return; }
    const ext = t < A ? out(t / A) : t < B ? 1 : 1 - inOut((t - B) / (C - B)), s = clamp((t - A) / (B - A)) * (L.tier === 'dont' ? .55 : 1);
    cam.getWorldDirection(fw); rt.crossVectors(fw, cam.up).normalize(); cu.crossVectors(rt, fw);
    nn.set(0, 0, 1).applyQuaternion(tile.quat); uu.set(0, 1, 0).applyQuaternion(tile.quat);
    const d0 = R.dist * .46, drop = d0 * Math.tan(cam.fov * Math.PI / 360) * (1 + (padB - padT) / H) + 1.3;
    b0.copy(cam.position).addScaledVector(fw, d0).addScaledVector(cu, -drop);
    kk.copy(tile.base).addScaledVector(nn, tile.h + .09).addScaledVector(uu, -.34 + .68 * inOut(s));
    b3.copy(b0).addScaledVector(fw, .6).lerp(kk, ext);
    const dead = L.tier === 'dead' && L.done, after = dead ? (t - A - .1) : 0;
    if (L.tier === 'dont' && L.done) b3.addScaledVector(rt, Math.sin(t * 70) * .1 * clamp(1 - (t - A - .1) * 3));
    if (dead) b3.addScaledVector(rt, Math.sin(t * 90) * .12 * clamp(1 - after * 2.5)).addScaledVector(cu, -after * after * 2.2);
    const len = b0.distanceTo(b3);
    b1.copy(b0).lerp(b3, .34).addScaledVector(cu, len * .11);
    b2.copy(b3).addScaledVector(nn, len * .2 * ext).addScaledVector(uu, -len * .07).addScaledVector(cu, dead ? -after * 3 : 0);
    tmat.color.copy(PINK).lerp(ASH, dead ? clamp(after * 4) : 0);
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG; bez(u, cp); bezT(u, ct);
      sd.copy(rt).addScaledVector(ct, -rt.dot(ct)).normalize(); up.crossVectors(sd, ct);
      const tip = u < .88 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((u - .88) / .12, 2))), tk = u < .92 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((u - .92) / .08, 2)));
      const a = Math.max(.002, .5 * (.78 + .2 * u + .1 * Math.sin(Math.PI * u)) * tip), b = Math.max(.002, (.25 - .1 * u) * tk);
      for (let r = 0; r < RAD; r++) {
        const p = r / RAD * 2 * Math.PI, x = a * Math.cos(p); let y = b * Math.sin(p); if (y > 0) y -= .5 * b * Math.exp(-Math.pow(x / (.22 * a), 2));
        const o = (i * RAD + r) * 3; tpos[o] = cp.x + sd.x * x + up.x * y; tpos[o + 1] = cp.y + sd.y * x + up.y * y; tpos[o + 2] = cp.z + sd.z * x + up.z * y;
      }
    }
    tgeo.attributes.position.needsUpdate = true; tgeo.computeVertexNormals(); tongue.visible = ext > .015;
    tile.press = !tile.e.phase.startsWith('g') && t > A && t < B ? .05 : 0;
  }

  /* ---------- what a lick does ---------- */
  let ripple = null;
  const ghost = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 160; const x = c.getContext('2d');
    x.fillStyle = '#F4F1EA'; x.beginPath(); x.moveTo(20, 150); x.lineTo(20, 62); x.arc(64, 62, 44, Math.PI, 0); x.lineTo(108, 150);
    x.quadraticCurveTo(97, 132, 86, 150); x.quadraticCurveTo(75, 132, 64, 150); x.quadraticCurveTo(53, 132, 42, 150); x.quadraticCurveTo(31, 132, 20, 150); x.fill();
    x.fillStyle = '#0A1020'; x.beginPath(); x.ellipse(48, 60, 7, 10, 0, 0, 7); x.ellipse(80, 60, 7, 10, 0, 0, 7); x.fill();
    x.fillStyle = '#F0718F'; x.beginPath(); x.roundRect(55, 84, 18, 26, 9); x.fill();
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const m = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, fog: false, opacity: 0 })); m.scale.set(1.15, 1.44, 1); m.visible = false; m.renderOrder = 5; sc.add(m);
    return { m, at: -1e9, from: V() };
  })();
  function land(l, now) {
    const t = tiles[l.i]; l.cb(); t.glowAt = now; t.wetAt = now;
    if (l.tier === 'maybe') t.wobbleAt = now;
    if (l.tier === 'dont') t.shakeAt = now;
    if (l.tier === 'dead') { ripple = { o: t.base.clone(), t0: now }; ghost.at = now; ghost.from.copy(t.base).addScaledVector(nn.set(0, 0, 1).applyQuaternion(t.quat), t.h + .5); stage.classList.remove('zap'); void stage.offsetWidth; stage.classList.add('zap'); }
  }
  function lick(i, cb) {
    const now = clock(), e = E[i];
    if (L) { tiles[L.i].press = 0; if (!L.done) { L.done = true; land(L, now); } }
    if (still) { cb(); tiles[i].glowAt = now; return; }
    if (R.view === 'tower') { const a = Math.atan2(tiles[i].p1.x, tiles[i].p1.z); R.azTo = R.az + Math.atan2(Math.sin(a - R.az), Math.cos(a - R.az)) * .92; }
    if (e.phase === 'g') tiles[i].dodgeAt = now + 120;
    L = { i, tier: e.tier, t0: now, cb, done: false }; R.idle = now + 6000;
  }

  /* ---------- sparks off the radioactive ones ---------- */
  const hot = tiles.filter(t => t.e.hot), NP = still ? 0 : 260, pp = new Float32Array(NP * 3), pc = new Float32Array(NP * 3), pgeo = new T.BufferGeometry();
  pgeo.setAttribute('position', new T.BufferAttribute(pp, 3)); pgeo.setAttribute('color', new T.BufferAttribute(pc, 3));
  const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.4, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); })();
  const points = new T.Points(pgeo, new T.PointsMaterial({ size: .21, map: dot, vertexColors: true, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); points.frustumCulled = false; sc.add(points);
  const pcol = new T.Color();
  function sparks(now) {
    for (let j = 0; j < NP; j++) {
      const t = hot[j % hot.length], life = (now * .00042 * (.6 + hash(j) * .8) + hash(j + 500)) % 1, see = shown(t.i) && t.op > .3 ? 1 - life : 0;
      nn.set(0, 0, 1).applyQuaternion(t.quat); kk.set(hash(j + 9) - .5, hash(j + 77) - .5, 0).multiplyScalar(.7).applyQuaternion(t.quat);
      tmp.copy(t.mesh.position).addScaledVector(nn, t.h / 2 + life * 1.5).add(kk);
      pp[j * 3] = tmp.x; pp[j * 3 + 1] = tmp.y; pp[j * 3 + 2] = tmp.z;
      pcol.set(TIERS[t.e.tier].color).multiplyScalar(see * .9); pc[j * 3] = pcol.r; pc[j * 3 + 1] = pcol.g; pc[j * 3 + 2] = pcol.b;
    }
    pgeo.attributes.position.needsUpdate = true; pgeo.attributes.color.needsUpdate = true;
  }

  /* ---------- one frame ---------- */
  let time = 0, last = 0, hover = -1; const clock = () => manual ? time : performance.now();
  const qa = new T.Quaternion(), ax = V(), pv = V();
  function draw(now) {
    const dt = Math.min(manual ? 9 : .05, Math.max(0, (now - last) / 1000)); last = now; const k = still ? 1 : 1 - Math.exp(-dt * 7), c = CAM[R.view];
    if (R.view === 'tower' && !still && now > R.idle && S.cur < 0 && !L) R.azTo += dt * .13;
    R.az += (R.azTo - R.az) * k; R.el += (R.elTo - R.el) * k; R.dist += (R.distTo - R.dist) * k; R.at.lerp(R.atTo, k);
    cam.position.copy(R.at).addScaledVector(dir(R.az, R.el, pv), R.dist); cam.lookAt(R.at); cam.updateMatrixWorld();
    sc.fog.near = R.dist; sc.fog.far = R.dist * 1.9 + 15;
    const moving = now < labelsAt;
    for (const t of tiles) {
      const e = t.e, see = shown(t.i), dim = S.off.has(e.tier) && !S.blind, m = inOut((now - t.t0) / t.dur);
      t.base.lerpVectors(t.p0, t.p1, m); t.quat.slerpQuaternions(t.q0, t.q1, m);
      if (m > 0 && m < 1) t.base.y += Math.sin(Math.PI * m) * 1.1;
      const hTo = see ? TIERS[e.tier].height : BLANK.height, liftTo = t.i === S.cur ? Math.max(.24, .74 - t.h) : t.i === hover ? .1 : 0;
      t.h += (hTo - t.h) * (still ? 1 : 1 - Math.exp(-dt * 11)); t.lift += (liftTo - t.lift) * (still ? 1 : 1 - Math.exp(-dt * 14));
      nn.set(0, 0, 1).applyQuaternion(t.quat);
      let off = t.h / 2 + t.lift - t.press, side = 0;
      if (e.phase === 'g') off += .26 + (still ? 0 : Math.sin(now * .0013 + t.seed * 40) * .07);
      if (!still) {
        const dg = bump((now - t.dodgeAt) / 1500); if (dg) { off += dg * 1.25; side += dg * .55 * (t.seed > .5 ? 1 : -1); }
        const sh = (now - t.shakeAt) / 1000; if (sh > 0 && sh < .7) side += Math.sin(sh * 46) * .075 * (1 - sh / .7);
        if (ripple) { const rt2 = (now - ripple.t0) / 1000, d = t.base.distanceTo(ripple.o); off += Math.exp(-Math.pow((d - rt2 * 13) / 1.5, 2)) * .5 * Math.max(0, 1 - rt2 / 1.9); if (rt2 > 2) ripple = null; }
      }
      t.mesh.position.copy(t.base).addScaledVector(nn, off); if (side) t.mesh.position.addScaledVector(ax.set(1, 0, 0).applyQuaternion(t.quat), side);
      t.mesh.quaternion.copy(t.quat);
      const wb = (now - t.wobbleAt) / 1000; if (!still && wb > 0 && wb < 1.1) t.mesh.quaternion.multiply(qa.setFromAxisAngle(ax.set(0, 1, 0), Math.sin(wb * 17) * .2 * (1 - wb / 1.1)));
      const grow = dim ? .86 : 1; t.mesh.scale.set(grow, grow, t.h / .5);
      let op = dim ? .07 : e.phase === 'g' ? .56 : 1;
      if (e.brief && !dim && !still) { const f = Math.sin(now * .0031 + t.seed * 90) * Math.sin(now * .0077 + t.seed * 30); op *= f > .55 ? .3 : 1; }
      t.op += (op - t.op) * (still ? 1 : 1 - Math.exp(-dt * 16));
      const clear = t.op < .985 || e.brief || e.phase === 'g'; if (clear !== t.face.transparent) { t.face.transparent = t.body.transparent = clear; t.face.needsUpdate = t.body.needsUpdate = true; }
      t.face.opacity = t.body.opacity = t.op; t.mesh.visible = t.op > .02;
      const flash = Math.exp(-Math.max(0, now - t.glowAt) / 330);
      t.face.emissiveIntensity = (see ? ({ yes: .12, maybe: .22, dont: .24, dead: .34 })[e.tier] + (e.tier === 'dead' && !still ? .1 * Math.sin(now * .002 + t.seed * 6) : 0) : .08) + flash * 1.1;
      t.face.roughness = t.rough - (t.rough - .1) * Math.exp(-Math.max(0, now - t.wetAt) / 1700);
    }
    const tableness = R.view === 'table' ? (moving ? 0 : 1) : 0; stars.forEach(s => { s.material.opacity += (tableness - s.material.opacity) * (still ? 1 : .12); s.visible = s.material.opacity > .02; });
    for (const [ring, i] of [[pickRing, S.cur], [hoverRing, hover === S.cur ? -1 : hover]]) {
      ring.visible = i >= 0 && tiles[i].op > .3; if (!ring.visible) continue; const t = tiles[i];
      ring.position.copy(t.mesh.position).addScaledVector(nn.set(0, 0, 1).applyQuaternion(t.quat), t.h / 2 + .015); ring.quaternion.copy(t.quat);
    }
    drawTongue(now); if (NP) sparks(now);
    const g = (now - ghost.at) / 1000; ghost.m.visible = g > 0 && g < 1.9;
    if (ghost.m.visible) { ghost.m.position.copy(ghost.from).addScaledVector(cam.up, g * 1.7).addScaledVector(rt.crossVectors(fw.set(0, 0, -1).applyQuaternion(cam.quaternion), cam.up), Math.sin(g * 5) * .16); ghost.m.material.opacity = Math.min(1, g * 5) * clamp((1.9 - g) / .7); const z = R.dist / 34; ghost.m.scale.set(1.15 * z, 1.44 * z, 1); }
    for (const l of labelSet) {
      pv.copy(l.at).project(cam); const on = !moving && pv.z < 1;
      l.el.style.opacity = on ? 1 : 0; l.el.style.left = ((pv.x + 1) / 2 * W).toFixed(1) + 'px'; l.el.style.top = ((1 - pv.y) / 2 * H).toFixed(1) + 'px';
    }
    ren.render(sc, cam);
  }

  /* ---------- size, pointer, keys ---------- */
  function resize() {
    W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight); ({ top: padT, bottom: padB } = reserve());
    ren.setSize(W, H, false); cam.aspect = W / H; cam.setViewOffset(W, H, 0, (padB - padT) / 2, W, H); cam.updateProjectionMatrix();
    if (R.view) { const was = portrait; portrait = tall(); if (R.view === 'verdicts' && was !== portrait) setView('verdicts', clock(), true); else { R.fit = fitDist(); R.distTo = R.fit * R.zoom; } }
  }
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  function pick(ev) {
    const b = cv.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top; ndc.set(x / b.width * 2 - 1, 1 - y / b.height * 2); ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(meshes, false).find(h => tiles[h.object.userData.i].op > .3); if (hit) return hit.object.userData.i;
    if (ev.pointerType !== 'touch') return -1;
    let best = -1, near = 30; for (const t of tiles) { if (t.op < .3) continue; pv.copy(t.mesh.position).project(cam); const d = Math.hypot((pv.x + 1) / 2 * b.width - x, (1 - pv.y) / 2 * b.height - y); if (d < near) { near = d; best = t.i; } } return best;
  }
  const fingers = new Map(); let drag = null, pinch = 0;
  const bound = () => { const c = CAM[R.view]; if (c.azLim) R.azTo = clamp(R.azTo, ...c.azLim); R.elTo = clamp(R.elTo, ...c.elLim); };
  cv.addEventListener('pointerdown', e => { fingers.set(e.pointerId, e); drag = { x: e.clientX, y: e.clientY, az: R.azTo, el: R.elTo, moved: false }; pinch = 0; if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e);
    if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) zoom(pinch / d); pinch = d; if (drag) drag.moved = true; return; }
    if (drag && fingers.size === 1) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 7) drag.moved = true;
      if (drag.moved) { R.azTo = drag.az - dx * .0055; if (e.pointerType !== 'touch') R.elTo = drag.el + dy * .0045; bound(); R.idle = clock() + 6000; setHover(-1, e); }
    } else if (e.pointerType !== 'touch') setHover(pick(e), e);
  });
  const lift = e => { const d = drag; fingers.delete(e.pointerId); if (!fingers.size) drag = null; pinch = 0; return d; };
  cv.addEventListener('pointerup', e => { const d = lift(e); if (d && !d.moved) onPick(pick(e)); });
  cv.addEventListener('pointercancel', lift); cv.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') setHover(-1, e); });
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(Math.exp(e.deltaY * .0025)); }, { passive: false });
  function setHover(i, e) { if (i !== hover) { hover = i; cv.style.cursor = i >= 0 ? 'pointer' : ''; } onHover(i, e); }
  function zoom(f) { R.zoom = clamp(R.zoom * f, .3, 1.5); R.distTo = R.fit * R.zoom; R.idle = clock() + 6000; }
  function reset() { const c = CAM[R.view]; R.zoom = 1; R.distTo = R.fit; R.azTo = R.view === 'tower' ? R.az : c.az; R.elTo = c.el; }
  // Bring your pick round to the front of the tower.
  function face(i) { if (R.view !== 'tower' || i < 0) return; const a = Math.atan2(tiles[i].p1.x, tiles[i].p1.z); R.azTo = R.az + Math.atan2(Math.sin(a - R.az), Math.cos(a - R.az)); R.idle = clock() + 6000; }

  let raf = 0, seen = true; const loop = () => { raf = 0; if (document.hidden || !seen) return; draw(performance.now()); raf = requestAnimationFrame(loop); }, wake = () => { if (!manual && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new ResizeObserver(() => { resize(); if (manual) draw(time); }).observe(stage);
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { seen = es[0].isIntersecting; wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake);
  resize(); setView(S.view);
  // Build the tongue's and the ghost's shaders now, so the first lick does not stutter.
  tongue.visible = ghost.m.visible = true; ren.compile(sc, cam); tongue.visible = ghost.m.visible = false; wake();
  // Where a slab is on the stage, in pixels: the middle of its face.
  const spot = i => { const t = tiles[i]; pv.copy(t.mesh.position).addScaledVector(nn.set(0, 0, 1).applyQuaternion(t.quat), t.h / 2).project(cam); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H]; };
  return { setView: v => setView(v), refresh, refreshAll, lick, zoom, reset, face, resize, spot,
    step(ms = 16, n = 1) { for (let i = 0; i < n; i++) { time += ms / n; draw(time); } }, cam: R };
}
