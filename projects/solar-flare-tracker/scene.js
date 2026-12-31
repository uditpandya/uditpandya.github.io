// The map. The Sun in the middle, distance on a logarithmic scale, so Mercury and a star 100 light-years away share one picture.
// Every flare is a curtain of light on the side of the Sun it left from: a slice of its real, spherical shell, taller the brighter it was.
// The Sun, planets, spacecraft and sky are the same real pictures and models as in the ride.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { PLANETS, CRAFTS, STARS, body, squash, cloudAt, spin, eq, LY, AU_DAY } from './sky.js?v=2';
import { NOISE, FIRE, glare } from './ride.js?v=5';

// Space to map. The map is flat: a thing is drawn at its true distance from the Sun, in the direction it lies around Earth's orbit.
const put = (v, out = new T.Vector3()) => { const s = squash(Math.hypot(v[0], v[1], v[2])) / (Math.hypot(v[0], v[1]) || 1e-9); return out.set(v[0] * s, 0, -v[1] * s); };
const V = a => new T.Vector3(a[0], a[2], -a[1]);
// picture, size on the map, brightness, colour of its air
const LOOK = { Mercury: ['mercury', .05, 1.7, [.5, .5, .5]], Venus: ['venus', .062, 1.1, [1, .8, .5]], Earth: ['earth', .068, 2, [.3, .6, 1]], Mars: ['mars', .056, 1.9, [1, .5, .3]], Jupiter: ['jupiter', .135, 1.35, [1, .85, .7]], Saturn: ['saturn', .11, 1.35, [1, .9, .7]], Uranus: ['uranus', .09, 1.1, [.6, .95, 1]], Neptune: ['neptune', .09, 1.2, [.4, .65, 1]], Pluto: ['pluto', .045, 1.6, [.6, .6, .8]] };
const MODEL = n => n.startsWith('Voy') ? 'voyager' : n.startsWith('Pio') ? 'pioneer' : 'new-horizons';
const YEARS = { Mercury: .2408, Venus: .6152, Earth: 1, Mars: 1.8808, Jupiter: 11.862, Saturn: 29.457, Uranus: 84.02, Neptune: 164.8, Pluto: 247.9 };
const RINGS = [[AU_DAY / 24, '1 light-hour'], [AU_DAY, '1 light-day'], [AU_DAY * 30.44, '1 light-month'], [LY, '1 light-year'], [10 * LY, '10 light-years'], [100 * LY, '100 light-years']];

// A patch of a sphere, bent into place by the vertex shader: `x` runs along it from -1 to 1, `y` from bottom to top.
function patch(n, m) {
  const pos = [], idx = [];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { pos.push(i / n * 2 - 1, j / m * 2 - 1, 0); if (i < n && j < m) { const a = j * (n + 1) + i; idx.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); } }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
const ARC = `
  attribute float aLon; attribute float aSpan; attribute float aK; varying float vU; varying float vV; varying float vK; varying float vOn; varying float vA; varying float vR;
  vec4 arc(float r, float tall, float on) {
    float a = aLon + position.x * aSpan, b = position.y * tall; vU = position.x; vV = position.y; vK = aK; vOn = on; vA = a; vR = r;
    return projectionMatrix * modelViewMatrix * vec4(cos(a) * cos(b) * r, sin(b) * r, -sin(a) * cos(b) * r, 1.0);
  }`;
const LIGHT_VS = ARC + `
  attribute float aAge; uniform float uNow; uniform float uMinK;
  void main() { float age = aAge + uNow; gl_Position = arc(log(1.0 + max(age, 0.0) * 865.723) / 2.302585, aK < 1.0 ? .035 + .06 * aK : .13 + .17 * (aK - 1.0), age > 0.0 && aK >= uMinK ? 1.0 : 0.0); }`;   // 865.723 = AU a day / 0.2
