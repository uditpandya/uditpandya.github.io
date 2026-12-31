// The kit behind the teaching projects: one 3D stage, one "Learn it together" lesson, one way to put a label on a thing in the scene.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
export { T };
export const $ = id => document.getElementById(id);
export const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
export const fmt = n => Math.round(n).toLocaleString('en-US'), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700;

/* ---------- the stage ---------- */
export function stage3(host, o = {}) {
  const ren = new T.WebGLRenderer({ antialias: !o.bloom, alpha: false, powerPreference: 'high-performance' }); // throws where there is no WebGL: the page then shows its plain version
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.6 : 1.8)); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = o.exposure || 1; ren.localClippingEnabled = !!o.clip;
  if (o.shadow) { ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; }
  host.prepend(ren.domElement); host.addEventListener('click', e => { if (e.target.closest('#dock, #card')) host.classList.add('used'); });
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(o.fov || 34, 1, o.near || .05, o.far || 400), ctl = new OrbitControls(cam, ren.domElement);
  scene.background = new T.Color(o.bg ?? 0x05070d); cam.position.set(...(o.at || [0, 2, 9])); ctl.target.set(...(o.look || [0, 0, 0]));
  Object.assign(ctl, { enableDamping: !calm, dampingFactor: .07, enablePan: !!o.pan, rotateSpeed: .55, zoomSpeed: .7, minDistance: o.min || 2, maxDistance: o.max || 40, minPolarAngle: o.polar?.[0] ?? 0, maxPolarAngle: o.polar?.[1] ?? Math.PI });
  ren.domElement.style.touchAction = 'pan-y'; ctl.enableZoom = !!document.fullscreenElement; // the page scrolls until the stage has the whole screen, or the visitor holds Ctrl
  const wheel = e => { ctl.enableZoom = e.ctrlKey || !!document.fullscreenElement || host.classList.contains('is-full'); }; ren.domElement.addEventListener('wheel', wheel, { capture: true, passive: true }); ren.domElement.addEventListener('touchstart', e => { ctl.enableZoom = e.touches.length > 1 || host.classList.contains('is-full'); }, { capture: true, passive: true });
  if (o.env !== false) { const s = new T.Scene(), lamp = (x, y, z, w, h, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }; s.add(new T.Mesh(new T.SphereGeometry(12, 20, 12), new T.MeshBasicMaterial({ color: o.sky ?? 0x141a28, side: T.BackSide }))); lamp(0, 8, 0, 9, 6, 0xffffff, 6); lamp(-8, 3, 4, 3, 7, 0xffe2b8, 5); lamp(8, 2, 2, 3, 7, 0x9cc4ff, 4); lamp(0, 1, -9, 9, 2, 0xffffff, 2.5); const p = new T.PMREMGenerator(ren); scene.environment = p.fromScene(s, .03).texture; scene.environmentIntensity = o.envPower ?? .7; p.dispose(); }
  let comp = null, bloom = null; if (o.bloom) { comp = new EffectComposer(ren, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })); bloom = new UnrealBloomPass(new T.Vector2(4, 4), o.bloom[0], o.bloom[1], o.bloom[2]); comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass()); }
  const S = { ren, scene, cam, ctl, bloom, host, calm, W: 1, H: 1, tick: [], up: 0, side: 0, t: 0 }; let up = 0, sd = null, tw = null, on = true, last = 0, shots = 0;
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; S.W = w; S.H = h; ren.setSize(w, h, false); if (comp) { comp.setPixelRatio(ren.getPixelRatio()); comp.setSize(w, h); } const a = w / h; cam.fov = (o.fov || 34) * (a < 1 ? Math.min(1.95, 1 / Math.pow(a, .8)) : 1); cam.aspect = a; off(); }, off = () => { const x = S.W > 1000 ? sd : 0; if (Math.abs(up) > .5 || x) cam.setViewOffset(S.W, S.H, x, up, S.W, S.H); else if (cam.view) cam.clearViewOffset(); cam.updateProjectionMatrix(); };
  new ResizeObserver(fit).observe(host); fit();
  /* lift: moves the picture up by this many pixels, to make room for a panel under it */
  S.lift = px => { S.up = px; };
  /* on a phone the controls stack at the bottom: tell the styles how tall they are, and center the picture in what is left */
  let base = 0; const room = () => { const d = document.getElementById('dock'), c = document.getElementById('card'), h = e => (e && !e.hidden ? e.offsetHeight : 0); host.style.setProperty('--dock', h(d) + 'px'); host.style.setProperty('--card', h(c) + 'px'); base = innerWidth <= 1000 ? (h(d) + h(c)) * .5 - 34 : 0; }; { const ro = new ResizeObserver(room); for (const id of ['dock', 'card']) if (document.getElementById(id)) ro.observe(document.getElementById(id)); }
  S.fly = (at, look, ms = 1200) => new Promise(done => { const a = cam.position.clone(), b = ctl.target.clone(), p = new T.Vector3(...at), q = new T.Vector3(...look); tw?.done(); tw = null; if (calm || ms < 20) { cam.position.copy(p); ctl.target.copy(q); return done(); } tw = { t0: performance.now(), ms, a, b, p, q, done }; });
  ctl.addEventListener('start', () => { tw?.done(); tw = null; });
  S.px = v => { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * S.W, y: (1 - p.y) / 2 * S.H, z: p.z, ok: p.z < 1 && p.z > -1 }; };
  const ray = new T.Raycaster(); S.ray = e => { const r = ren.domElement.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); return ray; };
  /* a tap, not a drag */
  S.tap = fn => { let d = null; ren.domElement.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY]; }); ren.domElement.addEventListener('pointerup', e => { if (d && Math.hypot(e.clientX - d[0], e.clientY - d[1]) < 7) fn(e, S.ray(e)); d = null; }); };
  S.draw = () => (comp ? comp.render() : ren.render(scene, cam));
  const loop = now => { requestAnimationFrame(loop); if (!on || document.hidden) { last = now; return; } const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; S.t += dt;
    if (tw) { const k = Math.min(1, (now - tw.t0) / tw.ms), e = ease(k); cam.position.lerpVectors(tw.a, tw.p, e); ctl.target.lerpVectors(tw.b, tw.q, e); if (k >= 1) { const d = tw.done; tw = null; d(); } }
    if (sd == null) { sd = S.side; off(); } else if (Math.abs(S.side - sd) > .4) { sd = calm ? S.side : mix(sd, S.side, 1 - Math.exp(-dt * 5)); if (Math.abs(S.side - sd) < .5) sd = S.side; off(); }
    const aim = S.up || base; if (Math.abs(aim - up) > .4) { up = calm ? aim : mix(up, aim, 1 - Math.exp(-dt * 7)); if (Math.abs(aim - up) < .5) up = aim; off(); }
    ctl.update(); for (const f of S.tick) f(dt, S.t); S.draw(); shots++; };
  new IntersectionObserver(e => { on = e[0].isIntersecting; }, { rootMargin: '80px' }).observe(host);
  S.start = () => requestAnimationFrame(loop); S.frames = () => shots; return S;
}
/* ---------- labels that follow things ---------- */
export function tags(S, box) { const L = []; S.tick.push(() => { for (const t of L) { const v = typeof t.at === 'function' ? t.at() : t.at, p = v && S.px(v), on = !!p && p.ok && t.show !== false && p.x > -40 && p.x < S.W + 40; t.e.style.visibility = on ? 'visible' : 'hidden'; if (on) { const w = t.e.offsetWidth + 18, l = t.left ? p.x - w > 4 : p.x + w > S.W; t.e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)${l ? ' translateX(calc(-100% - 24px))' : ''}`; } } }); return { add(text, at, cls = '') { const e = el('span', 'ktag ' + cls, text), t = { e, at }; box.append(e); L.push(t); return t; }, drop(t) { t.e.remove(); L.splice(L.indexOf(t), 1); } }; }
/* a glow to use as a sprite or a point */
export function glow(size = 64, a = .22) { const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), r = size / 2, d = g.createRadialGradient(r, r, 0, r, r, r); d.addColorStop(0, '#fff'); d.addColorStop(a, 'rgba(255,255,255,.75)'); d.addColorStop(.5, 'rgba(255,255,255,.18)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, size, size); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }

/* ---------- panels ---------- */
let open = null;
export function panel(host, cls = '', shut) { open?.close(); host.classList.add('talk'); const p = el('section', 'pl kp ' + cls); p.setAttribute('role', 'dialog'); host.append(p); const P = { p, close() { if (open !== P) return; open = null; host.classList.remove('talk'); p.remove(); hush(); shut?.(); } }; open = P; p.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); P.close(); } }); return P; }
export const head = (P, small_, title) => { const t = el('div', 'top'), d = el('div'), x = el('button', 'x', '×'); x.setAttribute('aria-label', 'Close'); x.onclick = () => P.close(); if (small_) d.append(el('small', '', small_)); d.append(el('h2', '', title)); t.append(d, x); P.p.append(t); P.p.setAttribute('aria-label', title); return t; };

/* ---------- read aloud, with the device's own voice ---------- */
const can = 'speechSynthesis' in window; let voiceOn = false; try { voiceOn = localStorage.getItem('play:voice') === '1'; } catch { /* off */ }
export const hush = () => { if (can) speechSynthesis.cancel(); };
export function say(text) { if (!can || !voiceOn) return; hush(); const u = new SpeechSynthesisUtterance(text.replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF]/gu, '')), v = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang)); u.voice = v.find(x => /Samantha|Ava|Google US English|Aria|Jenny/i.test(x.name)) || v[0] || null; u.lang = 'en-US'; u.rate = .92; u.pitch = 1.05; speechSynthesis.speak(u); }
if (can) speechSynthesis.getVoices();

/* ---------- learn it together: ask, let them guess, show it, then say why ----------
   A step is { ask, pick: [[picture, words], …], right, before(), show(choice), yes, no, why }. With no `right`, every answer is a good one. */
export function lesson(S, host, o) {
  const P = panel(host, 'lesson', () => { S?.lift(0); o.end?.(); }), p = P.p; let i = 0;
  const lift = () => { if (S) S.lift(innerWidth <= 1000 ? Math.min(host.clientHeight * .27, p.offsetHeight * .46) : 0); };
  const go = n => { i = n; const s = o.steps[i]; if (!s) return done(); p.replaceChildren(); const t = head(P, `${o.name}, ${i + 1} of ${o.steps.length}`, s.ask); const r = can && el('button', 'aloud', voiceOn ? '🔊' : '🔈'); if (r) { r.setAttribute('aria-pressed', voiceOn); r.setAttribute('aria-label', 'Read it aloud'); r.title = 'Read it aloud'; r.onclick = () => { voiceOn = !voiceOn; try { localStorage.setItem('play:voice', voiceOn ? '1' : '0'); } catch { /* this visit only */ } r.textContent = voiceOn ? '🔊' : '🔈'; r.setAttribute('aria-pressed', voiceOn); voiceOn ? say(p.dataset.say) : hush(); }; t.lastChild.before(r); }
    const q = el('div', 'picks'); s.pick.forEach(([pic, words], k) => { const b = el('button'); b.append(el('i', '', pic), el('span', '', words)); b.onclick = () => answer(k); q.append(b); }); p.append(q); p.dataset.say = `${s.ask} ${s.pick.map(x => x[1]).join('. Or, ')}.`; s.before?.(); say(p.dataset.say); lift(); q.firstChild.focus({ preventScroll: true }); };
  const answer = k => { const s = o.steps[i], good = s.right == null || k === s.right; [...p.querySelectorAll('.picks button')].forEach((b, j) => { b.disabled = true; b.classList.toggle('is', j === (s.right ?? k)); b.classList.toggle('not', !good && j === k); }); s.show?.(k);
    const a = el('div', 'ans'); a.setAttribute('role', 'status'); a.append(el('b', '', good ? s.yes || 'Yes!' : s.no || 'Good guess. Watch.'), document.createTextNode(' ' + s.why)); const row = el('div', 'row'), re = s.again && el('button', '', s.again), g = el('button', 'go', i === o.steps.length - 1 ? 'Finish' : 'Next'); if (re) { re.onclick = () => s.show?.(k); row.append(re); } g.onclick = () => go(i + 1); row.append(g); p.append(a, row); say(`${good ? s.yes || 'Yes!' : s.no || 'Good guess. Watch.'} ${s.why}`); lift(); p.scrollTop = p.scrollHeight; g.focus({ preventScroll: true }); };
  const done = () => { p.replaceChildren(); head(P, o.name, o.bye || 'You did it.'); p.append(el('p', '', o.last)); const row = el('div', 'row'), a = el('button', '', 'Again'), b = el('button', 'go', o.next?.[0] || 'Explore'); a.onclick = () => go(0); b.onclick = () => { P.close(); o.next?.[1](); }; row.append(a, b); p.append(row); say(`${o.bye || 'You did it.'} ${o.last}`); o.finished?.(); lift(); b.focus({ preventScroll: true }); };
  go(0); return P;
}
