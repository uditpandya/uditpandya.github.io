// The ride. A flare erupts on a photographed Sun, and the camera leaves with its light: past each planet, each spacecraft, and out among the stars.
// Planet maps, spacecraft models, the sky and the Sun are real pictures. Each world is turned the way it was at that minute, and lit from the true direction.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { STARS, aim, planet, spin, eq } from './sky.js?v=2';

const V = (a, o = new T.Vector3()) => o.set(a[0], a[2], -a[1]);          // the plane of Earth's orbit lies flat
const UP = new T.Vector3(0, 1, 0), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => 1 - (1 - x) ** 3, soft = x => x * x * (3 - 2 * x);
// Phones and data savers get smaller copies of the big pictures; ?pics=full keeps the originals.
const LIGHT = new Set((matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700 || navigator.connection?.saveData) && !location.search.includes('pics=full') ? ['sky', 'clouds', 'earth', 'jupiter', 'mars', 'mercury', 'night', 'sunmap'].map(n => n + '.webp') : []);
export const NOISE = `
  float h3(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm(vec3 p) { return .5 * n3(p) + .25 * n3(p * 2.03) + .125 * n3(p * 4.1) + .0625 * n3(p * 8.3); }`;
export const FIRE = `vec3 fire(float i) { return vec3(1.55, .19, .012) * pow(i, 1.7) * 1.5 + vec3(1.5, .72, .13) * pow(max(i - .34, 0.0), 1.7) * 2.2 + vec3(1.5, 1.35, 1.1) * pow(max(i - .74, 0.0), 2.0) * 7.0; }`;
const BODY_VS = `varying vec3 vN; varying vec3 vP; varying vec2 vUv; varying vec3 vL;
  void main() { vUv = uv; vL = position; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

/* How each world looks: its pictures, its air, how far back to stand and how high. */
const LOOK = {
  Mercury: { gain: 1.35, map: 'mercury', bump: 2.6, air: [0, 0, 0], thick: 0, far: 4.14, phase: 62, up: 10 },
  Venus: { gain: 0.78, map: 'venus', bump: .3, air: [1, .82, .5], thick: .55, far: 4.14, phase: 66, up: 6 },
  Earth: { gain: 1.5, map: 'earth', night: 'night', clouds: 'clouds', bump: .5, sea: 1, air: [.3, .58, 1], thick: 1, far: 4.03, phase: 72, up: 18 },
  Mars: { gain: 1.35, map: 'mars', bump: 2.2, air: [.95, .62, .42], thick: .32, far: 4.03, phase: 64, up: 8 },
  Jupiter: { gain: 0.98, map: 'jupiter', bump: 0, flow: 1, air: [1, .85, .68], thick: .22, flat: .935, far: 3.75, phase: 58, up: 9 },
  Saturn: { gain: 0.95, map: 'saturn', bump: 0, ring: 1, air: [1, .9, .7], thick: .2, flat: .902, far: 6.9, phase: 52, up: 13 },
  Uranus: { gain: 0.72, map: 'uranus', bump: 0, air: [.62, .93, 1], thick: .5, flat: .977, far: 4.26, phase: 60, up: 6 },
  Neptune: { gain: 0.8, map: 'neptune', bump: 0, flow: .6, air: [.45, .68, 1], thick: .5, flat: .983, far: 4.14, phase: 64, up: 8 },
  Pluto: { gain: 0.95, map: 'pluto', bump: 1.6, air: [.42, .56, .85], thick: .2, far: 4.26, phase: 66, up: 8 },
  'New Horizons': { model: 'new-horizons', far: 4.7, phase: 74, up: 20 }, 'Pioneer 11': { model: 'pioneer', far: 4.7, phase: 58, up: 18 }, 'Pioneer 10': { model: 'pioneer', far: 4.9, phase: 62, up: 24 },
  'Voyager 2': { model: 'voyager', far: 5.4, phase: 56, up: 20 }, 'Voyager 1': { model: 'voyager', far: 5.2, phase: 60, up: 14 },
};

// glare, computed in high precision so that it fades without rings; `spikes` adds the four-armed cross a camera makes of anything this bright
export const glare = (spikes, n = 256) => { const d = new Uint16Array(n * n * 4), h = T.DataUtils.toHalfFloat; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + .5) / n * 2 - 1, y = (j + .5) / n * 2 - 1, r = Math.hypot(x, y), f = Math.max(0, 1 - r) ** 2, core = .0016 / (r * r + .0016), halo = .055 * Math.exp(-r * 4.5), u = Math.abs(x + y) * .7071, v = Math.abs(x - y) * .7071;
    const ray = spikes ? .5 * (Math.exp(-u * 70) * Math.exp(-v * 5.5) + Math.exp(-v * 70) * Math.exp(-u * 5.5)) : 0, k = (core + halo + ray) * f, w = Math.min(1, r * 3); d.set([h(k), h(k * (1 - .2 * w)), h(k * (1 - .5 * w)), h(1)], (j * n + i) * 4); }
    const t = new T.DataTexture(d, n, n, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };

export function makeRide({ host, labels, small, still, onArrive, onTravel }) {
  const ren = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75)); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05; host.prepend(ren.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .02, 4000); scene.background = new T.Color(0x000000);
  const ctl = new OrbitControls(cam, ren.domElement); Object.assign(ctl, { enableDamping: !still, dampingFactor: .06, enablePan: false, rotateSpeed: .5, zoomSpeed: .7 }); ctl.touches.ONE = T.TOUCH.ROTATE;
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: small ? 2 : 4 }), comp = new EffectComposer(ren, rt);
  const bloom = new UnrealBloomPass(new T.Vector2(4, 4), .5, .55, 1.0); comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());
  const base = new URL('.', import.meta.url), tl = new T.TextureLoader(), pics = new Map();
  const blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const pic = (name, color = true) => { if (!pics.has(name)) pics.set(name, tl.loadAsync(new URL('img/' + (LIGHT.has(name) ? 'small/' : '') + name, base).href).then(t => { t.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = small ? 4 : 8; return t; }).catch(() => blank)); return pics.get(name); };
  const time = { value: 0 }, add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
  const glowMap = glare(false), burstMap = glare(true);

  /* the real sky: a Milky Way panorama, turned from galactic coordinates to ours */
  const skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { map: { value: blank }, k: { value: .75 } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform sampler2D map; uniform float k; varying vec2 vUv; void main() { vec3 c = texture2D(map, vec2(1.0 - vUv.x, vUv.y)).rgb; gl_FragColor = vec4(pow(c, vec3(.86)) * k, 1.0); }' });
  const sky = new T.Mesh(new T.SphereGeometry(2500, 48, 32), skyMat); sky.renderOrder = -10; scene.add(sky); pic('sky.webp').then(t => { skyMat.uniforms.map.value = t; });
  { const gc = V(eq(266.405, -28.936)), gp = V(eq(192.859, 27.128)); sky.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(gc, gp, new T.Vector3().crossVectors(gc, gp))); }

  /* sunlight, and the Sun as a disc of its true size in each world's sky */
  const lamp = new T.DirectionalLight(0xfff4e6, 2.7); scene.add(lamp, new T.AmbientLight(0x8fa8d8, .14));
  { const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(10, 16, 12), new T.MeshBasicMaterial({ color: 0x0a0d14, side: T.BackSide }))); const p = new T.Mesh(new T.PlaneGeometry(9, 9), new T.MeshBasicMaterial({ color: new T.Color(5, 4.6, 4) })); p.position.set(0, 3, 8); p.lookAt(0, 0, 0); s.add(p); const g = new T.PMREMGenerator(ren); scene.environment = g.fromScene(s, .05).texture; scene.environmentIntensity = .3; g.dispose(); }
  const sunDisc = new T.Mesh(new T.SphereGeometry(1, 32, 16), new T.MeshBasicMaterial({ color: new T.Color(14, 12.6, 10.6) })), sunGlow = new T.Sprite(new T.SpriteMaterial({ map: glowMap, ...add, color: new T.Color(1.6, 1.45, 1.25) })); scene.add(sunDisc, sunGlow);

  /* light streaks for the leaps between worlds */
  const warp = { value: 0 };
  const streaks = (() => {
    const n = small ? 700 : 1500, p = new Float32Array(n * 6), e = new Float32Array(n * 2), r = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832, d = 1.2 + Math.random() ** .6 * 26, z = Math.random() * 160, q = Math.random(); for (const k of [0, 1]) { p.set([Math.cos(a) * d, Math.sin(a) * d, -z], i * 6 + k * 3); e[i * 2 + k] = k; r[i * 2 + k] = q; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('e', new T.BufferAttribute(e, 1)); g.setAttribute('q', new T.BufferAttribute(r, 1));
    const m = new T.LineSegments(g, new T.ShaderMaterial({ ...add, depthTest: false, uniforms: { time, warp }, vertexShader: 'attribute float e; attribute float q; uniform float time; uniform float warp; varying float a; varying float vq; void main() { vec3 p = position; p.z = mod(p.z + time * (90.0 + 120.0 * q), 160.0) - 158.0 - e * warp * (10.0 + 26.0 * q); a = (1.0 - e) * warp; vq = q; gl_Position = projectionMatrix * vec4(p, 1.0); }', fragmentShader: 'varying float a; varying float vq; void main() { gl_FragColor = vec4(mix(vec3(1.0, .78, .42), vec3(.75, .88, 1.0), step(.55, vq)) * 1.7, a * (.35 + .65 * vq)); }' }));
    m.frustumCulled = false; m.renderOrder = 20; m.visible = false; scene.add(m); return m;
  })();
  const veil = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { a: { value: 0 }, c: { value: new T.Color(0, 0, 0) } }, vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'uniform float a; uniform vec3 c; void main() { gl_FragColor = vec4(c, a); }' }));
  veil.frustumCulled = false; veil.renderOrder = 30; scene.add(veil);

  /* ---- the Sun ---- */
  const sun = new T.Group(); scene.add(sun);
  const sunU = { time, map: { value: blank }, photo: { value: blank }, has: { value: 0 }, R: { value: .446 }, X: { value: new T.Vector3(1, 0, 0) }, Y: { value: new T.Vector3(0, 0, 1) }, Z: { value: UP.clone() }, spot: { value: new T.Vector3(1, 0, 0) }, flash: { value: 0 }, turn: { value: 0 } };
  const star = new T.Mesh(new T.SphereGeometry(1, 128, 96), new T.ShaderMaterial({ uniforms: sunU, vertexShader: BODY_VS, fragmentShader: NOISE + FIRE + `
    uniform sampler2D map, photo; uniform float time, has, R, flash, turn; uniform vec3 X, Y, Z, spot; varying vec3 vN; varying vec3 vP;
    void main() {
      vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float mu = max(dot(n, v), 0.0);
      vec3 q = n * 9.0 + vec3(0.0, time * .05, time * .03);                              // slow boiling
      vec3 w = n + (vec3(n3(q), n3(q + 7.1), n3(q + 13.7)) - .5) * .012; w = normalize(w);
      float x = dot(w, X), y = dot(w, Y), z = dot(w, Z);
      vec2 uv = vec2(atan(y, x) / 6.2832 + .5 + turn, asin(clamp(z, -1.0, 1.0)) / 3.14159 + .5);
      float i = textureLod(map, uv, 0.0).r;
      float ph = texture2D(photo, vec2(.5 + y * R, .5 + z * R)).r, k = has * smoothstep(.02, .14, x);
      i = mix(i, ph, k);
      float cell = fbm(n * 46.0 + vec3(time * .22, -time * .17, time * .12)); i *= .84 + .36 * cell;
      i += .16 * pow(1.0 - mu, 3.0);
      float d = acos(clamp(dot(n, spot), -1.0, 1.0));
      i += flash * (.95 * exp(-d * d * 420.0) + .28 * exp(-d * 9.0));
      gl_FragColor = vec4(fire(clamp(i * 1.12, 0.0, 1.6)) * (.75 + .25 * mu), 1.0);
    }` })); sun.add(star);
  // the corona, and the photograph's own loops and prominences standing off the edge
  const corona = new T.Mesh(new T.PlaneGeometry(9, 9), new T.ShaderMaterial({ ...add, uniforms: { time, flash: sunU.flash }, vertexShader: 'varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: NOISE + `
    uniform float time, flash; varying vec2 p;
    void main() { float r = length(p); if (r < .97) discard; vec2 a = p / r; float f = fbm(vec3(a * 3.2, r * .7 - time * .05)), g = fbm(vec3(a * 15.0, r * 1.6 - time * .12));
      float e = (r - 1.0); float c = exp(-e * 15.0) * (.2 + .75 * g) + exp(-e * 2.6) * .085 * (.2 + 1.8 * f * f); c *= smoothstep(4.5, 2.2, r);
      gl_FragColor = vec4(mix(vec3(1.6, .28, .04), vec3(1.1, .62, .34), smoothstep(0.0, .9, e)) * c * (1.0 + flash * .5), 1.0); }` })); sun.add(corona);
  const limb = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ ...add, side: T.DoubleSide, uniforms: { ...sunU, k: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: FIRE + `uniform sampler2D photo; uniform float R, k; varying vec2 vUv;
    void main() { vec2 q = vUv - .5; float r = length(q) / R; float i = texture2D(photo, vUv).r; gl_FragColor = vec4(fire(max(i - .05, 0.0) * 1.15) * k * smoothstep(.985, 1.01, r) * smoothstep(.5, .46, max(abs(q.x), abs(q.y))), 1.0); }` })); sun.add(limb);
  // the flare: arching loops of plasma, a flash, and if it threw one, a cloud
  const erupt = { grow: { value: 0 }, heat: { value: 0 } };
  const loops = (() => {
    const g = new T.BufferGeometry(), pos = [], nor = [], uv = [], sd = [], idx = []; let b = 0; const N = 40, M = 6;
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let l = 0; l < 46; l++) {
      const u = l / 45 * 2 - 1, foot = .035 + .03 * rnd() + .02 * (1 - u * u), h = foot * (1.5 + 1.3 * rnd()), off = u * .13 + (rnd() - .5) * .012, lean = (rnd() - .5) * .5, r = .0007 + .0009 * rnd(), q = rnd();
      const at = t => { const a = Math.PI * t; return new T.Vector3(-Math.cos(a) * foot + off * .25, Math.sin(a) * h - .004, off + Math.sin(a) * lean * h); };
      for (let i = 0; i <= N; i++) { const t = i / N, c = at(t), d = at(Math.min(1, t + .01)).sub(at(Math.max(0, t - .01))).normalize(), e1 = new T.Vector3(0, 0, 1).cross(d).normalize(), e2 = d.clone().cross(e1); for (let j = 0; j <= M; j++) { const a = j / M * 6.2832, n = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)); pos.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r); nor.push(n.x, n.y, n.z); uv.push(t, j / M); sd.push(q); if (i < N && j < M) { const o = b + i * (M + 1) + j; idx.push(o, o + M + 1, o + 1, o + 1, o + M + 1, o + M + 2); } } }
      b += (N + 1) * (M + 1);
    }
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('q', new T.Float32BufferAttribute(sd, 1)); g.setIndex(idx);
    const m = new T.Mesh(g, new T.ShaderMaterial({ ...add, uniforms: { time, ...erupt }, vertexShader: 'attribute float q; varying vec2 vUv; varying float vq; uniform float grow; void main() { vUv = uv; vq = q; float g = clamp(grow * 1.7 - q * .7, 0.0, 1.0); vec3 p = position; p.y *= mix(.15, 1.0, g); p.x *= mix(.45, 1.0, g); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: NOISE + `uniform float time, grow, heat; varying vec2 vUv; varying float vq; void main() { float g = clamp(grow * 1.7 - vq * .7, 0.0, 1.0); float f = .45 + 1.1 * n3(vec3(vUv.x * 9.0 - time * (.5 + vq), vq * 40.0, time * .3)); float top = .55 + .75 * sin(vUv.x * 3.1416); vec3 c = mix(vec3(1.7, .36, .05), vec3(1.8, 1.2, .6), clamp(heat * top - .1, 0.0, 1.0)); gl_FragColor = vec4(c * f * top * g * (.22 + heat * .75), 1.0); }` })); m.frustumCulled = false; sun.add(m); return m;
  })();
  const burst = new T.Sprite(new T.SpriteMaterial({ map: burstMap, ...add, depthTest: false })); sun.add(burst);
  const cmeN = small ? 6000 : 16000, cmeU = { time, age: { value: 0 }, cone: { value: .7 }, px: { value: 1 } };
  const cme = (() => {
    const p = new Float32Array(cmeN * 3), k = new Float32Array(cmeN * 2); for (let i = 0; i < cmeN; i++) { p.set([Math.random(), Math.random(), Math.random()], i * 3); k[i * 2] = Math.random(); k[i * 2 + 1] = Math.random(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('k', new T.BufferAttribute(k, 2));
    const m = new T.Points(g, new T.ShaderMaterial({ ...add, uniforms: cmeU, vertexShader: NOISE + `attribute vec2 k; uniform float age, cone, px, time; varying float a; varying float c;
      void main() { float th = cone * sqrt(position.x), ph = position.y * 6.2832, core = step(.84, k.x); float shell = mix(1.0 - pow(position.z, 3.0) * .22, .45 + .25 * position.z, core); th *= mix(1.0, .35, core);
        float r = 1.0 + age * shell * (1.0 - .28 * th * th); vec3 d = vec3(sin(th) * cos(ph), cos(th), sin(th) * sin(ph));
        float n = n3(d * 6.0 + age * .4); r += (n - .5) * .22 * age; vec3 p = d * r; vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float edge = smoothstep(.45, 1.0, th / cone); a = mix(.32 + .68 * edge, 1.0, core) * smoothstep(0.0, .12, age) * exp(-age * .42) * (.35 + n); c = core; gl_Position = projectionMatrix * mv; gl_PointSize = px * mix(30.0, 95.0, k.y * k.y) / -mv.z; }`,
      fragmentShader: 'varying float a; varying float c; void main() { float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(mix(vec3(.8, .86, 1.0), vec3(1.8, .5, .14), c) * a * .034 * pow(1.0 - d * 2.0, 1.5), 1.0); }' })); m.frustumCulled = false; m.visible = false; sun.add(m); return m;
  })();

  /* ---- worlds ---- */
  const waveU = { front: { value: -1 }, wash: { value: 0 } };
  const worlds = {};
  function world(name) {
    if (worlds[name]) return worlds[name];
    const L = LOOK[name], g = new T.Group(); g.visible = false; scene.add(g); const w = worlds[name] = { g, L, ready: null };
    if (L.model) {
      w.ready = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL(`models/${L.model}.glb`, base).href).then(d => {
        const o = d.scene, b = new T.Box3().setFromObject(o), c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()); o.updateMatrixWorld(true);
        const P = [[], [], []], v = new T.Vector3(); o.traverse(m => { if (!m.isMesh) return; const a = m.geometry.attributes.position, st = Math.max(1, Math.floor(a.count / 900)); for (let i = 0; i < a.count; i += st) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); P[0].push(v.x); P[1].push(v.y); P[2].push(v.z); } });
        const mid = P.map(a => [...a].sort((x, y) => x - y)[a.length >> 1]), far = P[0].map((x, i) => Math.hypot(x - mid[0], P[1][i] - mid[1], P[2][i] - mid[2])).sort((x, y) => x - y), k = 1.05 / far[Math.floor(far.length * .82)]; c.set(...mid); void s;   // centre on the craft, not on its long booms
        o.position.sub(c).multiplyScalar(k); o.scale.multiplyScalar(k);
        o.traverse(m => { if (m.isMesh) { m.frustumCulled = false; for (const x of [].concat(m.material)) { x.envMapIntensity = 1; if (x.metalness > .85) x.metalness = .85; } } }); const h = new T.Group(); h.add(o); g.add(h); w.body = h;
      }).catch(() => { const d = new T.Mesh(new T.OctahedronGeometry(.6), new T.MeshStandardMaterial({ color: 0xcccccc })); g.add(d); w.body = d; });
      return w;
    }
    const U = w.U = { time, ...waveU, map: { value: blank }, night: { value: blank }, clouds: { value: blank }, ring: { value: blank }, S: { value: new T.Vector3(1, 0, 0) }, pole: { value: UP.clone() }, air: { value: new T.Vector3(...L.air) }, thick: { value: L.thick }, gain: { value: L.gain }, bump: { value: L.bump || 0 }, sea: { value: L.sea || 0 }, flow: { value: L.flow || 0 }, hasRing: { value: L.ring || 0 }, kp: { value: 0 }, texel: { value: new T.Vector2(1 / 2048, 1 / 1024) } };
    const ball = new T.Mesh(new T.SphereGeometry(1, 160, 96), new T.ShaderMaterial({ uniforms: U, vertexShader: BODY_VS, fragmentShader: NOISE + `
      uniform sampler2D map, night, clouds, ring; uniform vec3 S, air, pole; uniform vec2 texel; uniform float time, gain, thick, bump, sea, flow, hasRing, front, wash; varying vec3 vN, vP, vL; varying vec2 vUv;
      float lum(vec2 u) { return dot(texture2D(map, u).rgb, vec3(.33)); }
      void main() {
        vec3 n = normalize(vN), v = normalize(cameraPosition - vP); vec2 uv = vUv;
        if (flow > 0.0) { float b = sin(vUv.y * 74.0) + .6 * sin(vUv.y * 31.0); vec3 q = vec3(vUv.x * 60.0, vUv.y * 90.0, time * .08); uv += flow * vec2(b * time * .00016 + (n3(q) - .5) * .0016, (n3(q + 9.0) - .5) * .0011); }
        vec3 east = normalize(cross(pole, n) + 1e-5), north = cross(n, east), m = n;
        if (bump > 0.0) { float c = max(cos((vUv.y - .5) * 3.1416), .15); m = normalize(n - bump * ((lum(uv + vec2(texel.x, 0.0)) - lum(uv - vec2(texel.x, 0.0))) * east / c * .8 + (lum(uv + vec2(0.0, texel.y)) - lum(uv - vec2(0.0, texel.y))) * north * .8)); }
        float g = dot(n, S), l = max(dot(m, S), 0.0) * smoothstep(-.02, .1, g), day = smoothstep(-.12, .16, g); vec3 c = texture2D(map, uv).rgb;
        float wet = sea * smoothstep(.0, .06, c.b - c.r * 1.15), cl = 0.0;
        if (sea > 0.0) { vec2 cu = uv + vec2(time * .00025, 0.0); cl = texture2D(clouds, cu).r; float sh = texture2D(clouds, cu + vec2(dot(S, east), dot(S, north)) * .0035).r; c = pow(c, vec3(1.3)) * vec3(.92, .97, 1.08); cl = smoothstep(.12, .95, cl); c *= 1.0 - .55 * sh * (1.0 - cl); c = mix(c, vec3(.82), cl * .9); wet *= 1.0 - cl; }
        float shade = 1.0;
        if (hasRing > 0.0) { float d = dot(vP, pole), s = dot(S, pole); float t = -d / s; if (t > 0.0) { float r = length(vP + S * t); float x = (r - 1.24) / (2.27 - 1.24); if (x > 0.0 && x < 1.0) shade = 1.0 - .85 * texture2D(ring, vec2(x, .5)).a; } }
        vec3 o = pow(c, vec3(1.12)) * l * gain * shade;
        vec3 hv = normalize(S + v); o += wet * vec3(1.6, 1.35, 1.0) * (pow(max(dot(n, hv), 0.0), 340.0) * .8 + pow(max(dot(n, hv), 0.0), 38.0) * .1) * day;
        if (sea > 0.0) { vec3 nt = texture2D(night, uv).rgb; o += pow(nt, vec3(1.4)) * vec3(2.6, 1.9, 1.1) * (1.0 - day) * (1.0 - cl * .75); o += c * .006; }
        float f = pow(1.0 - max(dot(n, v), 0.0), 3.2); vec3 dusk = mix(vec3(1.0, .42, .16), vec3(1.0), smoothstep(-.05, .32, g));
        o += air * dusk * thick * (f * 1.25 + .022) * day; o += c * .0025;
        float x = 1.0 - g, lit = smoothstep(-.02, .1, g);                                 // the flare's X-rays, drawn in gold: they touch the nearest point first
        float band = exp(-pow((x - front) * 9.0, 2.0)) * step(0.0, front), fill = step(x, front) * exp(-(front - x) * 1.25);
        o += vec3(1.5, .72, .14) * wash * lit * (band * 1.0 + fill * .34) * (.55 + .45 * f + .35 * dot(c, vec3(.33)));
        gl_FragColor = vec4(o, 1.0);
      }` })); if (L.flat) ball.scale.y = L.flat; w.body = new T.Group(); w.body.add(ball); g.add(w.body);
    if (L.thick) {
      const R = L.sea ? 1.026 : 1.022, shell = new T.Mesh(new T.SphereGeometry(R, 96, 64), new T.ShaderMaterial({ ...add, side: T.BackSide, uniforms: U, vertexShader: BODY_VS, fragmentShader: `uniform vec3 S, air; uniform float thick, front, wash; varying vec3 vN, vP; void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float e = max(-dot(n, v), 0.0); float d = smoothstep(0.0, .2, e) * smoothstep(.34, .16, e) ; float g = dot(n, S); vec3 dusk = mix(vec3(1.0, .36, .12), vec3(1.0), smoothstep(-.05, .3, g)); vec3 c = air * dusk * smoothstep(-.22, .25, g) * thick * 1.25; c += vec3(1.5, .8, .2) * wash * smoothstep(-.05, .2, g) * step(1.0 - g, front) * exp(-(front - 1.0 + g)) * .8; gl_FragColor = vec4(c * d, 1.0); }` })); if (L.flat) shell.scale.y = L.flat; w.body.add(shell);
    }
    if (L.ring) {
      const rg = new T.RingGeometry(1.24, 2.27, 220, 1), rm = new T.Mesh(rg, new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, uniforms: U, vertexShader: BODY_VS, fragmentShader: `uniform sampler2D ring; uniform vec3 S, pole; uniform float front, wash; varying vec3 vP;
        void main() { float r = length(vP), x = (r - 1.24) / 1.03; vec4 t = texture2D(ring, vec2(clamp(x, .002, .998), .5)); vec3 v = normalize(cameraPosition - vP); float s = dot(S, pole), side = s * dot(v, pole) > 0.0 ? 1.0 : .38;
          float b = dot(vP, S), q = length(vP - S * b), sh = b < 0.0 ? smoothstep(.93, .985, q) : 1.0; float grain = .94 + .06 * sin(r * 900.0);
          vec3 c = t.rgb * (1.15 + .8 * pow(abs(s), .4)) * side * sh * grain * 1.25; c += vec3(1.6, .85, .22) * wash * sh * .28 * exp(-pow((1.0 - b * .6 - front) * 3.0, 2.0)); gl_FragColor = vec4(c, t.a * .97); }` })); rm.rotation.x = -Math.PI / 2; w.body.add(rm);
    }
    if (L.sea) {   // aurora: two curtains round the magnetic poles
      const cur = new T.CylinderGeometry(1, 1, 1, 240, 14, true), am = w.aurora = new T.ShaderMaterial({ ...add, side: T.DoubleSide, uniforms: U, vertexShader: NOISE + `uniform float kp, time; varying float h; varying float a; varying vec3 vW; void main() { h = position.y + .5; float th = atan(position.z, position.x); a = th; float co = radians(23.0 + kp * 2.6 + 3.0 * n3(vec3(cos(th) * 3.0, sin(th) * 3.0, time * .12)) + 1.2 * sin(th * 9.0 + time * .5)); float r = 1.006 + h * (.035 + .004 * kp); vec3 p = vec3(cos(th) * sin(co), cos(co), sin(th) * sin(co)) * r; vW = normalize(mat3(modelMatrix) * p); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
        fragmentShader: NOISE + `uniform float kp, time; uniform vec3 S; varying float h; varying float a; varying vec3 vW; void main() { float ray = n3(vec3(cos(a) * 38.0, sin(a) * 38.0, time * .7)) * n3(vec3(cos(a) * 9.0, sin(a) * 9.0, time * .25)); float v = smoothstep(0.0, .1, h) * pow(clamp(1.0 - h, 0.0, 1.0), 1.7); vec3 c = mix(vec3(.18, 1.5, .55), vec3(1.2, .18, .5), smoothstep(.3, .95, h)); gl_FragColor = vec4(c * v * ray * 2.6 * smoothstep(0.0, 5.0, kp) * smoothstep(.22, -.12, dot(vW, S)), 1.0); }` });
      for (const k of [1, -1]) { const m = new T.Mesh(cur, am); m.rotation.set(k < 0 ? Math.PI : 0, 0, k * .17); m.frustumCulled = false; w.body.add(m); }
    }
    w.ready = Promise.all([pic(L.map + '.webp').then(t => { U.map.value = t; if (t.image) U.texel.value.set(1.2 / t.image.width, 1.2 / t.image.height); }), L.night && pic('night.webp').then(t => { U.night.value = t; }), L.clouds && pic('clouds.webp', false).then(t => { U.clouds.value = t; }), L.ring && pic('ring.png').then(t => { U.ring.value = t; })]);
    return w;
  }

  /* ---- among the stars: the light's own shell, to a true scale ---- */
  const deep = new T.Group(); deep.visible = false; scene.add(deep);
  const shellU = { time, dir: { value: new T.Vector3(1, 0, 0) }, all: { value: 0 } };
  const shell = new T.Mesh(new T.SphereGeometry(1, 128, 96), new T.ShaderMaterial({ ...add, side: T.DoubleSide, uniforms: shellU, vertexShader: BODY_VS, fragmentShader: NOISE + `uniform vec3 dir; uniform float time, all; varying vec3 vN, vP; void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vP); float k = dot(n, dir); if (all < .5 && k < 0.0) discard; float f = pow(1.0 - abs(dot(n, v)), 2.4), s = fbm(n * 5.0 + time * .03); float rim = all < .5 ? exp(-k * 60.0) : 0.0; gl_FragColor = vec4(mix(vec3(1.5, .72, .16), vec3(1.6, 1.2, .7), f) * (.008 + f * .55 + s * .03 + rim * .8), 1.0); }` })); deep.add(shell);
  const home = new T.Sprite(new T.SpriteMaterial({ map: glowMap, ...add, color: new T.Color(3, 2.5, 1.7) })); deep.add(home);
  const tags = [], tag = (text, cls) => { const e = document.createElement('span'); e.className = 'tag ' + cls; e.textContent = text; e.style.display = 'none'; labels.append(e); return e; };
  const near = STARS.map(s => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowMap, ...add, color: /Arct|Aldeb|Barn|Wolf|Lal|Ross|Prox|TRAP|61/.test(s.name) ? new T.Color(2.4, 1.3, .8) : new T.Color(1.7, 1.9, 2.4) })); m.position.copy(V(s.dir)).multiplyScalar(s.ly); deep.add(m); const t = { s, m, el: tag(s.name, 'star') }; tags.push(t); return t; });
  const homeTag = { m: home, el: tag('Sun', 'star') }; tags.push(homeTag);

  /* ---- where we are ---- */
  let hasPhoto = false, F = null, J = null, at = -1, stops = [], cur = null, move = null, here = 0, on = true, token = 0, frontLy = 1, sunLook = new T.Vector3(1, 0, 0);
  const s0 = new T.Vector3(1, 0, 0), side = new T.Vector3();
  const reach = d => d * Math.max(1, 1.12 / cam.aspect * (cam.aspect < 1 ? .92 : .6));
  function seat(o) { side.crossVectors(UP, o.s).normalize(); const a = o.phase * Math.PI / 180, e = o.up * Math.PI / 180, r = reach(o.far); return new T.Vector3().addScaledVector(o.s, Math.cos(a) * Math.cos(e) * r).addScaledVector(side, Math.sin(a) * Math.cos(e) * r).addScaledVector(UP, Math.sin(e) * r); }
  function spec(i) {
    if (i === 0) return { s: sunLook, phase: F.lat == null ? 18 : Math.abs(F.lon) > 62 && hasPhoto ? (F.lon < 0 ? -3 : 3) : clamp(Math.abs(F.lon), 14, 60) * (F.lon < 0 ? -1 : 1) * .4, up: 6 + (F.lat || 0) * .25, far: 4.5, min: 1.5, max: 12 };
    if (i === stops.length - 1) return { s: J.dir ? V(J.dir) : s0.set(1, 0, 0), phase: 66, up: 20, far: Math.max(frontLy * 1.05, 5.2) * 3.5, min: 2, max: 900 };
    const L = LOOK[stops[i]]; return { s: V(stopOf(i).pos).negate().normalize(), phase: L.phase, up: L.up, far: L.far, min: L.model ? 1.9 : 1.5, max: 22 };
  }
  const stopOf = i => J.stops.find(s => s.name === stops[i]);
  function dress(i) {          // put the right set on stage
    sun.visible = i === 0; deep.visible = i === stops.length - 1; for (const [n, w] of Object.entries(worlds)) w.g.visible = n === stops[i];
    const planetish = i > 0 && i < stops.length - 1; sunDisc.visible = sunGlow.visible = planetish; labels.style.display = deep.visible ? '' : 'none';
    waveU.front.value = -1; waveU.wash.value = 0; skyMat.uniforms.k.value = i === 0 ? .5 : !planetish ? 1.5 : LOOK[stops[i]].model ? 2.6 : 1.3; bloom.strength = i === 0 ? .5 : .42; bloom.threshold = i === 0 ? 1.0 : 1.05;
    const o = spec(i); ctl.minDistance = 0; ctl.maxDistance = 1e6; cam.near = i === stops.length - 1 ? .5 : .02; cam.updateProjectionMatrix();
    if (planetish) {
      const st = stopOf(i), w = world(stops[i]); lamp.position.copy(o.s).multiplyScalar(50); scene.environmentRotation.y = Math.atan2(o.s.x, o.s.z);
      sunDisc.position.copy(o.s).multiplyScalar(1500); sunDisc.scale.setScalar(1500 * Math.max(.00465 / st.au, .00045)); sunGlow.position.copy(sunDisc.position); sunGlow.scale.setScalar(1500 * clamp(.34 / st.au ** .3, .07, .46));
      if (w.U) { w.U.S.value.copy(o.s); const q = spin(stops[i], st.at), pole = V(q.pole), x = V(q.zero); w.body.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, pole, new T.Vector3().crossVectors(x, pole))); w.U.pole.value.copy(pole); w.U.kp.value = 0; }
      else if (w.body) w.body.quaternion.setFromUnitVectors(w.L.model === 'pioneer' ? new T.Vector3(0, 0, -1) : UP, o.s);      // dishes point home
    }
    if (deep.visible) {
      shell.scale.setScalar(frontLy); shellU.all.value = J.dir ? 0 : 1; if (J.dir) shellU.dir.value.copy(V(J.dir)).normalize(); const u = o.far; home.scale.setScalar(u * .075);
      for (const t of near) { t.m.scale.setScalar(u * .035); const past = t.s.ly <= frontLy && (!J.dir || V(t.s.dir).dot(shellU.dir.value) > 0); t.el.classList.toggle('past', past); t.show = t.s.ly < Math.max(frontLy * 1.6, 9) && t.s.name !== 'Proxima Centauri'; }
    }
    return o;
  }
  function settle(i, o) { ctl.minDistance = o.min; ctl.maxDistance = reach(o.max); here = 0; move = null; at = i; ctl.enabled = true; ctl.target.set(0, 0, 0); if (i + 1 < stops.length - 1 && i >= 0) world(stops[i + 1]); onArrive(i); }
  async function go(i, cut) {
    if (!J || i < 0 || i >= stops.length) return; const my = ++token, from = at; const planetish = i > 0 && i < stops.length - 1, w = planetish ? world(stops[i]) : null;
    if (still || cut || from < 0) { if (w) await w.ready; if (my !== token) return; const o = dress(i); cam.position.copy(seat(o)); cam.lookAt(0, 0, 0); warp.value = 0; streaks.visible = false; veil.material.uniforms.a.value = 0; settle(i, o); return; }
    ctl.enabled = false; move = { i, from, t: 0, len: 2700, r0: cam.position.length(), dir0: cam.position.clone().normalize(), ready: !w, half: false }; at = -2;
    if (w) w.ready.then(() => { if (move && move.i === i) move.ready = true; });
  }
  function setFlare(f, j, photo) {
    F = f; J = j; frontLy = j.front / 63241.077; stops = ['Sun', ...j.stops.map(s => s.name), 'Now']; token++; move = null; at = -1;
    hasPhoto = !!photo; const e = V(planet('Earth', f.t)).normalize(), z = V(aim(90, 0, f.t)), y = new T.Vector3(); z.addScaledVector(e, -z.dot(e)).normalize(); y.crossVectors(z, e).normalize(); sunLook.copy(e);
    sunU.X.value.copy(e); sunU.Y.value.copy(y); sunU.Z.value.copy(z); sunU.has.value = 0; sunU.R.value = photo ? photo.R : .446; const my = token;
    // with no photograph, turn the stitched map so its great sunspot group sits where this flare was
    sunU.turn.value = f.lat == null ? 0 : (80 - f.lon) / 360;
    if (photo) tl.loadAsync(photo.src).then(t => { if (F !== f) return t.dispose(); t.colorSpace = T.NoColorSpace; t.anisotropy = 8; if (sunU.photo.value !== blank) sunU.photo.value.dispose(); sunU.photo.value = t; sunU.has.value = 1; }).catch(() => {});
    pic('sunmap.webp', false).then(t => { sunU.map.value = t; });
    limb.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(y, z, e)); limb.scale.setScalar(1 / sunU.R.value);
    const p = V(aim(f.lat ?? 0, f.lon ?? 0, f.t)); sunU.spot.value.copy(p); loops.position.copy(p); const q = new T.Quaternion().setFromUnitVectors(UP, p); loops.quaternion.copy(q); const k = .75 + .4 * clamp(f.k / 2); loops.scale.setScalar(k); burst.visible = f.lat != null; loops.visible = f.lat != null && !(photo && Math.abs(f.lon) > 62); /* at the edge, the photograph shows the real ones */ burst.position.copy(p).multiplyScalar(1.025);
    cme.visible = !!f.cloud; if (f.cloud) { cme.quaternion.setFromUnitVectors(UP, V(j.cloudDir)); cmeU.cone.value = clamp(f.cloud.half * Math.PI / 180, .25, 1.4); cmeU.speed = f.cloud.speed; }
  }

  function resize() {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); comp.setPixelRatio(ren.getPixelRatio()); comp.setSize(w, h); bloom.setSize(w * (small ? .5 : .75), h * (small ? .5 : .75)); cam.aspect = w / h;
    const wide = w > 900; cam.setViewOffset(w, h, wide ? -w * .1 : 0, wide ? h * .015 : h * .1, w, h); cam.updateProjectionMatrix(); cmeU.px.value = h / 900 * ren.getPixelRatio();
    if (at >= 0 && J) { const o = spec(at), l = cam.position.length(); if (here < 1500) cam.position.setLength(reach(o.far)); else cam.position.setLength(clamp(l, o.min, reach(o.max))); }
  }
  new ResizeObserver(resize).observe(host);

  const tmp = new T.Vector3(), U0 = veil.material.uniforms;
  function draw(dt) {
    time.value += dt / 1000; 
    if (move) {
      const m = move; if (!(m.half && !m.ready)) m.t += dt; const q = clamp(m.t / m.len);
      if (q < .36) {           // pull away into the light
        const k = q / .36; cam.position.copy(m.dir0).multiplyScalar(m.r0 * (1 + 22 * k ** 4)); cam.lookAt(0, 0, 0); warp.value = soft(k); if (m.from === 0) { U0.c.value.setRGB(1.2, .62, .2); U0.a.value = k ** 3 * .8; } else { U0.c.value.setRGB(0, 0, 0); U0.a.value = k ** 5; }
      } else if (!m.half) { m.half = true; m.o = dress(m.i); m.end = seat(m.o); if (!m.ready) m.t = m.len * .36; }
      if (m.half) {            // and fall toward the next world, Sun behind us, then swing to its side
        if (!m.ready) { U0.c.value.setRGB(0, 0, 0); U0.a.value = .4; cam.position.copy(m.end).setLength(m.end.length() * 24); cam.lookAt(0, 0, 0); }
        else {
          if (!m.fresh) { m.fresh = true; m.o = dress(m.i); m.end = seat(m.o); }
          const k = clamp((q - .36) / .64), r = m.end.length(), sw = soft(clamp((k - .25) / .75)); const b = { ...m.o, phase: 10 + (m.o.phase - 10) * sw, up: m.o.up * (.3 + .7 * sw) };
          cam.position.copy(seat(b)).setLength(r * (1 + 24 * (1 - ease(clamp(k * 1.25))) ** 1.6)); cam.lookAt(0, 0, 0); warp.value = Math.max(0, 1 - k * 2.6); U0.a.value *= .8; if (k > .3) U0.a.value = 0;
          if (q >= 1) { warp.value = 0; U0.a.value = 0; settle(m.i, m.o); }
        }
      }
      onTravel(m.from, m.i, q);
    } else if (at >= 0) {
      here += dt; if (ctl.enabled) { ctl.autoRotate = !still && here > 2500; ctl.autoRotateSpeed = at === 0 ? .12 : .25; ctl.update(dt / 1000); }
    }
    streaks.visible = warp.value > .01; cam.fov = 36 + 16 * warp.value; cam.updateProjectionMatrix(); sky.position.copy(cam.position);
    if (sun.visible) {
      const c = still ? 5200 : here % 15000, x = c / 1000, peak = x < .9 ? 0 : x < 1.35 ? (x - .9) / .45 : Math.exp(-(x - 1.35) * .55);
      const s = F ? .5 + .5 * clamp(F.k / 1.6) : 1; sunU.flash.value = peak * s; erupt.grow.value = clamp((x - 1) / 3.4) * clamp((15 - x) / 1.6); erupt.heat.value = clamp(peak * 1.1 + .25);
      const sc = .2 + peak * 2.1 * s; burst.scale.set(sc, sc, 1); burst.material.color.setRGB(6 * peak, 4.6 * peak, 3 * peak); tmp.copy(cam.position).normalize(); burst.material.opacity = clamp((tmp.dot(sunU.spot.value) - 1 / cam.position.length()) * 5 + 2.2);
      corona.quaternion.copy(cam.quaternion); limb.material.uniforms.k.value = sunU.has.value * clamp(tmp.copy(cam.position).normalize().dot(sunU.X.value) * 5 - 3.6); cmeU.age.value = Math.max(0, x - 1.7) * .32 * clamp((cmeU.speed || 800) / 1000, .6, 1.8);
    } else if (at > 0 && at < stops.length - 1) {
      const st = stopOf(at), w = worlds[stops[at]], x = here / 1000, seen = st.faces !== false, p = clamp((Math.log10(st.flux) + 9.5) / 6, .16, 1.05);
      waveU.front.value = still ? 2.4 : x < .55 ? -1 : (x - .55) * 1.05; waveU.wash.value = seen ? p * (still ? .7 : Math.exp(-Math.max(0, x - 1.6) * .42)) : 0;
      const hit = seen && !still ? p * Math.exp(-((x - .6) ** 2) * 9) : 0; sunGlow.material.color.setRGB(1.6 + 3.4 * hit, 1.45 + 2.4 * hit, 1.25 + 1.2 * hit); lamp.color.setRGB(1 + .8 * waveU.wash.value * (w && w.L.model ? 1 : 0), .955 + .3 * waveU.wash.value * (w && w.L.model ? 1 : 0), .9);
      if (w && w.aurora) w.U.kp.value = F.cloud && (F.cloud.shock || F.cloud.kp) ? (F.cloud.kp || 4) * (still ? 1 : clamp((x - 4) / 3)) : 0;
      if (w && w.L.model && w.body && !still) w.body.rotateOnAxis(w.L.model === 'pioneer' ? tmp.set(0, 0, 1) : UP, dt * .00003);
    }
    comp.render();
    if (deep.visible) { const w = host.clientWidth, h = host.clientHeight; const used = []; for (const t of tags) { tmp.copy(t.m.position).project(cam); const X = (tmp.x + 1) / 2 * w, Y = (1 - tmp.y) / 2 * h; const ok = (t === homeTag || t.show) && tmp.z < 1 && X > 8 && X < w - 90 && Y > 70 && Y < h - 120 && !used.some(u => Math.abs(u[0] - X) < 96 && Math.abs(u[1] - Y) < 15); t.el.style.display = ok ? '' : 'none'; if (ok) { used.push([X, Y]); t.el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`; } } }
  }
  let last = 0, manual = false, slow = 0, frames = 0, level = 0;
  function pace(dt) {          // if frames come late, give up sharpness first, then the glow, and keep the motion smooth
    if (dt > 400) return; slow += dt; if (++frames < 40) return; const avg = slow / frames; slow = frames = 0; if (avg < 30 || level > 3) return;
    level++; if (level === 4) bloom.enabled = false; else { ren.setPixelRatio(ren.getPixelRatio() * .74); resize(); }
  }
  let inView = true; new IntersectionObserver(e => { inView = e[0].isIntersecting; }).observe(host);   // rest when scrolled out of sight
  function loop(t) { if (manual) return; const dt = t - last; if (on && inView) { draw(Math.min(110, dt)); pace(dt); } last = t; requestAnimationFrame(loop); }
  requestAnimationFrame(t => { last = t; resize(); loop(t); });
  return { setFlare, go, resize, get at() { return at; }, get moving() { return !!move; }, get stops() { return stops; }, set on(v) { on = v; if (v) resize(); }, zoom(k) { cam.position.multiplyScalar(k); },
    step(ms, n = 1) { manual = true; for (let i = 0; i < n; i++) draw(ms / n); }, skip(ms) { here += ms; time.value += ms / 1000; }, cam, scene, worlds };
}