const LIGHT_FS = NOISE + `
  uniform float uDim, uGain, uTime; varying float vU, vV, vK, vOn, vA, vR;
  void main() {
    if (vOn < 0.5) discard;
    float side = pow(max(1.0 - vU * vU, 0.0), 0.7), v = abs(vV), foot = exp(-v * 34.0), veil = pow(max(1.0 - v, 0.0), 2.2);
    float ray = .45 + 1.1 * n3(vec3(vA * 26.0, vR * 9.0, uTime * .16)) * (.5 + n3(vec3(vA * 90.0, vR * 9.0, 3.0)));
    vec3 m = mix(vec3(.06, .3, 1.0), vec3(.36, .14, 1.0), clamp(vK, 0.0, 1.0)), x = mix(vec3(1.0, .07, .42), vec3(1.5, .42, .62), clamp((vK - 1.0) / 1.2, 0.0, 1.0));
    float a = vK < 1.0 ? (.0035 + .008 * vK) * uGain * (veil * ray + foot * 5.0) : (.016 + .05 * pow(clamp(vK - 1.0, 0.0, 1.0), 1.5)) * veil * ray + (.12 + .4 * clamp(vK - 1.0, 0.0, 1.0)) * foot;
    gl_FragColor = vec4(vK < 1.0 ? m : x * (1.0 + foot * .5), clamp(a * side * uDim, 0.0, 1.0));
  }`;
const CLOUD_VS = ARC + `attribute float aR; attribute float aFade; varying float vF; void main() { vF = aFade; gl_Position = arc(aR * (1.0 - .05 * position.y * position.y - .06 * position.x * position.x), min(aSpan, .8) * .62, aFade > 0.01 ? 1.0 : 0.0); }`;
const CLOUD_FS = NOISE + `uniform float uDim, uTime; varying float vU, vV, vF, vOn, vA, vR;
  void main() { if (vOn < 0.5) discard; float d = 1.0 - length(vec2(vU, vV)); if (d < 0.0) discard; float n = fbm(vec3(vA * 7.0 + vR * 3.0, vV * 3.5, uTime * .06 + vR * 5.0));
    float a = smoothstep(0.0, .45, d) * smoothstep(.34, .75, n + .12); gl_FragColor = vec4(mix(vec3(.5, .78, 1.25), vec3(1.3, .72, .42), smoothstep(.5, .72, n)), a * .13 * vF * uDim); }`;
const BALL_VS = 'varying vec3 vN; varying vec3 vP; varying vec2 vUv; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';

