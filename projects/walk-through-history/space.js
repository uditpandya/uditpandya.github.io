// One place to stand, and nine photographs that fill the circle round it.
// Each photograph is bent to its depth, seen from the point its camera stood at, so from the middle it looks exactly as it was taken. Turn all the way round, move in toward anything, or pull back until the whole ring hangs in front of you.
import * as T from 'three';
const RAD = Math.PI / 180, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), FLOOR = -.46;
const VS = `
  uniform sampler2D depth; uniform vec2 L; uniform float tanx, tany, S, open, back, flip; varying vec2 vUv; varying float vD, vH;
  void main() { vUv = uv; vec3 t = texture2D(depth, uv).rgb; float z = S / exp(mix(L.x, L.y, back > .5 ? t.g : t.r)); z = mix(1.0, z, open); if (back > .5) z *= 1.0015;
    vec3 q = vec3((uv.x * 2.0 - 1.0) * tanx * z, (uv.y * 2.0 - 1.0) * tany * z, -z); vH = q.y; if (flip > .5) q.y = ${(2 * FLOOR).toFixed(3)} - q.y;
    vec4 p = modelViewMatrix * vec4(q, 1.0); vD = -p.z; gl_Position = projectionMatrix * p; }`;
const FS = `
  uniform sampler2D map, depth; uniform float whole, gone, near, time, grain, tone, asp, lum, mirror, flip; uniform vec2 res; varying vec2 vUv; varying float vD, vH;
  float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  void main() {
    vec4 c = texture2D(map, vUv); float a = whole > .5 ? texture2D(depth, vUv).b : c.a;
    a = clamp((a - .5) / max(fwidth(a), .02) + .5, 0.0, 1.0);
    a *= smoothstep(near * .45, near, vD);                                       // walk through what is close, do not bump into it
    vec2 g = vUv * vec2(asp, 1.0); float w = .5 * n(g * 14.0) + .3 * n(g * 47.0) + .2 * h(floor(g * 620.0));
    a *= 1.0 - smoothstep(-.05, .05, gone * 1.12 - w - .04);                      // a picture comes and goes the way silver does on a plate: in grains
    if (a < .02) discard;
    vec3 k = c.rgb; float y = dot(k, vec3(.299, .587, .114));
    k = mix(k, y * vec3(1.075, 1.0, .885), tone); k = mix(k, k * k * (3.0 - 2.0 * k), .42);
    vec2 e = min(vUv, 1.0 - vUv) * vec2(asp, 1.0); float edge = min(e.x, e.y) + (n(g * 22.0) - .5) * .03 + (n(g * 90.0) - .5) * .012; k *= smoothstep(-.004, .055, edge);
    k *= lum; if (flip > .5) k *= mirror * smoothstep(.22, -.42, vH);
    vec2 s = gl_FragCoord.xy / res; float v = length((s - .5) * vec2(1.0, .9)); k *= 1.0 - .4 * smoothstep(.36, .86, v);
    k += (h(gl_FragCoord.xy + floor(time * 14.0) * 17.0) - .5) * grain * min(1.0, lum) * (1.0 - .5 * y);
    gl_FragColor = vec4(k, a); }`;