// Phones and data savers get smaller copies of the big pictures; ?pics=full keeps the originals.
const LIGHT = new Set((matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 700 || navigator.connection?.saveData) && !location.search.includes('pics=full') ? ['sky', 'clouds', 'earth', 'jupiter', 'mars', 'mercury', 'night', 'sunmap'].map(n => n + '.webp') : []);
export function makeScene({ stage, labels, small, still, clock, onPick, onHover, onFrame }) {
  const ren = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75)); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05; stage.prepend(ren.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 0.02, 400); scene.background = new T.Color(0);
  cam.position.setFromSphericalCoords(21, 1.02, 0.6);
  const comp = new EffectComposer(ren, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: small ? 2 : 4 })), bloom = new UnrealBloomPass(new T.Vector2(4, 4), .3, .5, 1.05);
  comp.addPass(new RenderPass(scene, cam)); comp.addPass(bloom); comp.addPass(new OutputPass());
  const base = new URL('.', import.meta.url), tl = new T.TextureLoader(), blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true; const grey = new T.DataTexture(new Uint8Array([120, 120, 120, 255]), 1, 1); grey.needsUpdate = true;
  const pic = (name, then, color = true) => tl.load(new URL('img/' + (LIGHT.has(name) ? 'small/' : '') + name, base).href, t => { t.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = T.RepeatWrapping; t.anisotropy = 4; then(t); });
  const glowMap = glare(false), add = { blending: T.AdditiveBlending, transparent: true, depthWrite: false };
  const ctl = new OrbitControls(cam, ren.domElement);
  Object.assign(ctl, { enableDamping: !still, dampingFactor: 0.08, enablePan: false, minDistance: 1.1, maxDistance: 60, minPolarAngle: 0.12, maxPolarAngle: 1.52, autoRotateSpeed: .16, zoomSpeed: 0.9, rotateSpeed: 0.6 });
  ctl.touches.ONE = T.TOUCH.ROTATE;
  const U = { uNow: { value: 0 }, uW: { value: 0.02 }, uMinK: { value: 0 }, uDim: { value: 1 }, uGain: { value: 1 }, uTime: { value: 0 } };
  const mat = (vs, fs, blending = T.NormalBlending) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: U, transparent: true, depthWrite: false, blending, side: T.DoubleSide });
  const inst = (g, name, arr, size = 1) => { const a = new T.InstancedBufferAttribute(arr, size); g.setAttribute(name, a); return a; };
  const line = (pts, color, opacity, dashed) => { const g = new T.BufferGeometry().setFromPoints(pts); const m = dashed ? new T.LineDashedMaterial({ color, transparent: true, opacity, dashSize: .05, gapSize: .05 }) : new T.LineBasicMaterial({ color, transparent: true, opacity }); const l = new T.Line(g, m); if (dashed) l.computeLineDistances(); return l; };
  const circle = (r, n = 180) => Array.from({ length: n + 1 }, (_, i) => new T.Vector3(Math.cos(i / n * 6.2832) * r, 0, Math.sin(i / n * 6.2832) * r));

  /* the fixed furniture */
  const tags = [];   // { el, at: Vector3, near, far } labels drawn in HTML over the canvas, shown between two camera distances
  const tag = (text, at, near, far, cls = '') => { const el = document.createElement('span'); el.className = 'tag ' + cls; el.textContent = text; labels.append(el); const t = { el, at, near, far }; tags.push(t); return t; };
  const skyMat = new T.MeshBasicMaterial({ color: new T.Color(1.15, 1.15, 1.2), side: T.BackSide, depthWrite: false, map: blank }), sky = new T.Mesh(new T.SphereGeometry(300, 48, 32), skyMat); sky.renderOrder = -10; scene.add(sky);
  pic('sky.webp', t => { t.repeat.x = -1; t.offset.x = 1; skyMat.map = t; skyMat.needsUpdate = true; });
  { const gc = V(eq(266.405, -28.936)), gp = V(eq(192.859, 27.128)); sky.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(gc, gp, new T.Vector3().crossVectors(gc, gp))); }
  // the Sun: the same stitched photograph as in the ride, not to scale
  const sunU = { map: { value: blank }, uTime: U.uTime }, SUN = .19;
  const sun = new T.Mesh(new T.SphereGeometry(SUN, 96, 64), new T.ShaderMaterial({ uniforms: sunU, vertexShader: BALL_VS, fragmentShader: NOISE + FIRE + `uniform sampler2D map; uniform float uTime; varying vec3 vN, vP; varying vec2 vUv; void main() { vec3 n = normalize(vN); float mu = max(dot(n, normalize(cameraPosition - vP)), 0.0), i = texture2D(map, vUv).r * (.85 + .4 * fbm(n * 30.0 + uTime * .2)) + .25 * pow(1.0 - mu, 2.5) + .06; gl_FragColor = vec4(fire(clamp(i * 1.25, 0.0, 1.5)) * 1.15, 1.0); }` })); scene.add(sun); pic('sunmap.webp', t => { sunU.map.value = t; }, false);
  const corona = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.ShaderMaterial({ ...add, uniforms: { uTime: U.uTime }, vertexShader: 'varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: NOISE + `uniform float uTime; varying vec2 p; void main() { float r = length(p) / ${SUN.toFixed(3)}; if (r < .97) discard; vec2 a = normalize(p); float e = r - 1.0, g = fbm(vec3(a * 9.0, r - uTime * .1)); float c = exp(-e * 6.0) * (.3 + g) + exp(-e * 1.1) * .2 * (.4 + g); gl_FragColor = vec4(mix(vec3(1.6, .42, .08), vec3(1.1, .68, .38), smoothstep(0.0, 1.5, e)) * c * smoothstep(6.6, 3.0, r), 1.0); }` })); scene.add(corona);
  const lamp = new T.PointLight(0xfff0dc, 3.4, 0, 0); scene.add(lamp, new T.AmbientLight(0x9fb4e0, 1.3));
  const spark = (color, map = glowMap) => new T.Sprite(new T.SpriteMaterial({ map, ...add, color }));
  for (const [au, name] of RINGS) { const r = squash(au); scene.add(line(circle(r), 0xffffff, .11, true)); tag(name, new T.Vector3(Math.cos(-.62) * r, 0, -Math.sin(-.62) * r), r * .7, r * 2.6 + 1, 'ring'); }
  const edge = squash(120); scene.add(line(circle(edge), 0x2196F3, .5));
  scene.add(new T.Mesh(new T.SphereGeometry(edge, 96, 64), new T.ShaderMaterial({ ...add, side: T.DoubleSide, uniforms: { uTime: U.uTime }, vertexShader: BALL_VS, fragmentShader: NOISE + 'uniform float uTime; varying vec3 vN, vP; void main() { vec3 n = normalize(vN); float f = pow(1.0 - abs(dot(n, normalize(cameraPosition - vP))), 3.0), s = fbm(n * 4.0 + uTime * .02); gl_FragColor = vec4(vec3(.12, .42, 1.0) * (f * .17 * (.3 + s) + .005 * s), 1.0); }' })));
  tag("Edge of the Sun's bubble", new T.Vector3(Math.cos(2.2) * edge, 0, -Math.sin(2.2) * edge), 1.7, 6, 'ring blue');
  // belts and the comet cloud: soft grains that drift round the Sun
  const grains = (n, lo, hi, thick, size, a, b, bright) => {
    const p = new Float32Array(n * 3), c = new Float32Array(n * 4), A = new T.Color(a), B = new T.Color(b), q = new T.Color();
    for (let i = 0; i < n; i++) { const u = thick ? (Math.random() + Math.random()) / 2 : Math.random(), k = squash(lo * (hi / lo) ** u), t = Math.random() * 6.2832, z = thick ? (Math.random() + Math.random() + Math.random() - 1.5) * thick : Math.random() * 2 - 1, s = Math.sqrt(1 - z * z); p.set([s * Math.cos(t) * k, z * k, -s * Math.sin(t) * k], i * 3); q.copy(A).lerp(B, Math.random()); c.set([q.r, q.g, q.b, Math.random() ** 2.5], i * 4); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('c', new T.BufferAttribute(c, 4));
    const m = new T.Points(g, new T.ShaderMaterial({ ...add, uniforms: { px: grainPx, s: { value: size }, b: { value: bright } }, vertexShader: 'attribute vec4 c; uniform float px, s; varying vec4 vc; void main() { vc = c; vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp(px * s * (.6 + 1.6 * c.a) / -v.z, 1.0, 14.0); }', fragmentShader: 'uniform float b; varying vec4 vc; void main() { float d = length(gl_PointCoord - .5) * 2.0; gl_FragColor = vec4(vc.rgb * b * (.25 + vc.a) * smoothstep(1.0, .1, d), 1.0); }' })); scene.add(m); return m;
  }, grainPx = { value: 900 };
  const rocks = grains(small ? 900 : 2600, 2.15, 3.3, .1, .009, '#C9B59A', '#8C7B69', .5), ice = grains(small ? 2500 : 7500, 31, 52, .17, .013, '#9FC2FF', '#E6D9FF', .3), deep = grains(small ? 3500 : 11000, 2000, 1e5, 0, .024, '#7FA6F0', '#D8D2FF', .3);
  tag('Kuiper belt', put([0, 44, 0]), 1.5, 4, 'ring'); tag('Oort cloud', put([0, -14000, 0]), 4.2, 9, 'ring');

  const worlds = {}, t0 = Date.UTC(2026, 0, 1), trails = [];   // name -> { mesh, tag, r }
  for (const name of PLANETS) {
    const [map, r, gain, air] = LOOK[name], span = YEARS[name] * 365.25 * 864e5, mesh = new T.Group(), P = { map: { value: grey }, gain: { value: gain }, air: { value: new T.Vector3(...air) } };
    // the orbit, brightest just behind the planet
    const n = 360, og = new T.BufferGeometry().setFromPoints(Array.from({ length: n + 1 }, (_, i) => put(body(name, t0 + span * i / n)))); og.setAttribute('t', new T.Float32BufferAttribute(Array.from({ length: n + 1 }, (_, i) => i / n), 1));
    const at = { value: 0 }, ol = new T.Line(og, new T.ShaderMaterial({ ...add, uniforms: { at, air: P.air }, vertexShader: 'attribute float t; varying float q; void main() { q = t; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float at; uniform vec3 air; varying float q; void main() { float d = fract(at - q); gl_FragColor = vec4(mix(vec3(.6, .7, .9), air, .6) * (.05 + .55 * exp(-d * 6.0)), 1.0); }' })); scene.add(ol); trails.push({ at, span });
    const ball = new T.Mesh(new T.SphereGeometry(1, 48, 32), new T.ShaderMaterial({ uniforms: P, vertexShader: BALL_VS, fragmentShader: `uniform sampler2D map; uniform float gain; uniform vec3 air; varying vec3 vN, vP; varying vec2 vUv; void main() { vec3 n = normalize(vN), s = normalize(-vP), v = normalize(cameraPosition - vP); float g = dot(n, s), l = smoothstep(-.1, 1.0, g), f = pow(1.0 - max(dot(n, v), 0.0), 3.0); vec3 c = texture2D(map, vUv).rgb; gl_FragColor = vec4(c * gain * (l * 1.15 + .1) + air * f * (.12 + .8 * smoothstep(-.2, .5, g)), 1.0); }` }));
    const turn = new T.Group(); turn.add(ball); mesh.add(turn); scene.add(mesh); pic(map + '.webp', t => { P.map.value = t; });
    if (name === 'Saturn') { const rm = new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false, color: new T.Color(1.15, 1.1, 1) }), rg = new T.RingGeometry(1.24, 2.27, 128, 1), q = rg.attributes.position, uv = rg.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, (Math.hypot(q.getX(i), q.getY(i)) - 1.24) / 1.03, .5); const ring = new T.Mesh(rg, rm); ring.rotation.x = -Math.PI / 2; ring.visible = false; turn.add(ring); pic('ring.png', t => { t.wrapS = T.ClampToEdgeWrapping; rm.map = t; ring.visible = true; }); }
    worlds[name] = { mesh, turn, r, least: 3.6, visit: true, tag: tag(name, mesh.position, 0, /Merc|Ven|Mars/.test(name) ? 2.9 : /Earth/.test(name) ? 4.4 : /Pluto/.test(name) ? 3.6 : 5.4, 'world') };
  }
  const models = {};
  for (const name of CRAFTS) {
    const mesh = new T.Group(), hub = new T.Group(), gl = spark(new T.Color(.9, 1, 1.2)); gl.scale.setScalar(2.6); mesh.add(hub, gl); scene.add(mesh); worlds[name] = { mesh, hub, gl, craft: true, r: .085, least: 5, visit: true, tag: tag(name, mesh.position, 1.7, /Voyager 1/.test(name) ? 8.5 : 5.2, 'craft') };
    const m = MODEL(name); (models[m] ||= new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(new URL(`models/${m}.glb`, base).href)).then(d => {
      const o = d.scene.clone(true), c = [[], [], []], p = new T.Vector3(); o.updateMatrixWorld(true); o.traverse(x => { if (!x.isMesh) return; x.frustumCulled = false; const a = x.geometry.attributes.position, st = Math.max(1, Math.floor(a.count / 300)); for (let i = 0; i < a.count; i += st) { p.fromBufferAttribute(a, i).applyMatrix4(x.matrixWorld); c[0].push(p.x); c[1].push(p.y); c[2].push(p.z); } });
      const mid = c.map(a => [...a].sort((x, y) => x - y)[a.length >> 1]), far = c[0].map((x, i) => Math.hypot(x - mid[0], c[1][i] - mid[1], c[2][i] - mid[2])).sort((x, y) => x - y), k = 1 / far[Math.floor(far.length * .82)]; o.position.sub(p.set(...mid)).multiplyScalar(k); o.scale.multiplyScalar(k); hub.add(o); gl.scale.setScalar(1.1);
    }).catch(() => {});
  }
  for (const s of STARS) {
    const at = put(s.dir.map(x => x * s.ly * LY)), cool = /Arct|Aldeb|Barn|Wolf|Lal|Ross|Prox|TRAP|61/.test(s.name), mesh = spark(cool ? new T.Color(2.6, 1.3, .7) : new T.Color(1.8, 2.1, 2.8)); mesh.position.copy(at); scene.add(mesh);
    worlds[s.name] = { mesh, star: /Sirius|Vega|Alpha|Arct|Cap|Proc|Alt|Fom|Ald/.test(s.name) ? 24 : 15, tag: s.name === 'Proxima Centauri' ? null : tag(s.name, at, 4.6, 99, 'star') };   // Proxima sits on top of Alpha Centauri at this scale
  }
  const UP = new T.Vector3(0, 1, 0);
  for (const [n, w] of Object.entries(worlds)) if (w.visit) { w.tag.w = w; if (n === 'Saturn') w.wide = 2.1; }
  let epoch = 0;
  function place(ms) {   // put the planets and craft where they were at that moment
    if (Math.abs(ms - epoch) < 6e4) return; epoch = ms;
    for (const name of [...PLANETS, ...CRAFTS]) { const w = worlds[name]; put(body(name, ms), w.mesh.position); if (w.turn) { const q = spin(name, ms), y = V(q.pole), x = V(q.zero); w.turn.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, new T.Vector3().crossVectors(x, y))); } else if (w.hub) w.hub.quaternion.setFromUnitVectors(MODEL(name) === 'pioneer' ? new T.Vector3(0, 0, -1) : UP, w.mesh.position.clone().negate().normalize()); }
    for (const t of trails) t.at.value = ((ms - t0) / t.span % 1 + 1) % 1;
  }

  /* every flare's light, in one draw call */
  const N = small ? 26 : 52, M = small ? 2 : 4;
  let lightMesh = null, cloudMesh = null, clouds = [], aR = null, aFade = null, ref = 0;
  function setFlares(list, refMs) {   // list: [{ t (ms the light left), lon, span, k }]
    ref = refMs; if (lightMesh) { scene.remove(lightMesh); lightMesh.geometry.dispose(); }
    const g = patch(N, M), n = list.length; g.instanceCount = n;
    inst(g, 'aAge', Float32Array.from(list, f => (ref - f.t) / 864e5)); inst(g, 'aLon', Float32Array.from(list, f => f.lon)); inst(g, 'aSpan', Float32Array.from(list, f => f.span)); inst(g, 'aK', Float32Array.from(list, f => f.k));
    lightMesh = new T.Mesh(g, mat(LIGHT_VS, LIGHT_FS)); lightMesh.frustumCulled = false; lightMesh.renderOrder = 2; scene.add(lightMesh);
  }
  function setClouds(list) {          // list: [{ t (ms measured), speed, lon, half (radians) }]
    clouds = list; if (cloudMesh) { scene.remove(cloudMesh); cloudMesh.geometry.dispose(); }
    const g = patch(28, 14), n = list.length; g.instanceCount = n;
    inst(g, 'aLon', Float32Array.from(list, c => c.lon)); inst(g, 'aSpan', Float32Array.from(list, c => c.half)); inst(g, 'aK', new Float32Array(n).fill(1.1));
    aR = inst(g, 'aR', new Float32Array(n)); aFade = inst(g, 'aFade', new Float32Array(n)); aR.setUsage(T.DynamicDrawUsage); aFade.setUsage(T.DynamicDrawUsage);
    cloudMesh = new T.Mesh(g, mat(CLOUD_VS, CLOUD_FS, T.AdditiveBlending)); cloudMesh.frustumCulled = false; cloudMesh.renderOrder = 3; scene.add(cloudMesh);
  }

  /* the one you picked, in gold, and its cloud */
  const GOLD = 0xE8BB5C;
  const pick = new T.Group(); scene.add(pick); pick.visible = false;
  const domeU = { uTime: U.uTime, dir: { value: new T.Vector3(1, 0, 0) }, all: { value: 0 } };
  const dome = new T.Mesh(new T.SphereGeometry(1, 128, 96), new T.ShaderMaterial({ ...add, side: T.DoubleSide, uniforms: domeU, vertexShader: BALL_VS, fragmentShader: NOISE + `uniform vec3 dir; uniform float uTime, all; varying vec3 vN, vP; void main() { vec3 n = normalize(vN); float k = dot(n, dir); if (all < .5 && k < 0.0) discard; float f = pow(1.0 - abs(dot(n, normalize(cameraPosition - vP))), 2.6), s = fbm(n * 6.0 + uTime * .05), rim = all < .5 ? exp(-k * 90.0) : 0.0, belt = exp(-abs(n.y) * 130.0); gl_FragColor = vec4(vec3(1.5, .82, .24) * (f * .1 * (.4 + s) + s * .0035 + rim * .4 + belt * .9), 1.0); }` })); dome.renderOrder = 4; pick.add(dome);
  const plume = new T.Group(); scene.add(plume); plume.visible = false; let plumeMesh = null; const plumeU = { o: { value: 1 } };
  let sel = null, showAge = null;      // showAge: ms since the light left, while a replay is running
  function select(s) {                  // s: { left, dir, lon, cloud: { t, speed, half, dir } } or null
    sel = s; pick.visible = !!s; plume.visible = false; if (!s) return;
    domeU.all.value = s.dir ? 0 : 1; if (s.dir) domeU.dir.value.set(Math.cos(s.lon), 0, -Math.sin(s.lon));
    if (plumeMesh) { plume.remove(plumeMesh); plumeMesh.geometry.dispose(); plumeMesh = null; }
    if (s.cloud) { const a = Math.atan2(s.cloud.dir[1], s.cloud.dir[0]), h = Math.max(.1, Math.min(3.1, s.cloud.half)); const g = patch(48, 24); g.instanceCount = 1; inst(g, 'aLon', Float32Array.of(a)); inst(g, 'aSpan', Float32Array.of(h)); inst(g, 'aK', Float32Array.of(1)); inst(g, 'aR', Float32Array.of(1)); inst(g, 'aFade', Float32Array.of(1)); plumeU.o.value = 1;
      plumeMesh = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: CLOUD_VS, fragmentShader: CLOUD_FS, uniforms: { uDim: plumeU.o, uTime: U.uTime }, ...add, side: T.DoubleSide })); plumeMesh.frustumCulled = false; plumeMesh.renderOrder = 4; plume.add(plumeMesh); }
  }

  const burstMap = glare(true);
  /* a glint that flares on a world as the light passes it */
  const pulses = Array.from({ length: 8 }, () => { const m = spark(new T.Color(3.4, 2, .7), burstMap); m.visible = false; m.renderOrder = 5; scene.add(m); return { m, at: -1 }; });
  let tick = 0;
  function pulse(name) { const w = worlds[name]; if (!w || still) return; const p = pulses.reduce((a, b) => (a.at < b.at ? a : b)); p.at = tick; p.m.position.copy(w.mesh.position); p.m.visible = true; }

  /* camera */
  let fly = null;
  const per = () => { const t = Math.tan(cam.fov * Math.PI / 360), a = ctl.getPolarAngle(); return Math.max(1 / (.92 * t * cam.aspect), Math.cos(a) / (.86 * t) + Math.sin(a)); };   // camera distance needed per unit of map radius
  function view(r, fast) { const d = Math.min(60, r * per()), from = cam.position.length(); if (still || fast) { cam.position.setLength(d); fly = null; } else fly = { from, to: d, at: tick, len: 1100 }; }
  function zoom(k) { view(cam.position.length() * k / per()); }
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); comp.setPixelRatio(ren.getPixelRatio()); comp.setSize(w, h); bloom.setSize(w * .6, h * .6); grainPx.value = h * ren.getPixelRatio() / 2 / Math.tan(cam.fov * Math.PI / 360); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  new ResizeObserver(resize).observe(stage); resize(); view(7.95, true);

  /* pointing at the map: where on the flat plane is the pointer, as a direction and a distance */
  const ray = new T.Raycaster(), ptr = new T.Vector2(), flatPlane = new T.Plane(UP, 0), hitAt = new T.Vector3();
  function spot(e) { const b = ren.domElement.getBoundingClientRect(); ptr.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(ptr, cam); return ray.ray.intersectPlane(flatPlane, hitAt) ? { lon: Math.atan2(-hitAt.z, hitAt.x), r: Math.hypot(hitAt.x, hitAt.z), slack: cam.position.length() * .016 } : null; }
  function touch(e) {   // a planet or a spacecraft under the pointer
    const b = ren.domElement.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; let best = null, near = 1e9;
    for (const [n, w] of Object.entries(worlds)) { if (!w.visit) continue; v.copy(w.mesh.position).project(cam); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 * b.width - x, (1 - v.y) / 2 * b.height - y); if (d < Math.max(e.pointerType === 'touch' ? 18 : 10, (w.shown || 0) * 1.15) && d < near) { near = d; best = n; } }
    return best;
  }
  const look = e => { const s = spot(e), w = touch(e); return w ? { ...(s || {}), world: w } : s; };
  let down = null;
  ren.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  ren.domElement.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) { const s = look(e); if (s) onPick(s); } down = null; });
  ren.domElement.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) onHover(look(e), e); });
  ren.domElement.addEventListener('pointerleave', () => onHover(null));
  let idle = 0; ctl.addEventListener('start', () => { fly = null; ctl.__held = true; }); ctl.addEventListener('end', () => { ctl.__held = false; idle = 0; });

  const v = new T.Vector3(), used = [];
  function draw(dt) {
    tick += dt; onFrame(dt); const now = clock();
    if (fly) { const q = Math.min(1, (tick - fly.at) / fly.len), e = 1 - (1 - q) ** 3; cam.position.setLength(fly.from + (fly.to - fly.from) * e); if (q >= 1) fly = null; }
    idle = ctl.__held ? 0 : idle + dt; ctl.autoRotate = !still && idle > 3000 && showAge == null; ctl.update(dt / 1000); U.uTime.value += dt / 1000; sky.position.copy(cam.position); corona.quaternion.copy(cam.quaternion); if (!still) { sun.rotation.y += dt * 2e-5; ice.rotation.y += dt * 3e-6; rocks.rotation.y += dt * 9e-6; deep.rotation.y += dt * 1.5e-6; }
    const far = cam.position.length(), px = far * .0042, reach = far / per();
    U.uNow.value = (now - ref) / 864e5; U.uGain.value = Math.min(2.6, Math.max(1, 7 / reach)); deep.visible = reach > 3.6; U.uDim.value += ((showAge == null ? Math.min(1, Math.max(.4, (reach - 1.6) / 3.6)) : .22) - U.uDim.value) * Math.min(1, dt / 250);
    place(sel && showAge != null ? sel.left + showAge : now);
    const unit = far * Math.tan(cam.fov * Math.PI / 360) * 2 / stage.clientHeight;   // one screen pixel, in map units at the centre
    { const k = Math.max(1, unit * 9 / SUN); sun.scale.setScalar(k); corona.scale.setScalar(k); }
    for (const w of Object.values(worlds)) {
      if (w.star) { w.mesh.scale.setScalar(unit * w.star * 3); w.mesh.visible = reach > 4.2; continue; }
      const d = w.mesh.position.distanceTo(cam.position) / far, r = Math.max(w.r, unit * w.least * d); w.mesh.scale.setScalar(r); w.shown = r / unit / d; if (w.craft) { w.gl.material.opacity = Math.min(1, 9 / w.shown); w.hub.visible = w.shown > 5.5; }
    }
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
        plume.visible = secs > 0 && au < 125; plume.scale.setScalar(squash(au)); plumeU.o.value = au < 8 ? 5 : Math.max(1, 5 * (1 - (au - 8) / 80));
      }
    }
    for (const p of pulses) if (p.m.visible) { const q = (tick - p.at) / 1100; if (q >= 1) { p.m.visible = false; continue; } p.m.scale.setScalar(px * 60 * (.5 + q)); p.m.material.opacity = (1 - q) ** 1.6; }
    comp.render();
    const w = stage.clientWidth, h = stage.clientHeight;
    used.length = 0;
    for (const t of order) {
      v.copy(t.at).project(cam); let on = reach >= t.near && reach <= t.far && v.z < 1 && Math.abs(v.x) < .98 && Math.abs(v.y) < .96;
      if (on) { const X = (v.x + 1) / 2 * w, Y = (1 - v.y) / 2 * h; t.wide ||= t.el.textContent.length * 6.6 + 14; on = X + t.wide < w && !used.some(u => X < u[0] + u[2] && u[0] < X + t.wide && Math.abs(u[1] - Y) < 14); if (on) used.push([X, Y, t.wide]); }
      t.el.style.display = on ? '' : 'none'; if (on) t.el.style.transform = `translate(${((v.x + 1) / 2 * w + (t.w ? Math.max(0, (t.w.shown || 0) * (t.w.wide || 1) - 5) : 0)).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px)`;
    }
  }
  const rank = t => /world/.test(t.el.className) ? 0 : /craft/.test(t.el.className) ? 1 : /star/.test(t.el.className) ? 2 : 3, order = [...tags].sort((a, b) => rank(a) - rank(b));   // where names collide, the more important one stays
  let last = performance.now(), manual = false, slow = 0, frames = 0, level = 0;
  function pace(dt) { if (dt > 400) return; slow += dt; if (++frames < 40) return; const avg = slow / frames; slow = frames = 0; if (avg < 30 || level > 3) return; if (++level === 4) bloom.enabled = false; else { ren.setPixelRatio(ren.getPixelRatio() * .74); resize(); } }   // slower machines give up sharpness before smoothness
  let on = true;
  let inView = true; new IntersectionObserver(e => { inView = e[0].isIntersecting; }).observe(ren.domElement);
  function loop(t) { if (!manual) { if (on && inView) { draw(Math.min(80, t - last)); pace(t - last); } last = t; requestAnimationFrame(loop); } }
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