export function makeSpace({ host, pad, meta, base, order, small, still, onFrame, onRoom, onTap, onMove }) {
  const ren = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', alpha: false });
  let dpr = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2); ren.setPixelRatio(dpr); ren.outputColorSpace = T.LinearSRGBColorSpace; ren.setClearColor(0x0a0806, 1); host.prepend(ren.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .004, 60), maxTex = Math.min(ren.capabilities.maxTextureSize, small ? 2400 : 4096), planes = new Map();
  let W = 1, H = 1, t = 0, dead = false;
  const image = async n => { const im = new Image(); im.src = `${base}img/${n}.webp`; await im.decode(); return im; };
  const tex = (im, color) => { if (color && im.naturalWidth > maxTex) { const c = document.createElement('canvas'); c.width = maxTex; c.height = Math.round(maxTex * im.naturalHeight / im.naturalWidth); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); im = c; }
    const x = new T.Texture(im); x.colorSpace = T.NoColorSpace; x.premultiplyAlpha = false; if (color) x.anisotropy = Math.min(8, ren.capabilities.getMaxAnisotropy()); else { x.generateMipmaps = false; x.minFilter = x.magFilter = T.LinearFilter; } x.needsUpdate = true; return x; };
  const plane = (w, asp) => { const h = Math.max(2, Math.round(w / asp)), k = w + 'x' + h; if (!planes.has(k)) { const g = new T.PlaneGeometry(1, 1, w, h); g.deleteAttribute('normal'); planes.set(k, g); } return planes.get(k); };
  const time = { value: 0 }, res = { value: new T.Vector2(1, 1) }, mirror = { value: 0 }, open = { value: 1 };

  /* the ring */
  let th = 0; const rooms = order.map((pic, i) => {
    const m = meta[pic], w = m.fov * RAD; if (i) th += (meta[order[i - 1]].fov * RAD + w) / 2; const n = m.n, d = new Float32Array(n * n); for (let k = 0; k < n * n; k++) d[k] = Math.exp(m.l0 + (m.l1 - m.l0) * parseInt(m.grid.slice(k * 2, k * 2 + 2), 16) / 255);
    const inv = (u, v) => d[Math.floor(clamp(v, 0, .999) * n) * n + Math.floor(clamp(u, 0, .999) * n)], mids = []; for (let a = .3; a < .9; a += .05) for (let b = .15; b < .9; b += .05) mids.push(inv(b, a)); mids.sort((a, b) => a - b); const S = mids[mids.length >> 1];
    const tanx = Math.tan(w / 2), tany = tanx * m.h / m.w, near = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let q = 9; for (let b = -4; b <= 4; b += 2) for (let a = -4; a <= 4; a += 2) q = Math.min(q, S / d[clamp(y + b, 0, n - 1) * n + clamp(x + a, 0, n - 1)]); near[y * n + x] = q; }
    const g = new T.Group(); g.rotation.y = -th; g.visible = false; scene.add(g);
    return { pic, i, th, w, tanx, tany, asp: m.w / m.h, S, inv, near: (u, v) => near[Math.floor(clamp(v, 0, .999) * n) * n + Math.floor(clamp(u, 0, .999) * n)], g, in: 0, load: null, big: 0, u: { L: { value: new T.Vector2(m.l0, m.l1) }, tanx: { value: tanx }, tany: { value: tany }, S: { value: S }, open, gone: { value: 1 }, near: { value: .3 * S / Math.exp(m.l1) }, time, grain: { value: .05 }, tone: { value: .5 }, asp: { value: m.w / m.h }, res, lum: { value: 1 }, mirror } };
  });
  const sheet = (r, map, depth, back, seg, flip = 0, whole = 0) => { const s = new T.Mesh(plane(seg, r.asp), new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { ...r.u, map: { value: map }, depth: { value: depth }, back: { value: back }, flip: { value: flip }, whole: { value: whole } }, side: T.DoubleSide, alphaToCoverage: true })); s.frustumCulled = false; s.renderOrder = back ? 0 : 1; s.visible = false; r.g.add(s); return s; };
  const light = r => r.load ??= Promise.all([image(r.pic + '-s'), image(r.pic + '-behind-s'), image(r.pic + '-depth-s')]).then(([a, b, c]) => { if (dead) return; const m = tex(a, true), e = tex(b, true), d = tex(c, false); [m, e, d].forEach(x => ren.initTexture(x)); r.s = [sheet(r, e, d, 1, small ? 110 : 150), sheet(r, m, d, 0, small ? 200 : 260)]; r.far = [sheet(r, m, d, 0, 8, 0, 1), sheet(r, m, d, 0, 8, 1, 1)]; r.ready = true; }).catch(e => { r.load = null; throw e; });
  // the full scan is only kept for the photograph you are facing and the ones beside it
  const full = r => { if (r.big) return; r.big = 1; Promise.all([image(r.pic), image(r.pic + '-behind'), image(r.pic + '-depth')]).then(x => { if (r.big === 1) { r.files = x; r.big = 2; } }, () => { r.big = 0; r.failed = (r.failed || 0) + 1; }); };
  const build = r => { const [a, b, c] = r.files; r.files = null; r.tex = [tex(a, true), tex(b, true), tex(c, false)]; r.tex.forEach(x => ren.initTexture(x)); r.f = [sheet(r, r.tex[1], r.tex[2], 1, small ? 180 : 256), sheet(r, r.tex[0], r.tex[2], 0, small ? 340 : 550)]; r.big = 3; };
  const shed = r => { if (r.f) { r.f.forEach(m => { r.g.remove(m); m.material.dispose(); }); r.tex.forEach(x => x.dispose()); r.f = r.tex = null; } r.files = null; r.big = 0; };

  /* a little dust, only out in the dark round the ring, so that pulling back has something to move through */
  const dust = (() => { const n = small ? 180 : 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = 1.25 + Math.random() * 2.6; p.set([Math.cos(a) * r, FLOOR + Math.random() * 1.7, Math.sin(a) * r], i * 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3));
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, px: { value: 1 } }, vertexShader: 'uniform float px; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = clamp(5.0 * px / -p.z, 1.0, 5.0 * px); }', fragmentShader: 'uniform float k; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.9, .76, .54) * k * smoothstep(.5, .0, d), 1.0); }' })); m.frustumCulled = false; m.visible = false; scene.add(m); return m; })();

  /* where you are: Y is the way you face, X is up and down, Z is how far in (up to 1) or out (down to -1) */
  let Y = 0, X = 0, Z = 0, gY = 0, gX = 0, gZ = 0, vY = 0, tw = null, cur = 0, reach = .5, calm = 0, hover = null, began = false; const lean = { x: 0, y: 0, tx: 0, ty: 0 };
  const tall = () => W / H < 1.05, tan0 = () => Math.max(Math.tan(20 * RAD), .36 / (W / H)), lens = z => tan0() * 4 ** -Math.max(z, 0), rout = () => Math.max(2.12, 1.28 / (tan0() * W / H)), rise = .8;
  const limit = z => Math.max(1.5, 24 - Math.atan(lens(z)) / RAD) * RAD, nearest = y => rooms.reduce((b, r) => Math.abs(wrap(r.th - y)) < Math.abs(wrap(b.th - y)) ? r : b), perPx = () => { const o = smooth(-Z), f = H / 2 / lens(Z); return (1 - o) / f + o * (rout() + 1) / f; };
  const uv = (y, x) => { const r = nearest(y), a = clamp(wrap(y - r.th), -r.w / 2, r.w / 2); return [r, (Math.tan(a) / r.tanx + 1) / 2, (1 - Math.tan(x) / Math.cos(a) / r.tany) / 2]; };
  const take = () => { if (tw) { const d = tw.done; tw = null; gY = Y; gX = X; gZ = Z; d(false); } }, free = () => { take(); onMove?.(); };
  const go = (b, { ms, turn = 0, hump, room } = {}) => new Promise(done => { take(); vY = 0; let dY = wrap(b.Y - Y); if (turn > 0 && dY < -.03) dY += 2 * Math.PI; if (turn < 0 && dY > .03) dY -= 2 * Math.PI; const far = Math.abs(dY);
    tw = { t: 0, ms: still ? 1 : ms ?? clamp(1250 + far * 1650 + Math.abs(b.Z - Z) * 1000, 1300, 4800), a: { Y, X, Z }, b: { Y: Y + dY, X: b.X, Z: b.Z }, hump: hump ?? (far > 1.25 ? .6 : Math.min(Z, b.Z) > .1 && far > .06 ? .16 : 0), done }; if (room != null) cur = room; });
  const home = (i, at, k = .4) => { const r = rooms[i]; return { Y: r.th + Math.atan((2 * at[0] - 1) * r.tanx) * k, X: clamp(Math.atan((1 - 2 * at[1]) * r.tany) * .3, -limit(0), limit(0)), Z: 0 }; };
  const spot = (i, s) => { const r = rooms[i], a = Math.atan((2 * s.at[0] - 1) * r.tanx), f = r.tanx * (s.zoom ?? .46) / (tall() ? .8 : Math.max(1.35, W / H)), z = clamp(Math.log(tan0() / f) / Math.log(4), .3, 1); return { Y: r.th + a + Math.atan(lens(z) * W / H * (s.side ?? 0)), X: clamp(Math.atan((1 - 2 * s.at[1]) * r.tany * Math.cos(a)), -limit(z), limit(z)), Z: z }; };
  const V = new T.Vector3(), O = new T.Vector3(), D = new T.Vector3(), R = new T.Vector3();
  const world = (i, u, v, flat) => { const r = rooms[i], z = flat ? 1 : 1 + (r.S / r.inv(u, v) - 1) * open.value, x = (2 * u - 1) * r.tanx * z, y = (1 - 2 * v) * r.tany * z, c = Math.cos(r.th), s = Math.sin(r.th); return V.set(x * c + z * s, y, x * s - z * c); };
  const screen = () => { const d = -O.copy(V).applyMatrix4(cam.matrixWorldInverse).z; V.project(cam); return { x: (V.x + 1) / 2 * W, y: (1 - V.y) / 2 * H, d }; };
  const ray = (cx, cy) => { const b = host.getBoundingClientRect(); return D.set((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2, .5).unproject(cam).sub(cam.position).normalize(); };
  const angles = (cx, cy) => { const d = ray(cx, cy); return { Y: Math.atan2(d.x, -d.z), X: Math.asin(d.y) }; };
  const hit = (cx, cy) => { if (Z > -.12) return nearest(angles(cx, cy).Y); const d = ray(cx, cy), o = cam.position; let best = null, bt = 99; for (const r of rooms) { if (r.u.gone.value > .5) continue; const c = Math.cos(r.th), s = Math.sin(r.th), dz = -d.x * s + d.z * c, oz = -o.x * s + o.z * c, k = (-1 - oz) / dz, x = o.x * c + o.z * s + k * (d.x * c + d.z * s), y = o.y + k * d.y; if (k > 0 && k < bt && Math.abs(x) < r.tanx && Math.abs(y) < r.tany + .12) { best = r; bt = k; } } return best; };

  // moving in heads for whatever is under the pointer; from outside the ring, for the photograph under it
  const zoom = (dz, cx, cy) => { free(); const a = gZ, b = clamp(a + dz, -1, 1); if (b === a) return false;
    if (a < 0 && dz > 0) { const r = (cx != null && hit(cx, cy)) || nearest(gY), f = clamp((Math.min(b, 0) - a) / -a); gY += wrap(r.th - gY) * f; gX *= 1 - f; }
    if (b > 0 && dz > 0 && cx != null) { const k = 1 - 4 ** -(b - Math.max(a, 0)), p = angles(cx, cy); gY += wrap(p.Y - gY) * k; gX += (p.X - gX) * k; }
    gZ = b; return true; };

  function tick(dt) {
    t += dt; const s = dt / 1000, e = k => still ? 1 : 1 - Math.exp(-s * k);
    if (tw) { const w = tw; w.t = Math.min(1, w.t + dt / w.ms); const k = w.t < .5 ? 4 * w.t ** 3 : 1 - (-2 * w.t + 2) ** 3 / 2, b = Math.sin(Math.PI * k); Y = w.a.Y + (w.b.Y - w.a.Y) * k; X = w.a.X + (w.b.X - w.a.X) * k; Z = w.a.Z + (w.b.Z - w.a.Z) * k - w.hump * b * b; gY = Y; gX = X; gZ = Z; if (w.t >= 1) { tw = null; gZ = Z; w.done(true); } calm = 0; }
    else { if (vY) { gY += vY * s; vY *= Math.exp(-s * 2.8); if (Math.abs(vY) < .003) vY = 0; } const l = limit(gZ); gX = clamp(gX, -l, l); Y += (gY - Y) * e(12); X += (gX - X) * e(12); Z += (gZ - Z) * e(7.5); calm = Math.abs(gY - Y) + Math.abs(gZ - Z) < .02 && !vY ? calm + dt : 0;
      const m = nearest(Y); if (m.i !== cur && Math.abs(wrap(m.th - Y)) < m.w / 2 - .035) { cur = m.i; onRoom?.(m.i); } }
    const o = smooth(-Z), z = smooth(Z), tn = lens(Z), q = t / 1000, sw = still ? 0 : 1, cy = Math.cos(Y), sy = Math.sin(Y), le = e(4.5); lean.x += (lean.tx - lean.x) * le; lean.y += (lean.ty - lean.y) * le;
    { const [r, u, v] = uv(Y, X); reach += (r.near(u, v) - reach) * e(4); }
    // in: along the line you are looking, never past the nearest thing in the way. out: back through the middle and up, until the ring is in front of you
    const go_ = reach * .22 * z; D.set(sy * Math.cos(X), Math.sin(X), -cy * Math.cos(X)); R.set(cy, 0, sy); const Ro = rout();
    cam.position.copy(D).multiplyScalar(go_); cam.position.x -= sy * Ro * o; cam.position.z += cy * Ro * o; cam.position.y += rise * o;
    const la = (lean.x * .024 + sw * Math.sin(q * .42) * .008) * (1 - o) * (1 - .45 * z) + lean.x * .3 * o, lb = (lean.y * .013 + sw * Math.sin(q * .31 + 1) * .004) * (1 - o) + lean.y * .14 * o; cam.position.addScaledVector(R, la); cam.position.y += lb;
    cam.rotation.set(X * (1 - o) - Math.atan((rise + .02) / (Ro + .62)) * o, -Y - la * o * .28, 0, 'YXZ'); cam.fov = 2 * Math.atan(tn) / RAD; const T_ = tall(), ox = T_ ? 0 : -.1 - .03 * z + .02 * o, oy = T_ ? .17 - .05 * o : -.012 * (1 - o); cam.setViewOffset(W, H, ox * W, oy * H, W, H); cam.updateMatrixWorld();
    open.value = began ? (1 - clamp(3.4 * o)) ** 3 : 0; mirror.value = o * .34; time.value = still ? 0 : q; ren.getDrawingBufferSize(res.value); dust.visible = o > .03; dust.material.uniforms.k.value = o * .5; dust.material.uniforms.px.value = dpr;
    const half = Math.atan(tn * W / H * 1.3) + .14;
    for (const r of rooms) { if (!r.ready) { if (r.g.visible) r.g.visible = false; continue; }
      r.in = Math.min(1, r.in + dt / (still ? 1 : 1300)); const a = Math.abs(wrap(r.th - Y)), side = Math.max(smooth((-Math.cos(a) * Ro * o - .42) / .4), smooth((a - 1.62) / .2) * smooth(o * 2 - .8)); r.u.gone.value = Math.max(1 - r.in, side);
      const near = 1 - .5 * smooth(Math.max(0, a - r.w / 2) / .34), far = (!hover || hover === r ? 1 : .62) * (1 - .9 * smooth((a - .95) / .62)); r.lit = (r.lit ?? 1) + ((near * (1 - o) + far * o) - (r.lit ?? 1)) * e(6); r.u.lum.value = r.lit;
      const on = r.u.gone.value < .99 && (o > .02 || a < half + r.w / 2), out = o > .42, big = r.big === 3 && !out && (r.i === cur || Z > .12); r.g.visible = on; if (!on) continue;
      r.far[0].visible = out; r.far[1].visible = o > .02; r.s[0].visible = r.s[1].visible = !out && !big; if (r.f) r.f[0].visible = r.f[1].visible = big; }
    ren.render(scene, cam);
    // bring in the full scan once you have stopped to look, and let go of the ones you have left behind
    if (calm > 260 || still) { const r = rooms[cur], n = rooms[(cur + 1) % rooms.length]; if (o < .3 && r.ready && (r.failed || 0) < 3) { if (r.big === 2) build(r); else full(r); if (!small && r.big === 3) { if (n.big === 2) build(n); else if ((n.failed || 0) < 3) full(n); } } for (const x of rooms) if (x.big && x !== r && (small || (x !== n && x.i !== (cur + rooms.length - 1) % rooms.length))) shed(x); }
    onFrame?.(dt);
  }

  /* hands: drag to turn, wheel or pinch to move in and out, double-click to go to something, tilt a phone to look round */
  const ptr = new Map(); let pinch = 0, moved = 0, downAt = 0, tapAt = 0, tapX = 0, est = 0, lastMove = 0, lastWheel = 0, held = false;
  host.addEventListener('pointerdown', e => { if (e.button > 0 || e.target.closest?.('button')) return; ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { host.setPointerCapture(e.pointerId); } catch { } if (ptr.size === 1) { moved = 0; downAt = performance.now(); vY = est = 0; } pinch = 0; });
  host.addEventListener('pointermove', e => { const p = ptr.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') { const b = host.getBoundingClientRect(); lean.tx = (e.clientX - b.left) / b.width * 2 - 1; lean.ty = 1 - (e.clientY - b.top) / b.height * 2; hover = Z < -.5 ? hit(e.clientX, e.clientY) : null; host.classList.toggle('pick', !!hover); } return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y, n = performance.now(); p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (ptr.size === 1) { if (moved < 6) return; host.classList.add('drag'); free(); const k = perPx(); gY -= dx * k; gX += dy * k * (1 - smooth(-Z)); est = est * .6 - dx * k / Math.max(.008, (n - lastMove) / 1000) * .4; lastMove = n; }
    else if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch > 8 && d > 8) zoom(Math.log(d / pinch) / Math.log(4) * 1.2, (a.x + b.x) / 2, (a.y + b.y) / 2); pinch = d; moved = 99; } });
  const lift = e => { if (!ptr.delete(e.pointerId)) return; pinch = 0; if (ptr.size) return; host.classList.remove('drag'); const n = performance.now(); if (moved > 6) { if (!still && n - lastMove < 70 && e.type === 'pointerup') vY = clamp(est, -3.2, 3.2); return; } if (e.type !== 'pointerup' || n - downAt > 450) return;
    const twice = n - tapAt < 340 && Math.abs(e.clientX - tapX) < 30; tapAt = twice ? 0 : n; tapX = e.clientX; onTap?.({ x: e.clientX, y: e.clientY, twice, room: hit(e.clientX, e.clientY)?.i ?? null }); };
  host.addEventListener('pointerup', lift); host.addEventListener('pointercancel', lift); host.addEventListener('pointerleave', () => { lean.tx = lean.ty = 0; hover = null; });
  pad.addEventListener('wheel', e => { if (scrollY > 4 && !e.ctrlKey) return; const u = e.deltaMode ? 20 : 1, dy = e.deltaY * u, dx = e.deltaX * u, n = performance.now(); if (n - lastWheel > 240) held = false; lastWheel = n;
    if (!e.ctrlKey && Math.abs(dx) > Math.abs(dy) * 1.3) { e.preventDefault(); free(); gY += dx * perPx() * .9; return; }
    if (gZ <= -1 && dy > 0 && !e.ctrlKey) { if (held) e.preventDefault(); return; }      // already as far out as it goes: let the page move on
    e.preventDefault(); held = true; zoom(clamp(-dy / (e.ctrlKey ? 240 : 950), -.24, .24), e.clientX, e.clientY); }, { passive: false });
  let tilt = null, was = null; const qe = new T.Euler(), qa = new T.Quaternion(), qb = new T.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), qc = new T.Quaternion(), ax = new T.Vector3(0, 0, 1), fv = new T.Vector3();
  const motion = async on => { if (tilt) { removeEventListener('deviceorientation', tilt); tilt = null; } if (!on) return false; const E = window.DeviceOrientationEvent; if (E?.requestPermission && await E.requestPermission().catch(() => 'no') !== 'granted') return false; was = null;
    tilt = e => { if (e.alpha == null) return; qa.setFromEuler(qe.set(e.beta * RAD, e.alpha * RAD, -e.gamma * RAD, 'YXZ')).multiply(qb).multiply(qc.setFromAxisAngle(ax, -(screenAngle() * RAD))); fv.set(0, 0, -1).applyQuaternion(qa); const n = { y: Math.atan2(fv.x, -fv.z), x: Math.asin(clamp(fv.y, -1, 1)) }; if (was) { const d = wrap(n.y - was.y), v = n.x - was.x; if (Math.abs(d) + Math.abs(v) > .0008 && Math.abs(d) < .6) { if (!tw) { gY += d; gX += v; } } else if (Math.abs(d) < .6) return; } was = n; }; addEventListener('deviceorientation', tilt); return true; }, screenAngle = () => window.screen?.orientation?.angle ?? window.orientation ?? 0;

  /* running */
  let raf = 0, last = 0, slow = 0, seen = true, auto = true;
  const loop = ms => { raf = requestAnimationFrame(loop); if (!auto || !seen || document.hidden) { last = ms; return; } const real = ms - (last || ms); last = ms; tick(Math.min(60, real)); if (real > 45 && real < 400) { if (++slow > 40 && dpr > .9) { dpr = Math.max(.85, dpr * .8); ren.setPixelRatio(dpr); size(); slow = 0; } } else slow = Math.max(0, slow - .5); };
  const size = () => { W = host.clientWidth || 1; H = host.clientHeight || 1; ren.setSize(W, H, false); }; size(); let onSize = null; new ResizeObserver(() => { size(); onSize?.(); }).observe(host); new IntersectionObserver(([x]) => { seen = x.isIntersecting; }).observe(host);
  const api = { rooms, go, home, spot, zoom, motion, turn: a => { free(); gY += a; }, look: a => { free(); gX += a; }, angles, hit, tick, get busy() { return !!tw; }, get cur() { return cur; }, get calm() { return calm; }, set onSize(f) { onSize = f; }, tall, set hover(r) { hover = r == null ? null : rooms[r]; },
    pose: () => ({ Y, X, Z, o: smooth(-Z), focal: H / 2 / lens(Z), W, H, half: Math.atan(lens(Z) * W / H) }), aim: () => ({ x: W * (.5 + (tall() ? 0 : .1 + .03 * smooth(Z))), y: H * (.5 - (tall() ? .17 : 0)) }),
    project: (i, at) => { world(i, at[0], at[1]); return screen(); }, label: i => { const r = rooms[i]; world(i, .5, 1 + .035 / r.tany, true); const p = screen(); return { ...p, on: r.ready ? (1 - smooth(r.u.gone.value * 2.4)) * smooth(((r.lit ?? 1) - .22) / .36) : 0 }; },
    // stand back from the first photograph while it develops, then walk up to it
    start: async (i, at) => { cur = i; await light(rooms[i]); const h = home(i, at); Y = gY = h.Y - (still ? 0 : .3); X = gX = h.X; Z = gZ = still ? 0 : -.6; began = true; go(h, { ms: 4600, room: i }); const n = rooms.length; (async () => { for (const k of [1, n - 1, 2, n - 2, 3, n - 3, 4, n - 4]) await light(rooms[(i + k) % n]).catch(() => { }); })(); },
    run: () => { raf = requestAnimationFrame(loop); }, info: () => ({ tris: ren.info.render.triangles, tex: ren.info.memory.textures, dpr, big: rooms.filter(r => r.big === 3).map(r => r.pic), ready: rooms.filter(r => r.ready).length }), canvas: ren.domElement, onLost: null };
  ren.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; cancelAnimationFrame(raf); api.onLost?.(); });
  return api;
}
